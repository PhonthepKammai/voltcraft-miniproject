"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Pagination } from "@/components/ui/Pagination";
import { Toast } from "@/components/ui/Toast";
import { PAGE_SIZE_OPTIONS } from "@/constants/user";
import { useToast } from "@/hooks/useToast";
import { useUserMutations } from "@/hooks/useUserMutations";
import { useUsers } from "@/hooks/useUsers";
import type { User, UserStatus } from "@/types/user";
import { ResetPasswordModal } from "./ResetPasswordModal";
import { RolesModal } from "./RolesModal";
import { UserFormModal } from "./UserFormModal";
import { UserTable } from "./UserTable";
import { UserToolbar } from "./UserToolbar";

/** dialog เปิดได้ทีละอัน — เก็บเป็น state เดียวแทน boolean หลายตัว */
type DialogState =
  | { type: "create" }
  | { type: "edit"; user: User }
  | { type: "roles"; user: User }
  | { type: "password"; user: User }
  | { type: "status"; user: User; next: UserStatus }
  | { type: "delete"; user: User }
  | null;

// ปุ่มลบมีเฉพาะตอนทดสอบ: ตั้ง NEXT_PUBLIC_ENABLE_USER_DELETE=true ใน .env.local
// (ฝั่ง API ต้องเช็ก flag เดียวกันด้วย ห้ามเชื่อแค่ UI)
const ALLOW_DELETE = process.env.NEXT_PUBLIC_ENABLE_USER_DELETE === "true";

export function UsersManager({ currentUserId }: { currentUserId?: string }) {
  const users = useUsers();
  const mutations = useUserMutations();
  const { toast, show, dismiss } = useToast();
  const [dialog, setDialog] = useState<DialogState>(null);

  const open = (next: DialogState) => {
    mutations.reset();
    setDialog(next);
  };
  const close = () => setDialog(null);

  /** รัน mutation → สำเร็จ: ปิด dialog, โหลดตารางใหม่, แจ้งเตือน / ล้มเหลว: error แสดงใน dialog */
  async function submit(action: Promise<boolean>, message: string) {
    if (await action) {
      close();
      users.reload();
      show(message);
    }
  }

  const common = { pending: mutations.pending, error: mutations.error };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-8">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">จัดการผู้ใช้</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {users.loading && users.total === 0 ? "กำลังโหลด…" : `พบ ${users.total.toLocaleString("th-TH")} บัญชี`}
          </p>
        </div>
        <Button onClick={() => open({ type: "create" })}>
          <Plus className="size-4" aria-hidden /> เพิ่มผู้ใช้
        </Button>
      </header>

      <section className="card overflow-hidden">
        <UserToolbar
          search={users.search}
          role={users.role}
          status={users.status}
          onSearchChange={users.setSearch}
          onRoleChange={users.setRole}
          onStatusChange={users.setStatus}
        />
        <UserTable
          users={users.users}
          loading={users.loading}
          error={users.error}
          currentUserId={currentUserId}
          canDelete={ALLOW_DELETE}
          onRetry={users.reload}
          onEdit={(user) => open({ type: "edit", user })}
          onEditRoles={(user) => open({ type: "roles", user })}
          onResetPassword={(user) => open({ type: "password", user })}
          onToggleStatus={(user) =>
            open({ type: "status", user, next: user.status === "active" ? "suspended" : "active" })
          }
          onDelete={(user) => open({ type: "delete", user })}
        />
        {!users.error && users.total > 0 && (
          <div className="border-t border-line p-4">
            <Pagination
              page={users.page}
              pageSize={users.pageSize}
              total={users.total}
              onPageChange={users.setPage}
              onPageSizeChange={users.setPageSize}
              pageSizeOptions={PAGE_SIZE_OPTIONS}
              disabled={users.loading}
            />
          </div>
        )}
      </section>

      {dialog?.type === "create" && (
        <UserFormModal
          {...common}
          onClose={close}
          onSubmit={(v) =>
            submit(
              mutations.create({
                name: v.name,
                email: v.email,
                phone: v.phone || undefined,
                password: v.password,
                roles: v.roles,
              }),
              "เพิ่มผู้ใช้แล้ว",
            )
          }
        />
      )}

      {dialog?.type === "edit" && (
        <UserFormModal
          {...common}
          user={dialog.user}
          onClose={close}
          onSubmit={(v) =>
            submit(
              mutations.update(dialog.user.id, { name: v.name, email: v.email, phone: v.phone }),
              "บันทึกข้อมูลแล้ว",
            )
          }
        />
      )}

      {dialog?.type === "roles" && (
        <RolesModal
          {...common}
          user={dialog.user}
          isSelf={dialog.user.id === currentUserId}
          onClose={close}
          onSubmit={(roles) => submit(mutations.update(dialog.user.id, { roles }), "อัปเดตสิทธิ์แล้ว")}
        />
      )}

      {dialog?.type === "password" && (
        <ResetPasswordModal
          {...common}
          user={dialog.user}
          onClose={close}
          onSubmit={(password) =>
            submit(mutations.resetPassword(dialog.user.id, password), "รีเซ็ตรหัสผ่านแล้ว")
          }
        />
      )}

      {dialog?.type === "status" && (
        <ConfirmDialog
          {...common}
          title={dialog.next === "suspended" ? "ระงับการใช้งาน" : "เปิดใช้งานบัญชี"}
          message={
            dialog.next === "suspended"
              ? `${dialog.user.name} จะเข้าสู่ระบบไม่ได้จนกว่าจะเปิดใช้งานอีกครั้ง`
              : `${dialog.user.name} จะกลับมาเข้าสู่ระบบได้ตามปกติ`
          }
          confirmLabel={dialog.next === "suspended" ? "ระงับบัญชี" : "เปิดใช้งาน"}
          tone={dialog.next === "suspended" ? "dark" : "primary"}
          onCancel={close}
          onConfirm={() =>
            submit(
              mutations.update(dialog.user.id, { status: dialog.next }),
              dialog.next === "suspended" ? "ระงับบัญชีแล้ว" : "เปิดใช้งานบัญชีแล้ว",
            )
          }
        />
      )}

      {dialog?.type === "delete" && (
        <ConfirmDialog
          {...common}
          title="ลบผู้ใช้"
          message={`ลบ ${dialog.user.name} (${dialog.user.email}) ถาวร ย้อนกลับไม่ได้ — ใช้สำหรับทดสอบเท่านั้น`}
          confirmLabel="ลบถาวร"
          onCancel={close}
          onConfirm={() => submit(mutations.remove(dialog.user.id), "ลบผู้ใช้แล้ว")}
        />
      )}

      <Toast toast={toast} onDismiss={dismiss} />
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Tag } from "lucide-react";
import {
  brandCreateSchema,
  type BrandCreateInput,
} from "@/features/brands/contract/schema";
import type { BrandView } from "@/features/brands/contract/types";
import { useCreateBrand } from "@/features/brands/api/brands.queries";
import { ApiError } from "@/shared/lib/api";
import { blankToUndefined } from "@/shared/lib/form";
import { Field } from "@/shared/ui/Field";
import { ImageUploadField } from "@/shared/ui/ImageUploadField";
import { Modal } from "@/shared/components/modal/Modal";
import { useToast } from "@/shared/ui/ToastProvider";
import { toSlugPreview } from "../hooks/useBrands";

const EMPTY_VALUES: BrandCreateInput = {
  name: "",
  slug: undefined,
  logo: undefined,
  description: undefined,
  isFeatured: true,
  isActive: true,
};

function toFormValues(brand?: BrandView | null): BrandCreateInput {
  if (!brand) return EMPTY_VALUES;
  return {
    name: brand.name ?? "",
    slug: brand.slug || undefined,
    logo: brand.logo || undefined,
    description: brand.description || undefined,
    isFeatured: Boolean(brand.isFeatured),
    isActive: Boolean(brand.isActive),
  };
}

interface BrandFormModalProps {
  /** ถ้าส่ง brand มาจะเป็นโหมดแก้ไข */
  brand?: BrandView | null;
  /** ถ้าส่ง open มา = controlled (ไม่แสดงปุ่ม "เพิ่ม Brand" ในตัว) */
  open?: boolean;
  onClose?: () => void;
  /** เรียกหลังบันทึกสำเร็จ (ใช้ทำงานต่อ เช่น refetch / ปิดโมดัลอื่น) */
  onDone?: () => void;
  onUpdate?: (id: string, values: BrandCreateInput) => Promise<unknown> | void;
  isSubmitting?: boolean;
}

export function BrandFormModal({
  brand = null,
  open: controlledOpen,
  onClose: controlledOnClose,
  onDone,
  onUpdate,
  isSubmitting: externalSubmitting = false,
}: BrandFormModalProps) {
  const isEdit = Boolean(brand);
  const isControlled = controlledOpen !== undefined;
  const toast = useToast();
  const create = useCreateBrand();

  const [internalOpen, setInternalOpen] = useState(false);
  const [isSlugManual, setIsSlugManual] = useState(false);

  const isOpen = isControlled ? controlledOpen : internalOpen;
  const isSaving = create.isPending || externalSubmitting;

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<BrandCreateInput>({
    resolver: zodResolver(brandCreateSchema),
    defaultValues: toFormValues(brand),
  });

  /**
   * โหมดแก้ไข: โหลดค่าของ brand ใหม่ทุกครั้งที่เปิด
   * โหมดเพิ่ม: ไม่ reset ตอนเปิด เพื่อให้ "ร่าง" ที่ค้างอยู่ยังอยู่ (ตรงกับป้าย "มีร่าง")
   *            ล้างเฉพาะตอนบันทึกสำเร็จ หรือกดปุ่ม "ล้างค่าฟอร์ม"
   */
  useEffect(() => {
    if (!isOpen || !isEdit) return;
    reset(toFormValues(brand));
    setIsSlugManual(Boolean(brand?.slug));
  }, [brand, isEdit, isOpen, reset]);

  const watchedName = watch("name") ?? "";
  const watchedSlug = watch("slug") ?? "";
  const watchedLogo = watch("logo") ?? "";
  const watchedDescription = watch("description") ?? "";

  const slugRegister = register("slug", { setValueAs: blankToUndefined });
  const previewSlug = watchedSlug.trim() || toSlugPreview(watchedName);
  const hasDraft = Boolean(
    watchedName.trim() || watchedLogo.trim() || watchedDescription.trim(),
  );

  /** ปิดโมดัลทันที (ใช้ภายในหลังบันทึกสำเร็จ — ไม่ติดเงื่อนไข isSaving) */
  const closeModal = () => {
    if (controlledOnClose) controlledOnClose();
    else setInternalOpen(false);
  };

  /** ปิดโดยผู้ใช้ (กดยกเลิก / กดนอกกรอบ / Esc) — ห้ามปิดระหว่างกำลังบันทึก */
  const handleClose = () => {
    if (isSaving) return;
    closeModal();
  };

  const handleReset = () => {
    reset(toFormValues(brand));
    setIsSlugManual(Boolean(brand?.slug));
  };

  const handleApiError = (e: unknown, fallbackMsg: string) => {
    if (e instanceof ApiError && e.fields) {
      for (const [name, msgs] of Object.entries(e.fields)) {
        if (msgs?.[0]) {
          setError(name as keyof BrandCreateInput, { message: msgs[0] });
        }
      }
    } else {
      toast.error(e instanceof Error ? e.message : fallbackMsg);
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    if (isEdit && brand) {
      try {
        await onUpdate?.(brand.id, values);
        closeModal();
        onDone?.();
      } catch (e) {
        handleApiError(e, "แก้ไขแบรนด์ไม่สำเร็จ");
      }
      return;
    }

    create.mutate(values, {
      onSuccess: () => {
        reset(EMPTY_VALUES);
        setIsSlugManual(false);
        closeModal();
        onDone?.();
      },
      onError: (e) => handleApiError(e, "เพิ่มแบรนด์ไม่สำเร็จ"),
    });
  });

  return (
    <>
      {!isControlled && (
        <button
          type="button"
          onClick={() => setInternalOpen(true)}
          className="btn-primary shrink-0 px-4 py-2 text-xs sm:text-sm"
        >
          <Plus className="size-4" />
          <span>เพิ่ม Brand</span>
          {!isOpen && hasDraft && (
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
              มีร่าง
            </span>
          )}
        </button>
      )}

      <Modal
        open={isOpen}
        onClose={handleClose}
        size="lg"
        dismissible={!isSaving}
        icon={isEdit ? <Pencil className="size-5" /> : <Tag className="size-5" />}
        title={
          <div className="flex flex-wrap items-center gap-2">
            <span>{isEdit ? `แก้ไข Brand: ${brand?.name}` : "เพิ่ม Brand ใหม่"}</span>
            {watchedName.trim() && (
              <span className="rounded-lg bg-brand-50 px-2.5 py-0.5 font-mono text-xs font-medium text-brand-700">
                /{previewSlug}
              </span>
            )}
          </div>
        }
        description={
          isEdit
            ? "อัปเดตรายละเอียด โลโก้ หรือสถานะการใช้งานของแบรนด์"
            : "กรอกรายละเอียดแบรนด์และโลโก้เพื่อแสดงผลในหน้าร้าน"
        }
        footer={
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              {!isEdit && hasDraft && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={handleReset}
                  className="btn-outline w-full px-3.5 py-2 text-xs sm:w-auto"
                >
                  ล้างค่าฟอร์ม
                </button>
              )}
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                disabled={isSaving}
                onClick={handleClose}
                className="btn-outline w-full px-4 py-2 text-xs sm:w-auto"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                form="brand-form-modal"
                disabled={isSaving}
                className="btn-primary w-full px-5 py-2 text-xs sm:w-auto"
              >
                <span>
                  {isSaving
                    ? isEdit
                      ? "กำลังบันทึก..."
                      : "กำลังเพิ่ม..."
                    : isEdit
                      ? "บันทึกการแก้ไข"
                      : "เพิ่ม Brand"}
                </span>
              </button>
            </div>
          </div>
        }
      >
        <form
          id="brand-form-modal"
          onSubmit={onSubmit}
          noValidate
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              label="ชื่อ Brand *"
              htmlFor="brand-modal-name"
              error={errors.name?.message}
            >
              <input
                id="brand-modal-name"
                data-autofocus
                type="text"
                className="field"
                placeholder="เช่น Daikin, Mitsubishi Electric"
                {...register("name", {
                  onChange: (e) => {
                    if (!isSlugManual) {
                      setValue("slug", toSlugPreview(e.target.value), {
                        shouldValidate: false,
                      });
                    }
                  },
                })}
              />
            </Field>

            <Field
              label="Slug (URL)"
              htmlFor="brand-modal-slug"
              error={errors.slug?.message}
            >
              <input
                id="brand-modal-slug"
                type="text"
                className="field font-mono text-xs"
                placeholder="daikin"
                {...slugRegister}
                onChange={(e) => {
                  setIsSlugManual(true);
                  e.target.value = toSlugPreview(e.target.value);
                  void slugRegister.onChange(e);
                }}
              />
            </Field>
          </div>

          <Controller
            name="logo"
            control={control}
            render={({ field }) => (
              <ImageUploadField
                id="brand-modal-logo"
                label="โลโก้แบรนด์ (Logo)"
                value={field.value}
                onChange={field.onChange}
                error={errors.logo?.message}
                placeholder="https://example.com/logo.png หรือเลือกไฟล์รูปจากเครื่อง"
                previewAlt={watchedName || "โลโก้แบรนด์"}
                previewShape="wide"
              />
            )}
          />

          <Field
            label="คำอธิบาย (Description)"
            htmlFor="brand-modal-desc"
            error={errors.description?.message}
          >
            <input
              id="brand-modal-desc"
              type="text"
              className="field"
              placeholder="คำอธิบายแบรนด์สั้น ๆ (ไม่บังคับ)"
              {...register("description", { setValueAs: blankToUndefined })}
            />
          </Field>

          <div className="flex flex-wrap items-center gap-5 rounded-xl border border-line bg-canvas/60 px-3.5 py-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
              <input type="checkbox" {...register("isFeatured")} />
              <span>แบรนด์แนะนำ (Featured)</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
              <input type="checkbox" {...register("isActive")} />
              <span>เปิดใช้งาน</span>
            </label>
          </div>
        </form>
      </Modal>
    </>
  );
}

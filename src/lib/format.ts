export function formatDateTime(iso?: string) {
  if (!iso) return "ยังไม่เคยเข้าสู่ระบบ";
  return new Date(iso).toLocaleString("th-TH", { dateStyle: "medium", timeStyle: "short" });
}

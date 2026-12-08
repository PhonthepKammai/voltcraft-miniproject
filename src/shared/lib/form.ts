// shared/lib/form.ts
export const blankToUndefined = (v: unknown) => (v === "" ? undefined : v);
export const numberOrUndefined = (v: unknown) =>
  v === "" || v == null ? undefined : Number(v);

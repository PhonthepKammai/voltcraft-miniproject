// server/db/errors.ts
export const isDuplicateKey = (e: unknown) => (e as { code?: number } | null)?.code === 11000;
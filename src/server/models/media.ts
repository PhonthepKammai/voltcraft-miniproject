import type { Schema } from "mongoose";

type PlaceholderTarget = Record<string, unknown> & {
  name?: string | null;
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return "?";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function createCleanRedBadgeDataUrl(
  label: string,
  kind: "icon" | "logo" = "icon"
): string {
  const text = escapeXml(buildInitials(label));

  if (kind === "logo") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="96" viewBox="0 0 240 96"><rect width="240" height="96" rx="14" fill="#fff1f2" stroke="#fecdd3" stroke-width="2"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#dc2626" font-family="system-ui,-apple-system,'Noto Sans Thai',sans-serif" font-size="30" font-weight="700" letter-spacing="1">${text}</text></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><circle cx="64" cy="64" r="60" fill="#fff1f2"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#dc2626" font-family="system-ui,-apple-system,'Noto Sans Thai',sans-serif" font-size="40" font-weight="700">${text}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function applyCleanRedDefaultMedia<S extends Schema>(
  schema: S,
  options?: {
    field?: "icon" | "logo" | "image" | string;
    kind?: "icon" | "logo";
  }
) {
  const field = options?.field ?? "icon";
  const kind = options?.kind ?? (field === "logo" ? "logo" : "icon");

  schema.pre("save", function (this: PlaceholderTarget) {
    const current = this[field];
    if (!current && this.name) {
      this[field] = createCleanRedBadgeDataUrl(this.name, kind);
    }
  });
}

const AVATAR_PALETTE = [
  "#0f172a",
  "#1d4ed8",
  "#047857",
  "#b45309",
  "#b91c1c",
  "#6d28d9",
  "#0e7490",
];

function pickColorFromEmail(email: string): string {
  let hash = 0;
  for (let i = 0; i < email.length; i += 1) {
    hash = (hash * 31 + email.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

export function buildEmailAvatarDataUrl(email: string): string {
  const normalized = email.trim().toLowerCase();
  const initial = escapeXml((normalized.charAt(0) || "?").toUpperCase());
  const bgColor = pickColorFromEmail(normalized);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="64" fill="${bgColor}"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="56" font-weight="600">${initial}</text></svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
interface GoogleButtonProps {
  label: string;
}

/** Starts Google sign-in, returning to ?next= (or the shop) afterwards. */
export default function GoogleButton({ label }: GoogleButtonProps) {
  const next = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("next");
  const href = `/api/auth/google${next ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <>
      <div className="my-5 flex items-center gap-3 text-xs uppercase text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        หรือ
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      <a
        href={href}
        className="flex h-11 w-full items-center justify-center gap-3 rounded-sm border border-slate-300 bg-white text-sm text-slate-800 transition hover:bg-slate-50"
      >
        <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 text-sm font-bold text-slate-700">
          G
        </span>
        {label}
      </a>
    </>
  );
}

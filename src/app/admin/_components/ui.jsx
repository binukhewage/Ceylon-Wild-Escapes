"use client";

// Shared admin design system. Brand green is the website's #4a7c59.

export function PageHeader({ title, description, actions, eyebrow }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6 md:mb-8">
      <div className="min-w-0">
        {eyebrow && <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#8fb39b] mb-1.5">{eyebrow}</p>}
        <h1 className="text-2xl md:text-[28px] font-semibold tracking-tight text-white">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-neutral-400 max-w-2xl">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="block min-w-0">
      <span className="block text-[13px] font-medium text-neutral-300 mb-1.5">{label}</span>
      {children}
      {hint && <span className="block text-xs text-neutral-500 mt-1.5 leading-relaxed">{hint}</span>}
    </label>
  );
}

const inputCls =
  "w-full min-w-0 rounded-lg bg-[#0d100e] border border-white/10 px-3 py-2.5 text-sm text-white placeholder-neutral-600 transition focus:outline-none focus:border-[#4a7c59] focus:ring-2 focus:ring-[#4a7c59]/25";

export function TextInput({ className = "", ...props }) {
  return <input type="text" {...props} className={`${inputCls} ${className}`} />;
}

export function TextArea({ rows = 4, className = "", ...props }) {
  return <textarea rows={rows} {...props} className={`${inputCls} leading-relaxed resize-y ${className}`} />;
}

export function Select({ children, className = "", ...props }) {
  return (
    <select {...props} className={`${inputCls} pr-8 cursor-pointer ${className}`}>
      {children}
    </select>
  );
}

export function Button({ variant = "primary", size = "md", className = "", ...props }) {
  const styles = {
    primary: "bg-[#4a7c59] hover:bg-[#5d8c6d] text-white shadow-sm shadow-black/40",
    secondary: "bg-white/[0.04] hover:bg-white/[0.08] text-neutral-100 border border-white/10",
    danger: "bg-transparent hover:bg-red-500/10 text-red-400 border border-red-500/30",
    ghost: "hover:bg-white/[0.06] text-neutral-300",
  };
  const sizes = { sm: "px-2.5 py-1.5 text-xs", md: "px-3.5 py-2 text-sm" };
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4a7c59]/60 disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${sizes[size]} ${className}`}
    />
  );
}

export function Card({ title, description, actions, children, className = "" }) {
  return (
    <section className={`rounded-xl border border-white/[0.07] bg-[#111513] p-4 sm:p-6 ${className}`}>
      {(title || actions) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-5">
          <div className="min-w-0">
            {title && <h2 className="text-[15px] font-semibold text-white">{title}</h2>}
            {description && <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{description}</p>}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
      )}
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function IconBtn({ title, children, tone = "default", ...props }) {
  const tones = {
    default: "text-neutral-400 hover:bg-white/[0.07] hover:text-white",
    danger: "text-neutral-400 hover:bg-red-500/10 hover:text-red-400",
  };
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      {...props}
      className={`w-8 h-8 shrink-0 inline-flex items-center justify-center rounded-lg transition disabled:opacity-25 disabled:pointer-events-none ${tones[tone]}`}
    >
      {children}
    </button>
  );
}

export function Badge({ tone = "neutral", children }) {
  const tones = {
    neutral: "bg-white/[0.06] text-neutral-300",
    green: "bg-[#4a7c59]/15 text-[#8fb39b]",
    amber: "bg-amber-500/10 text-amber-300",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none text-sm text-neutral-300">
      <span className="relative inline-flex">
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="w-9 h-5 rounded-full bg-white/15 peer-checked:bg-[#4a7c59] transition" />
        <span className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition peer-checked:translate-x-4" />
      </span>
      {label}
    </label>
  );
}

export function move(arr, from, to) {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

/** Uploads files to the server; returns { urls, errors }. */
export async function uploadFiles(fileList) {
  const fd = new FormData();
  for (const f of fileList) fd.append("files", f);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  if (!res.ok) {
    let msg = `Upload failed (${res.status})`;
    try {
      msg = (await res.json()).error || msg;
    } catch {}
    return { urls: [], errors: [msg] };
  }
  return res.json();
}

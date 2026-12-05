"use client";

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-neutral-200 mb-1">{label}</span>
      {children}
      {hint && <span className="block text-xs text-neutral-500 mt-1">{hint}</span>}
    </label>
  );
}

const inputCls =
  "w-full rounded-md bg-neutral-900 border border-neutral-700 px-3 py-2 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500";

export function TextInput(props) {
  return <input type="text" {...props} className={`${inputCls} ${props.className || ""}`} />;
}

export function TextArea({ rows = 4, ...props }) {
  return <textarea rows={rows} {...props} className={`${inputCls} ${props.className || ""}`} />;
}

export function Select({ children, ...props }) {
  return (
    <select {...props} className={`${inputCls} ${props.className || ""}`}>
      {children}
    </select>
  );
}

export function Button({ variant = "primary", className = "", ...props }) {
  const styles = {
    primary: "bg-emerald-600 hover:bg-emerald-500 text-white",
    secondary: "bg-neutral-800 hover:bg-neutral-700 text-neutral-100 border border-neutral-700",
    danger: "bg-red-700/80 hover:bg-red-600 text-white",
    ghost: "hover:bg-neutral-800 text-neutral-300",
  };
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed ${styles[variant]} ${className}`}
    />
  );
}

export function Card({ title, actions, children, className = "" }) {
  return (
    <section className={`rounded-lg border border-neutral-800 bg-neutral-950 p-5 ${className}`}>
      {(title || actions) && (
        <div className="flex items-center justify-between mb-4 gap-3">
          {title && <h2 className="text-base font-semibold text-white">{title}</h2>}
          {actions}
        </div>
      )}
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function IconBtn({ title, children, ...props }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      {...props}
      className="w-8 h-8 inline-flex items-center justify-center rounded-md text-neutral-300 hover:bg-neutral-800 hover:text-white disabled:opacity-30"
    >
      {children}
    </button>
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

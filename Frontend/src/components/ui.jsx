import { useEffect, useId, useRef, useState } from "react";
import { CircleAlert, CircleCheck, Eye, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";

export function PageHeader({ title, children, action }) {
  return (
    <header className="page-header">
      <div><h1>{title}</h1>{children && <p>{children}</p>}</div>
      {action}
    </header>
  );
}

export function Alert({ kind = "error", children }) {
  if (!children) return null;
  const Icon = kind === "error" ? CircleAlert : CircleCheck;
  return <div className={`alert alert-${kind}`} role={kind === "error" ? "alert" : "status"}><Icon aria-hidden="true" /><div>{children}</div></div>;
}

export function Field({ label, optional, hint, error, as: Control = "input", className = "", children, ...props }) {
  const generated = useId();
  const id = props.id || generated;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`field${className ? ` ${className}` : ""}`}>
      <label htmlFor={id}>{label}{optional && <span> (optional)</span>}</label>
      {hint && <p className="field-hint" id={`${id}-hint`}>{hint}</p>}
      <Control {...props} id={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy}>{children}</Control>
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

export function PasswordField({ label = "Password", error, hint, ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-field">
      <Field label={label} error={error} hint={hint} {...props} type={visible ? "text" : "password"} />
      <button type="button" className="password-toggle" onClick={() => setVisible((value) => !value)} aria-label={visible ? "Hide password" : "Show password"}>
        {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
      </button>
    </div>
  );
}

export function AIConsent({ checked, onChange, children = "send these details to Google Gemini" }) {
  return (
    <label className="consent">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} required />
      <span>I am 18 or older and agree to {children}. <Link to="/privacy" target="_blank" rel="noreferrer">How AI handles your information</Link></span>
    </label>
  );
}

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="empty">
      {Icon && <Icon aria-hidden="true" />}
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function Loading({ children = "Loading" }) {
  return <p className="loading" role="status"><span className="spinner" aria-hidden="true" />{children}</p>;
}

export function Dialog({ open, onClose, title, children }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  // The browser sends "close" late; by then the dialog may already be open again.
  const onNativeClose = () => { if (!ref.current?.open) onClose(); };
  return (
    <dialog ref={ref} className="dialog" aria-labelledby={titleId} onClose={onNativeClose} onClick={(event) => { if (event.target === ref.current) onClose(); }}>
      <div className="dialog-body"><h2 id={titleId}>{title}</h2>{open && children}</div>
    </dialog>
  );
}

export function ConfirmDialog({ open, title, children, confirmLabel, onConfirm, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <p>{children}</p>
      <div className="dialog-actions">
        <button type="button" className="btn btn-quiet" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-danger" onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button>
      </div>
    </Dialog>
  );
}

// Tilts toward the pointer. CSS turns this off for touch and reduced motion.
export function TiltCard({ as: Element = "div", className = "", children, ...props }) {
  const onPointerMove = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--tilt-y", `${((event.clientX - box.left) / box.width - 0.5) * 9}deg`);
    event.currentTarget.style.setProperty("--tilt-x", `${(0.5 - (event.clientY - box.top) / box.height) * 9}deg`);
  };
  const onPointerLeave = (event) => {
    event.currentTarget.style.removeProperty("--tilt-x");
    event.currentTarget.style.removeProperty("--tilt-y");
  };
  return <Element className={`tilt ${className}`} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} {...props}>{children}</Element>;
}

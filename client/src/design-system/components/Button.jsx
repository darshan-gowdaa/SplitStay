import "@m3e/web/button";
import "@m3e/web/icon-button";
import "@m3e/web/icon";
import "@m3e/web/form-field";
import "@m3e/web/card";
import "@m3e/web/avatar";
import "@m3e/web/progress-indicator";
import "@m3e/web/loading-indicator";
import "@m3e/web/dialog";
import "@m3e/web/snackbar";
import "@m3e/web/checkbox";
import "@m3e/web/nav-bar";
import "@m3e/web/nav-rail";
import "@m3e/web/switch";
import "@m3e/web/chips";
import "@m3e/web/badge";
import "@m3e/web/skeleton";
import "@m3e/web/callout";
import "@m3e/web/fab";
import "@m3e/web/divider";
import "@m3e/web/dropdown";
import "@m3e/web/option";
import "@m3e/web/slider";
import "@m3e/web/tabs";
import "@m3e/web/segmented-button";
import { Blobatar } from "@blobatar/react";
import { cloneElement, useId, useRef } from "react";
export function Icon({ name, slot }) {
  return (
    <m3e-icon variant="rounded" slot={slot} name={name} aria-hidden="true" />
  );
}
export function Button({
  icon,
  children,
  variant = "filled",
  type,
  onClick,
  ...rest
}) {
  return (
    <m3e-button
      variant={variant}
      type={type || (onClick ? "button" : "submit")}
      onClick={onClick}
      {...rest}
    >
      {icon && <Icon slot="icon" name={icon} />}
      {children}
    </m3e-button>
  );
}
export function Action({ icon, label, ...props }) {
  return (
    <m3e-icon-button aria-label={label} title={label} {...props}>
      <Icon name={icon} />
    </m3e-icon-button>
  );
}
export function Card({ children, ...props }) {
  return (
    <m3e-card variant="filled" {...props}>
      <div className="pad">{children}</div>
    </m3e-card>
  );
}
export function Empty({ icon = "done_all", children, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon name={icon} />
      </div>
      <div className="empty-copy">{children}</div>
      {action}
    </div>
  );
}
export function Field({ children }) {
  const id = useId();
  const items = Array.isArray(children) ? children : [children];
  return (
    <m3e-form-field variant="outlined" float-label="always">
      <label slot="label" htmlFor={id}>
        {items.slice(0, -1)}
      </label>
      {cloneElement(items.at(-1), { id })}
    </m3e-form-field>
  );
}
/**
 * Unique deterministic jelly/blob live avatar powered by @blobatar/react.
 * Same name always renders the exact same organic character; animates softly
 * on hover (or always on featured pickers) while respecting fixed dimensions
 * for zero CLS.
 */
export function Avatar({ name, size = 40, animate = "hover" }) {
  const safe = String(name || "Member");
  return (
    <span
      className="blob-avatar"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <Blobatar
        name={safe}
        size={size}
        animate={animate || undefined}
        alt=""
      />
    </span>
  );
}
export function StatusBadge({ tone = "neutral", icon, children }) {
  return (
    <span className={"pill-badge " + tone}>
      {icon && <Icon name={icon} />}
      {children}
    </span>
  );
}
export function MorphLoader({ label = "Loading", contained = true }) {
  return (
    <div className="morph-loader" role="status" aria-live="polite">
      <m3e-loading-indicator
        variant={contained ? "contained" : "uncontained"}
        aria-label={label}
      />
      <small>{label}</small>
    </div>
  );
}
export function CalloutBanner({ variant = "secondary", icon, label, children, action }) {
  return (
    <m3e-callout variant={variant} shape="rounded" className="callout-box">
      {icon && <Icon slot="icon" name={icon} />}
      {label && <span slot="label">{label}</span>}
      <div className="line callout-body">
        <span>{children}</span>
        {action}
      </div>
    </m3e-callout>
  );
}
export function DashboardSkeleton() {
  return (
    <div className="skel-page" role="status" aria-label="Loading household">
      <div className="line intro">
        <div className="skel-stack">
          <m3e-skeleton animation="wave" shape="rounded" className="skel-kicker" />
          <m3e-skeleton animation="wave" shape="rounded" className="skel-title" />
        </div>
        <div className="stack">
          {[0, 1, 2].map((i) => (
            <m3e-skeleton key={i} animation="wave" shape="circular" className="skel-av" />
          ))}
        </div>
      </div>
      <m3e-skeleton animation="wave" shape="rounded" className="skel-hero" />
      <div className="grid">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-card" />
        <m3e-skeleton animation="wave" shape="rounded" className="skel-card" />
      </div>
    </div>
  );
}
export function ListSkeleton({ rows = 4 }) {
  return (
    <div className="skel-list" role="status" aria-label="Loading items">
      {Array.from({ length: rows }, (_, i) => (
        <div className="skel-row" key={i}>
          <m3e-skeleton animation="wave" shape="circular" className="skel-av-lg" />
          <div className="skel-stack">
            <m3e-skeleton animation="wave" shape="rounded" className="skel-line" />
            <m3e-skeleton animation="wave" shape="rounded" className="skel-line short" />
          </div>
          <m3e-skeleton animation="wave" shape="rounded" className="skel-amt" />
        </div>
      ))}
    </div>
  );
}
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  busy = false,
  onConfirm,
  onClose,
}) {
  if (!open) return null;
  return (
    <m3e-dialog
      open
      alert
      dismissible
      close-label="Close dialog"
      onclosed={onClose}
      aria-label={title}
    >
      <h2 slot="header">{title}</h2>
      <p>{body}</p>
      <div slot="actions" className="actions">
        <Button variant="text" onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button
          variant={destructive ? "tonal" : "filled"}
          disabled={busy}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </m3e-dialog>
  );
}
/**
 * Real M3E dropdown wrapper (<m3e-dropdown> + <m3e-option>) replacing native <select>.
 */
export function M3eSelect({ label, value, options, onChange, name, disabled = false }) {
  const ref = useRef(null);
  function handleChange(e) {
    const next = e.target?.value ?? ref.current?.value;
    if (next !== undefined && next !== null) onChange?.(String(next));
  }
  return (
    <m3e-dropdown
      ref={ref}
      variant="outlined"
      float-label="always"
      label={label}
      name={name}
      value={String(value ?? "")}
      disabled={disabled}
      onChange={handleChange}
      onInput={handleChange}
    >
      {options.map((opt) => {
        const val = typeof opt === "string" ? opt : String(opt.value);
        const text = typeof opt === "string" ? opt : opt.label;
        return (
          <m3e-option key={val} value={val} selected={String(value ?? "") === val}>
            {text}
          </m3e-option>
        );
      })}
    </m3e-dropdown>
  );
}
/**
 * Real M3E slider wrapper (<m3e-slider discrete labelled> + <m3e-slider-thumb>).
 */
export function M3eSlider({ label, value, min, max, step = 1, unit = "", onChange }) {
  function handleInput(e) {
    const next = Number(e.target?.value);
    if (Number.isFinite(next)) onChange?.(next);
  }
  return (
    <div className="slider-row">
      <div className="line">
        <span>{label}</span>
        <span className="num">
          {value}
          {unit}
        </span>
      </div>
      <m3e-slider
        discrete
        labelled
        min={min}
        max={max}
        step={step}
        aria-label={label}
        onInput={handleInput}
        onChange={handleInput}
      >
        <m3e-slider-thumb value={value} aria-label={label} />
      </m3e-slider>
    </div>
  );
}

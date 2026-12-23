import "@m3e/web/button";
import "@m3e/web/icon-button";
import "@m3e/web/icon";
import "@m3e/web/form-field";
import "@m3e/web/card";
import "@m3e/web/progress-indicator";
import "@m3e/web/loading-indicator";
import "@m3e/web/dialog";
import "@m3e/web/snackbar";
import "@m3e/web/checkbox";
import "@m3e/web/nav-bar";
import "@m3e/web/nav-rail";
import "@m3e/web/switch";
import "@m3e/web/chips";
import "@m3e/web/skeleton";
import "@m3e/web/callout";
import "@m3e/web/fab";
import "@m3e/web/divider";
import "@m3e/web/dropdown";
import "@m3e/web/option";
import "@m3e/web/slider";
import "@m3e/web/tabs";
import "@m3e/web/segmented-button";
import "@m3e/web/list";
import "@m3e/web/button-group";
import "@m3e/web/search";
import "@m3e/web/tooltip";
import { Blobatar } from "@blobatar/react";
import 'blobatar/motion.css';
import { cloneElement, createContext, useContext, useEffect, useId, useRef } from "react";

export const AvatarMotion = createContext("hover");
export function Icon({ name, slot, filled = false }) {
  return (
    <m3e-icon
      variant="rounded"
      slot={slot}
      name={name}
      filled={filled ? true : undefined}
      aria-hidden="true"
    />
  );
}
export function Brand({ name, slot }) {
  return <img slot={slot} className={"brand-mark " + name} src={"/brands/" + name + ".png"} alt="" />;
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
export function Action({ icon, label, tooltip = true, ...props }) {
  const id = useId();
  return (
    <>
      <m3e-icon-button id={id} aria-label={label} {...props}>
        <Icon name={icon} />
      </m3e-icon-button>
      {tooltip && label && (
        <m3e-tooltip for={id} position="above" show-delay={250}>
          {label}
        </m3e-tooltip>
      )}
    </>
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
export function Avatar({ name, size = 40, ...rest }) {
  const mode = useContext(AvatarMotion);
  const safe = String(name || "Member");
  return (
    <span
      className="blob-avatar"
      data-avatar-motion={mode}
      style={{ width: size, height: size }}
      aria-hidden="true"
      {...rest}
    >
      <Blobatar
        name={safe}
        size={size}
        animate={mode === "static" ? undefined : mode}
        alt=""
      />
    </span>
  );
}
export function StatusBadge({ tone = "neutral", icon, children }) {
  return (
    <m3e-chip variant="outlined" className={"pill-badge " + tone}>
      {icon && <Icon slot="icon" name={icon} />}
      {children}
    </m3e-chip>
  );
}
export function StatusInline({ tone = "neutral", children }) {
  return (
    <span className={"status-inline " + tone}>
      <span className="status-dot" aria-hidden="true" />
      <span>{children}</span>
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
  const ref = useRef(null);
  const fallback =
    variant === "error"
      ? "Error notice"
      : variant === "tertiary"
        ? "Offline notice"
        : "Information notice";
  useEffect(() => {
    let active = true;
    const apply = () => {
      if (!active) return;
      const aside = ref.current?.shadowRoot?.querySelector("aside");
      if (aside) aside.setAttribute("role", "note");
    };
    apply();
    if (
      typeof customElements !== "undefined" &&
      !ref.current?.shadowRoot?.querySelector("aside")
    ) {
      customElements.whenDefined("m3e-callout").then(() => {
        if (!active) return;
        Promise.resolve(ref.current?.updateComplete).then(apply);
      });
    }
    return () => {
      active = false;
    };
  }, []);
  return (
    <m3e-callout
      ref={ref}
      variant={variant}
      shape="rounded"
      className="callout-box"
      aria-label={label || fallback}
    >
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
    <div className="skel-page bento-dashboard" role="status" aria-label="Loading household">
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
      <div className="bento-top">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-hero" />
        <m3e-skeleton animation="wave" shape="rounded" className="skel-hero" />
      </div>
      <div className="bento-main">
        <Card className="skel-panel">
          <m3e-skeleton animation="wave" shape="rounded" className="skel-card-title" />
          <ListSkeleton rows={3} />
        </Card>
        <Card className="skel-panel">
          <m3e-skeleton animation="wave" shape="rounded" className="skel-card-title" />
          <ListSkeleton rows={3} />
        </Card>
      </div>
    </div>
  );
}
export function BillsSkeleton() {
  return (
    <div className="skel-page" role="status" aria-label="Loading expenses">
      <div className="line view-switch-bar">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-seg-bar" />
        <m3e-skeleton animation="wave" shape="rounded" className="skel-btn" />
      </div>
      <m3e-skeleton animation="wave" shape="rounded" className="skel-search" />
      <div className="skel-chip-row">
        {[0, 1, 2, 3].map((i) => (
          <m3e-skeleton key={i} animation="wave" shape="rounded" className="skel-chip" />
        ))}
      </div>
      <div className="skel-list">
        {[0, 1, 2, 3].map((i) => (
          <m3e-skeleton key={i} animation="wave" shape="rounded" className="skel-bill-row" />
        ))}
      </div>
    </div>
  );
}
export function SettleSkeleton() {
  return (
    <div className="grid" role="status" aria-label="Loading settlements">
      <Card className="skel-panel">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-card-title" />
        <m3e-skeleton animation="wave" shape="rounded" className="skel-callout" />
        <ListSkeleton rows={3} />
      </Card>
      <Card className="skel-panel">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-card-title" />
        <ListSkeleton rows={3} />
      </Card>
    </div>
  );
}
export function ChoresSkeleton() {
  return (
    <div className="grid chores" role="status" aria-label="Loading chores">
      <Card className="skel-panel">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-card-title" />
        <m3e-skeleton animation="wave" shape="rounded" className="skel-seg-bar wide" />
        <div className="skel-list">
          {[0, 1, 2].map((i) => (
            <m3e-skeleton key={i} animation="wave" shape="rounded" className="skel-chore-card" />
          ))}
        </div>
      </Card>
      <Card className="skel-panel">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-card-title" />
        <m3e-skeleton animation="wave" shape="rounded" className="skel-field" />
        <m3e-skeleton animation="wave" shape="rounded" className="skel-field" />
        <m3e-skeleton animation="wave" shape="rounded" className="skel-field" />
        <m3e-skeleton animation="wave" shape="rounded" className="skel-btn wide" />
      </Card>
    </div>
  );
}
export function FlatSkeleton() {
  return (
    <div className="skel-page" role="status" aria-label="Loading flat details">
      <Card className="skel-panel">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-card-title" />
        <ListSkeleton rows={3} />
      </Card>
      <Card className="skel-panel">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-card-title" />
        <div className="inline-form">
          <m3e-skeleton animation="wave" shape="rounded" className="skel-field" />
          <m3e-skeleton animation="wave" shape="rounded" className="skel-btn" />
        </div>
      </Card>
      <Card className="skel-panel">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-card-title" />
        <ListSkeleton rows={2} />
      </Card>
    </div>
  );
}
export function SettingsSkeleton() {
  return (
    <div className="settings-page skel-page" role="status" aria-label="Loading settings">
      <m3e-skeleton animation="wave" shape="rounded" className="skel-tabs" />
      <m3e-skeleton animation="wave" shape="rounded" className="skel-preview" />
      <div className="settings-grid">
        {[0, 1].map((card) => (
          <Card key={card} className="skel-panel">
            <m3e-skeleton animation="wave" shape="rounded" className="skel-card-title" />
            <div className="skel-list">
              {[0, 1, 2, 3].map((row) => (
                <m3e-skeleton key={row} animation="wave" shape="rounded" className="skel-setting-row" />
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
export function ProfileSkeleton() {
  return (
    <div className="skel-page" role="status" aria-label="Loading profile">
      <Card className="skel-panel">
        <div className="row">
          <m3e-skeleton animation="wave" shape="circular" className="skel-av-hero" />
          <div className="skel-stack">
            <m3e-skeleton animation="wave" shape="rounded" className="skel-title" />
            <m3e-skeleton animation="wave" shape="rounded" className="skel-line short" />
          </div>
        </div>
      </Card>
      <Card className="skel-panel">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-card-title" />
        <div className="skel-upi-row">
          <div className="skel-stack">
            <m3e-skeleton animation="wave" shape="rounded" className="skel-field" />
            <m3e-skeleton animation="wave" shape="rounded" className="skel-btn" />
          </div>
          <m3e-skeleton animation="wave" shape="rounded" className="skel-qr" />
        </div>
      </Card>
      <Card className="skel-panel">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-card-title" />
        <ListSkeleton rows={3} />
      </Card>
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
export function DemoGridSkeleton({ count = 5 }) {
  return (
    <div className="demo-grid" role="status" aria-label="Loading demo flatmates">
      {Array.from({ length: count }, (_, i) => (
        <div className="demo-person skel-demo" key={i}>
          <m3e-skeleton animation="wave" shape="circular" className="skel-av-demo" />
          <m3e-skeleton animation="wave" shape="rounded" className="skel-demo-name" />
          <m3e-skeleton animation="wave" shape="rounded" className="skel-demo-role" />
        </div>
      ))}
    </div>
  );
}
export function HouseListSkeleton() {
  return (
    <div className="skel-page" role="status" aria-label="Loading households">
      <m3e-skeleton animation="wave" shape="rounded" className="skel-title" />
      <m3e-skeleton animation="wave" shape="rounded" className="skel-line short" />
      <div className="skel-list">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-house-row" />
        <m3e-skeleton animation="wave" shape="rounded" className="skel-house-row" />
      </div>
      <div className="grid">
        <m3e-skeleton animation="wave" shape="rounded" className="skel-card" />
        <m3e-skeleton animation="wave" shape="rounded" className="skel-card" />
      </div>
    </div>
  );
}
/**
 * Real M3E Expressive connected button group (<m3e-button-group variant="connected">).
 */
export function M3eConnectedChoices({ label, value, options, onChange }) {
  const entries = Array.isArray(options) ? options : Object.entries(options);
  return (
    <div className="connected-scroll">
      <m3e-button-group
        variant="connected"
        aria-label={label}
        className="connected-group"
      >
        {entries.map((entry) => {
          const id = Array.isArray(entry) ? entry[0] : entry.value;
          const text = Array.isArray(entry) ? entry[1] : entry.label;
          const icon = Array.isArray(entry) ? null : entry.icon;
          const selected = value === id;
          return (
            <m3e-button
              key={id}
              variant="tonal"
              toggle
              selected={selected}
              aria-pressed={selected}
              onClick={() => onChange(id)}
            >
              {icon && <Icon slot="icon" name={icon} />}
              {text}
            </m3e-button>
          );
        })}
      </m3e-button-group>
    </div>
  );
}
/**
 * Real M3E segmented button (<m3e-segmented-button> + <m3e-button-segment>).
 */
export function M3eSegmentedChoices({ label, value, options, onChange }) {
  return (
    <m3e-segmented-button aria-label={label} className="seg-group">
      {options.map((opt) => {
        const id = Array.isArray(opt) ? opt[0] : opt.value;
        const text = Array.isArray(opt) ? opt[1] : opt.label;
        const icon = Array.isArray(opt) ? null : opt.icon;
        return (
          <m3e-button-segment
            key={id}
            value={id}
            checked={value === id}
            onClick={() => onChange(id)}
          >
            {icon && <Icon slot="icon" name={icon} />}
            {text}
          </m3e-button-segment>
        );
      })}
    </m3e-segmented-button>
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

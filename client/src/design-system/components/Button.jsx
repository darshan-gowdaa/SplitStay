import "@m3e/web/button";
import "@m3e/web/icon-button";
import "@m3e/web/icon";
import "@m3e/web/form-field";
import "@m3e/web/card";
import "@m3e/web/progress-indicator";
import "@m3e/web/loading-indicator";
import "@m3e/web/snackbar";
import "@m3e/web/checkbox";
import "@m3e/web/nav-bar";
import "@m3e/web/nav-rail";
import "@m3e/web/switch";
import "@m3e/web/chips";
import "@m3e/web/fab";
import "@m3e/web/divider";
import "@m3e/web/tabs";
import "@m3e/web/list";
import "@m3e/web/search";
import "@m3e/web/tooltip";
import { Blobatar } from "@blobatar/react";
import "blobatar/motion.css";
import { cloneElement, createContext, useContext, useId } from "react";

export { CalloutBanner } from "./CalloutBanner.jsx";
export {
  BillsSkeleton, ChoresSkeleton, DashboardSkeleton, DemoGridSkeleton,
  FlatSkeleton, HouseListSkeleton, ListSkeleton, ProfileSkeleton,
  SettingsSkeleton, SettleSkeleton,
} from "./Skeletons.jsx";
export {
  ConfirmDialog, M3eConnectedChoices, M3eSegmentedChoices, M3eSelect, M3eSlider,
} from "./Controls.jsx";

export const AvatarMotion = createContext("hover");

export function Icon({ name, slot, filled = false }) {
  return <m3e-icon variant="rounded" slot={slot} name={name} filled={filled ? true : undefined} aria-hidden="true" />;
}

export function Brand({ name, slot }) {
  return <img slot={slot} className={"brand-mark " + name} src={"/brands/" + name + ".png"} alt="" />;
}

export function Button({ icon, children, variant = "filled", type, onClick, loading, ...rest }) {
  return (
    <m3e-button variant={variant} type={type || (onClick ? "button" : "submit")} onClick={onClick} loading={loading} aria-busy={loading || undefined} {...rest}>
      {icon && <Icon slot="icon" name={icon} />}
      {loading && <m3e-loading-indicator slot="loading-indicator" variant="uncontained" aria-hidden="true" />}
      {children}
    </m3e-button>
  );
}

export function Action({ icon, label, tooltip = true, animateIcon = false, ...props }) {
  const id = useId();
  return (
    <>
      <m3e-icon-button id={id} aria-label={label} {...props}>
        {animateIcon ? <span key={icon} className="motion-state-icon"><Icon name={icon} /></span> : <Icon name={icon} />}
      </m3e-icon-button>
      {tooltip && label && (
        <m3e-tooltip for={id} position="above" show-delay={250}>{label}</m3e-tooltip>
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
      <div className="empty-icon"><Icon name={icon} /></div>
      <div className="empty-copy">{children}</div>
      {action}
    </div>
  );
}

export function Field({ children, suffix }) {
  const id = useId();
  const items = Array.isArray(children) ? children : [children];
  return (
    <m3e-form-field variant="outlined" float-label="always">
      <label slot="label" htmlFor={id}>{items.slice(0, -1)}</label>
      {cloneElement(items.at(-1), { id })}
      {suffix}
    </m3e-form-field>
  );
}

export function Avatar({ name, size = 40, ...rest }) {
  const mode = useContext(AvatarMotion);
  return (
    <span className="blob-avatar" data-avatar-motion={mode} style={{ width: size, height: size }} aria-hidden="true" {...rest}>
      <Blobatar name={String(name || "Member")} size={size} animate={mode === "static" ? undefined : mode} alt="" />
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
      <m3e-loading-indicator variant={contained ? "contained" : "uncontained"} aria-label={label} />
      <small>{label}</small>
    </div>
  );
}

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
import "@m3e/web/button-group";
import "@m3e/web/checkbox";
import "@m3e/web/nav-bar";
import "@m3e/web/nav-rail";
import "@m3e/web/switch";
import { cloneElement, useId } from "react";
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
export function Empty({ icon = "done_all", children }) {
  return (
    <div className="empty">
      <Icon name={icon} />
      {children}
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
export function Avatar({ name }) {
  return (
    <m3e-avatar data-tone={name.charCodeAt(0) % 4} aria-hidden="true">
      {name[0]}
    </m3e-avatar>
  );
}

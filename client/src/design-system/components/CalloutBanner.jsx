import "@m3e/web/callout";
import { useEffect, useRef } from "react";
import { Icon } from "./Button.jsx";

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
    if (typeof customElements !== "undefined" && !ref.current?.shadowRoot?.querySelector("aside")) {
      customElements.whenDefined("m3e-callout").then(() => {
        if (!active) return;
        Promise.resolve(ref.current?.updateComplete).then(apply);
      });
    }
    return () => { active = false; };
  }, []);
  return (
    <m3e-callout ref={ref} variant={variant} shape="rounded" className="callout-box" aria-label={label || fallback}>
      {icon && <Icon slot="icon" name={icon} />}
      {label && <span slot="label">{label}</span>}
      <div className="line callout-body">
        <span>{children}</span>
        {action}
      </div>
    </m3e-callout>
  );
}

import "@m3e/web/button";
import "@m3e/web/button-group";
import "@m3e/web/segmented-button";
import "@m3e/web/dialog";
import "@m3e/web/dropdown";
import "@m3e/web/option";
import "@m3e/web/slider";
import { useEffect, useRef } from "react";
import { Button, Icon } from "./Button.jsx";

function ConnectedChoiceButton({ id, text, icon, selected, onSelect }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.selected = selected;
    const keepSelected = (event) => {
      if (selected) event.preventDefault();
    };
    el.addEventListener("beforeinput", keepSelected);
    return () => el.removeEventListener("beforeinput", keepSelected);
  }, [selected]);

  return (
    <m3e-button
      ref={ref}
      variant="tonal"
      toggle
      selected={selected}
      onClick={() => onSelect(id)}
    >
      {icon && <Icon slot="icon" name={icon} />}
      {text}
    </m3e-button>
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
          return (
            <ConnectedChoiceButton
              key={id}
              id={id}
              text={text}
              icon={icon}
              selected={value === id}
              onSelect={onChange}
            />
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

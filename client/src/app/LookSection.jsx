import { useState } from "react";
import { Action, Button, Field, Icon } from "../design-system/components/Button.jsx";
import { M3eConnectedChoices, M3eSelect } from "../design-system/components/Controls.jsx";
import { palettes, schemeVariants } from "../design-system/tokens/theme.js";

export function SettingRow({ icon, title, description, trailing, children }) {
  return (
    <m3e-list-item className="settings-row">
      {icon && <Icon slot="leading" name={icon} />}
      <span className="settings-row-title">{title}</span>
      {(description || children) && (
        <div slot="supporting-text" className="settings-row-body">
          {description && <span className="settings-row-desc">{description}</span>}
          {children && <div className="settings-row-control">{children}</div>}
        </div>
      )}
      {trailing}
    </m3e-list-item>
  );
}

export function SettingSection({ icon, title, subtitle, onReset, children }) {
  return (
    <section className="settings-section" aria-label={title}>
      <div className="settings-section-head">
        <div className="settings-section-title">
          <span className="settings-section-icon"><Icon name={icon} /></span>
          <div>
            <h2>{title}</h2>
            {subtitle && <p className="settings-section-sub">{subtitle}</p>}
          </div>
        </div>
        {onReset && (
          <Button variant="text" onClick={onReset}>
            Reset section
          </Button>
        )}
      </div>
      <m3e-list variant="segmented" className="seg-list settings-list">
        {children}
      </m3e-list>
    </section>
  );
}

export function ChoiceRow({ icon, label, description, value, options, onChange }) {
  return (
    <SettingRow icon={icon} title={label} description={description}>
      <M3eConnectedChoices label={label} value={value} options={options} onChange={onChange} />
    </SettingRow>
  );
}

export function LookSection({ p, scheme, update, notify, onReset }) {
  const [presetName, setPresetName] = useState("");

  function saveCustomPalette() {
    const clean = presetName.trim().slice(0, 20);
    if (!clean || !/^#[0-9a-f]{6}$/i.test(p.color)) return;
    const existing = (p.savedPalettes || []).filter(
      (x) => x.name.toLowerCase() !== clean.toLowerCase(),
    );
    update({
      savedPalettes: [{ name: clean, color: p.color }, ...existing].slice(0, 12),
    });
    setPresetName("");
    notify("Palette saved");
  }

  return (
    <SettingSection
      icon="palette"
      title="Look & colour"
      subtitle="Theme mode, seed colour, and contrast"
      onReset={onReset}
    >
      <ChoiceRow
        icon="dark_mode"
        label="Theme"
        description="System follows your device. OLED uses a black background."
        value={p.mode}
        options={{ auto: "System", light: "Light", dark: "Dark", dusk: "Dusk", oled: "OLED" }}
        onChange={(mode) => update({ mode })}
      />
      <SettingRow
        icon="colorize"
        title="Colour palette"
        description="Pick a preset seed or save your own"
        trailing={
          <input
            slot="trailing"
            className="settings-color-input"
            type="color"
            aria-label="Custom seed"
            value={p.color}
            onChange={(e) => update({ color: e.target.value })}
          />
        }
      >
        <div className="settings-palette-block">
          <div className="swatches">
            {Object.entries(palettes).map(([label, color]) => (
              <m3e-icon-button
                key={label}
                title={label}
                aria-label={label}
                aria-pressed={p.color === color}
                onClick={() => update({ color })}
              >
                <m3e-theme-icon
                  aria-hidden="true"
                  color={color}
                  scheme={scheme}
                  variant={p.variant}
                />
              </m3e-icon-button>
            ))}
          </div>
          <div className="inline-form settings-preset-form">
            <Field>
              Save seed preset
              <input
                maxLength="20"
                placeholder="Indigo night"
                value={presetName}
                onChange={(e) => setPresetName(e.target.value)}
              />
            </Field>
            <Button
              variant="tonal"
              icon="bookmark_add"
              disabled={!presetName.trim()}
              onClick={saveCustomPalette}
            >
              Save
            </Button>
          </div>
          {p.savedPalettes?.length > 0 && (
            <div className="choices">
              {p.savedPalettes.map((saved) => (
                <div className="actions" key={saved.name}>
                  <m3e-filter-chip
                    selected={p.color === saved.color}
                    onClick={() => update({ color: saved.color })}
                  >
                    {saved.name}
                  </m3e-filter-chip>
                  <Action
                    icon="close"
                    label={"Remove preset " + saved.name}
                    onClick={() =>
                      update({
                        savedPalettes: p.savedPalettes.filter((x) => x.name !== saved.name),
                      })
                    }
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </SettingRow>
      <SettingRow
        icon="style"
        title="Material colour style"
        description="How surface tints adapt to your seed colour"
      >
        <M3eSelect
          label="Material colour style"
          value={p.variant}
          options={schemeVariants.map((v) => ({ value: v, label: v.replace("-", " ") }))}
          onChange={(variant) => update({ variant })}
        />
      </SettingRow>
      <ChoiceRow
        icon="contrast"
        label="Contrast"
        description="Text and outline separation"
        value={p.contrast}
        options={{ standard: "Default", medium: "Medium", high: "High" }}
        onChange={(contrast) => update({ contrast })}
      />
    </SettingSection>
  );
}

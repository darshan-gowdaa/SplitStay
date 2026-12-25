import { M3eSlider } from "../design-system/components/Controls.jsx";
import { FONT_FAMILIES } from "../design-system/tokens/theme.js";
import { ChoiceRow, SettingRow, SettingSection } from "./LookSection.jsx";

export function LayoutSection({ p, calm, update, onReset }) {
  return (
    <SettingSection icon="dashboard_customize" title="Layout & type" subtitle="Spacing, typeface, corners, and home cards" onReset={onReset}>
      <ChoiceRow icon="density_medium" label="Density" description="Spacing around rows and controls" value={p.density} options={{ comfortable: "Comfortable", compact: "Compact" }} onChange={(density) => update({ density })} />
      <ChoiceRow icon="font_download" label="Typeface" description="Font family across labels and figures" value={p.font} options={Object.keys(FONT_FAMILIES).map((font) => [font, font])} onChange={(font) => update({ font })} />
      <SettingRow icon="format_size" title="Text size" description="Global typography scale">
        <M3eSlider label="Text size" min={90} max={135} step={5} unit="%" value={p.scale} onChange={(scale) => update({ scale })} />
      </SettingRow>
      <SettingRow icon="rounded_corner" title="Card corner roundness" description="Container radius for cards and sheets">
        <M3eSlider label="Card corner roundness" min={12} max={36} step={2} unit="px" value={p.radius} onChange={(radius) => update({ radius })} />
      </SettingRow>
      <ChoiceRow
        icon="sentiment_satisfied"
        label="Avatar motion"
        description={calm ? "Animations are paused by reduced motion or Motion off." : "Always on makes flatmates bounce, including on phones."}
        value={p.avatarMotion}
        options={{ hover: "On hover", always: "Always on", static: "Static" }}
        onChange={(avatarMotion) => update({ avatarMotion })}
      />
      {[
        ["bar_chart", "showSpending", "Monthly spending chart", "Show trends card on Home"],
        ["task_alt", "showChores", "My chores", "Show assigned chores on Home"],
        ["history", "showActivity", "Recent activity", "Show recent updates on Home"],
      ].map(([icon, key, label, desc]) => (
        <SettingRow
          key={key}
          icon={icon}
          title={label}
          description={desc}
          trailing={<m3e-switch slot="trailing" aria-label={label} checked={Boolean(p[key])} onChange={(e) => update({ [key]: e.target.checked })} />}
        />
      ))}
    </SettingSection>
  );
}

export function MotionSection({ p, reducedMotion = false, update, onReset, onPreview }) {
  const motionDesc = reducedMotion
    ? "Paused by your OS reduced-motion setting."
    : "Follows OS reduced-motion automatically";
  const springDesc = reducedMotion
    ? "Saved for Expressive mode. Paused by OS reduced-motion."
    : p.motion === "off"
      ? "Saved for Expressive mode. Motion is currently Off."
      : p.motion === "standard"
        ? "Saved for Expressive mode. Smooth uses a steady damped curve."
        : "How crisp cards and dialogs feel";
  return (
    <SettingSection icon="animation" title="Motion & springs" subtitle="Transition speed and feel" onReset={onReset}>
      <ChoiceRow
        icon="motion_photos_on"
        label="Motion mode"
        description={motionDesc}
        value={p.motion}
        options={{ expressive: "Expressive", standard: "Smooth", off: "Off" }}
        onChange={(motion) => { update({ motion }); onPreview?.(); }}
      />
      <ChoiceRow
        icon="speed"
        label="Spring feel"
        description={springDesc}
        value={p.springPreset}
        options={{ snappy: "Snappy", balanced: "Balanced", playful: "Playful" }}
        onChange={(springPreset) => { update({ springPreset }); onPreview?.(); }}
      />
    </SettingSection>
  );
}

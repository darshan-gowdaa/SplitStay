import Link from "next/link";
import { motion } from "motion/react";
import { Button, Icon } from "../design-system/components/Button.jsx";
import { springFor } from "../design-system/tokens/theme.js";
import { MODE_LABELS } from "./prefs-schema.js";

const MOTION_LABELS = { expressive: "Expressive", standard: "Smooth", off: "Off" };
const SPRING_LABELS = { snappy: "Snappy", balanced: "Balanced", playful: "Playful" };

export function SettingsPreview({ prefs, calm, reducedMotion = false, bounceKey, onBounce }) {
  const spatial = calm ? { duration: 0 } : springFor(prefs);
  const motionSummary = calm
    ? (reducedMotion ? "Paused by OS reduced motion" : "Motion is paused")
    : [MOTION_LABELS[prefs.motion], prefs.motion === "expressive" && SPRING_LABELS[prefs.springPreset]]
        .filter(Boolean)
        .join(" · ");
  return (
    <div className="settings-live-preview">
      <div className="settings-live-heading">
        <h2>Live preview</h2>
        <span className="settings-preview-mode">{prefs.mode === "auto" ? "System theme" : MODE_LABELS[prefs.mode]}</span>
      </div>
      <div className="settings-preview-balance">
        <div>
          <small>Sample balance</small>
          <strong className="num">{prefs.hideAmounts ? "••••" : "₹2,480.00"}</strong>
        </div>
        <motion.span
          key={bounceKey}
          className="settings-preview-shape"
          initial={calm || !bounceKey ? false : { scale: 0.76, y: 7, rotate: -14, borderRadius: "50%" }}
          animate={{
            scale: 1, y: 0, rotate: 0,
            borderRadius: `${prefs.radius}px 50% ${prefs.radius}px 50%`,
          }}
          transition={spatial}
        >
          <Icon name="account_balance_wallet" filled />
        </motion.span>
      </div>
      <m3e-linear-progress-indicator aria-label="Sample progress" variant={calm ? "flat" : "wavy"} value={68} />
      <div className="settings-preview-caption">
        <span>{prefs.font}</span>
        <span>{prefs.variant.replaceAll("-", " ")}</span>
      </div>
      {onBounce && (
        <div className="settings-preview-actions">
          <Button variant="filled" icon="play_arrow" disabled={calm} onClick={onBounce}>Test spring</Button>
          <small>{motionSummary}</small>
        </div>
      )}
    </div>
  );
}

function TileContent({ icon, title, detail }) {
  return (
    <>
      <span className="settings-tile-icon"><Icon name={icon} /></span>
      <span className="settings-tile-body"><strong>{title}</strong><span>{detail}</span></span>
      <Icon name="chevron_right" />
    </>
  );
}

export function SettingsOverview({ prefs, calm, onSelect, profileHref, preview }) {
  const tiles = [
    ["look", "palette", "Appearance", `${MODE_LABELS[prefs.mode]} · ${prefs.variant.replaceAll("-", " ")}`],
    ["layout", "dashboard_customize", "Layout & type", `${prefs.font} · ${prefs.scale}%`],
    ["motion", "motion_photos_on", "Motion & springs", calm ? "Motion paused" : [MOTION_LABELS[prefs.motion], prefs.motion === "expressive" && SPRING_LABELS[prefs.springPreset]].filter(Boolean).join(" · ")],
    ["audio", "volume_up", "Sound & feedback", prefs.sound ? `Sounds on · ${prefs.volume}%` : "Sounds off"],
    ["privacy", "shield", "Privacy & data", prefs.hideAmounts ? "Amounts hidden" : "Amounts visible"],
  ];
  const spatial = springFor(prefs);
  return (
    <div className="settings-bento">
      {preview}
      {tiles.map(([id, icon, title, detail]) => (
        <motion.button
          type="button"
          key={id}
          className="settings-tile"
          data-section={id}
          onClick={() => onSelect(id)}
          whileHover={calm ? undefined : { y: -2 }}
          whileTap={calm ? undefined : { scale: 0.98 }}
          transition={spatial}
        >
          <TileContent icon={icon} title={title} detail={detail} />
        </motion.button>
      ))}
      {profileHref && (
        <Link className="settings-tile" data-section="profile" href={profileHref}>
          <TileContent icon="account_circle" title="Profile" detail="UPI details and payment proofs" />
        </Link>
      )}
    </div>
  );
}

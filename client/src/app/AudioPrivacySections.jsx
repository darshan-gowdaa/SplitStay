import { unlock, feedback } from "../lib/feedback.js";
import { Button } from "../design-system/components/Button.jsx";
import { M3eSlider } from "../design-system/components/Controls.jsx";
import { SettingRow, SettingSection } from "./LookSection.jsx";

export function AudioSection({ p, update, onReset }) {
  return (
    <SettingSection icon="volume_up" title="Sound & feedback" subtitle="Audio and haptics after confirmation" onReset={onReset}>
      <SettingRow
        icon="notifications_active"
        title="Completion sounds"
        description="Short tone after the server confirms an action"
        trailing={<m3e-switch slot="trailing" aria-label="Completion sounds" checked={Boolean(p.sound)} onChange={(e) => update({ sound: e.target.checked })} />}
      />
      <SettingRow icon="graphic_eq" title="Volume" description="Output level for feedback tones">
        <M3eSlider label="Volume" min={0} max={100} step={10} unit="%" value={p.volume ?? 60} onChange={(volume) => update({ volume })} />
      </SettingRow>
      <SettingRow icon="music_note" title="Preview tones" description="Pending or rejected payments stay silent">
        <div className="choices">
          {[
            ["confirmed", "Settled", "volume_up"],
            ["save", "Saved", "check"],
            ["chore", "Chore", "task_alt"],
            ["delete", "Delete", "delete"],
          ].map(([kind, label, icon]) => (
            <Button key={kind} variant="outlined" icon={icon} onClick={() => { unlock(); feedback(kind, true); }}>
              {label}
            </Button>
          ))}
        </div>
      </SettingRow>
      {typeof navigator !== "undefined" && "vibrate" in navigator && (
        <SettingRow
          icon="vibration"
          title="Haptic feedback"
          description="Subtle vibration on supported devices"
          trailing={<m3e-switch slot="trailing" aria-label="Haptic feedback" checked={Boolean(p.haptics)} onChange={(e) => update({ haptics: e.target.checked })} />}
        />
      )}
    </SettingSection>
  );
}

export function PrivacySection({ p, update, exported, importStatus, importInputRef, onExport, onImportFile, onReset }) {
  return (
    <SettingSection icon="shield" title="Privacy & data" subtitle="Amount visibility and local preference backup" onReset={onReset}>
      <SettingRow
        icon="visibility_off"
        title="Hide amounts"
        description="Masks rupee balances across screens"
        trailing={<m3e-switch slot="trailing" aria-label="Hide amounts" checked={Boolean(p.hideAmounts)} onChange={(e) => update({ hideAmounts: e.target.checked })} />}
      />
      <SettingRow
        icon="download"
        title="Preferences backup"
        description="Move your settings between devices with a JSON file up to 64 KB. Your flat’s records stay private."
      >
        <div className="action-row">
          <input ref={importInputRef} type="file" accept="application/json,.json" className="sr-only" aria-label="Import preferences JSON file" onChange={onImportFile} />
          <Button variant="outlined" icon={exported ? "check" : "download"} onClick={onExport}>
            {exported ? "Exported JSON" : "Export preferences"}
          </Button>
          <Button variant="outlined" icon="upload" onClick={() => importInputRef.current?.click()}>
            Import preferences
          </Button>
        </div>
        {importStatus && (
          <div role={importStatus.kind === "error" ? "alert" : "status"} className={importStatus.kind === "error" ? "inline-error" : "status-inline pos"}>
            {importStatus.kind === "ok" && <span className="status-dot" aria-hidden="true" />}
            {importStatus.msg}
          </div>
        )}
      </SettingRow>
    </SettingSection>
  );
}

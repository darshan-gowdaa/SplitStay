import { memo } from "react";
import { Button } from "../design-system/components/Button.jsx";

const SHORTCUTS = [
  ["n", "Add new expense"],
  ["/", "Focus expense search"],
  ["g then h", "Go to Home"],
  ["g then b", "Go to Bills"],
  ["g then s", "Go to Settle"],
  ["g then c", "Go to Chores"],
  ["g then f", "Go to Flat"],
  ["?", "Toggle this dialog"],
];

export const ShortcutsDialog = memo(function ShortcutsDialog({ open, onClose }) {
  if (!open) return null;
  return (
    <m3e-dialog
      open
      dismissible
      close-label="Close shortcuts"
      onclosed={onClose}
      aria-label="Keyboard shortcuts"
    >
      <h2 slot="header">Keyboard shortcuts</h2>
      <div className="ledger-list shortcut-list">
        {SHORTCUTS.map(([key, label]) => (
          <div className="ledger-row ledger-row-compact" key={key}>
            <span className="ledger-row-main">{label}</span>
            <kbd className="keycap">{key}</kbd>
          </div>
        ))}
      </div>
      <div slot="actions">
        <Button onClick={onClose}>Done</Button>
      </div>
    </m3e-dialog>
  );
});

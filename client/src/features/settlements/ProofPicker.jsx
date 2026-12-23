import { useId, useRef, useState } from "react";
import {
  Action,
  Button,
  Icon,
} from "../../design-system/components/Button.jsx";
import { compressScreenshot } from "../../lib/proof.js";

/**
 * Reusable M3E screenshot uploader for paid UPI confirmations.
 * Compresses images client-side (<= 500 KB WebP/JPEG) with live preview.
 */
export function ProofPicker({
  label = "Payment screenshot (optional)",
  proof,
  onChange,
  disabled = false,
}) {
  const inputId = useId();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const compressed = await compressScreenshot(file);
      onChange(compressed);
    } catch (err) {
      setError(err?.message || "Could not process screenshot");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="proof-picker">
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        aria-label={"Upload " + label}
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        disabled={disabled || busy}
        onChange={handleFile}
      />
      {proof ? (
        <div className="proof-preview-card">
          <img
            src={proof.dataUrl}
            alt={label + " preview"}
            className="proof-thumb"
          />
          <div className="row-main">
            <b>Screenshot ready</b>
            <small className="num">
              {proof.mimeType.replace("image/", "").toUpperCase()} ·{" "}
              {proof.sizeLabel}
            </small>
          </div>
          <Action
            icon="delete"
            label="Remove screenshot"
            disabled={disabled}
            onClick={() => onChange(null)}
          />
        </div>
      ) : (
        <div className="proof-dropzone">
          <Icon name="add_photo_alternate" />
          <div className="row-main">
            <b>{label}</b>
            <small>PNG, JPEG, or WebP · max 500 KB</small>
          </div>
          <Button
            type="button"
            variant="tonal"
            icon="upload"
            disabled={disabled || busy}
            onClick={() => inputRef.current?.click()}
          >
            {busy ? "Processing…" : "Choose image"}
          </Button>
        </div>
      )}
      {error && (
        <div role="alert" className="inline-error">
          {error}
        </div>
      )}
    </div>
  );
}

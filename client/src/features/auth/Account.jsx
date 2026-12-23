import { useState } from "react";
import {
  Button,
  Field,
  Icon,
} from "../../design-system/components/Button.jsx";
function passwordStrength(value) {
  if (!value) return { score: 0, label: "", tone: "neutral" };
  let score = 0;
  if (value.length >= 6) score += 1;
  if (value.length >= 10) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d|[^A-Za-z0-9]/.test(value)) score += 1;
  const clamped = Math.min(4, Math.max(1, score));
  if (value.length < 10)
    return { score: 1, label: "Too short (min 10)", tone: "neg" };
  if (clamped <= 2) return { score: 2, label: "Fair", tone: "warn" };
  if (clamped === 3) return { score: 3, label: "Good", tone: "pos" };
  return { score: 4, label: "Strong", tone: "pos" };
}
export function Account({ register, run, busy, pending, error, clearError }) {
  const [showPw, setShowPw] = useState(false);
  const [pwValue, setPwValue] = useState("");
  const strength = register ? passwordStrength(pwValue) : null;
  const submitLabel = pending
    ? register ? "Creating account…" : "Logging in…"
    : register ? "Register" : "Log in";
  return (
    <form
      aria-busy={pending}
      onInput={error ? clearError : undefined}
      onSubmit={(e) => {
        e.preventDefault();
        run({
          path: register ? "auth/register" : "auth/login",
          data: Object.fromEntries(new FormData(e.currentTarget)),
        });
      }}
    >
      <div className="form-head">
        <span className="ledger-row-icon">
          <Icon name={register ? "group_add" : "login"} />
        </span>
        <h1>{register ? "Create your account" : "Log in to SplitStay"}</h1>
        <small>
          {register
            ? "Then create a household or join with an invite code."
            : "Pick up where you left off with your flatmates."}
        </small>
      </div>
      {register && (
        <Field>
          Name
          <input name="name" required maxLength="48" autoComplete="name" />
        </Field>
      )}
      <Field>
        Email
        <input
          type="email"
          name="email"
          required
          maxLength={254}
          autoComplete="username"
        />
      </Field>
      <div className="pw-field-group">
        <div className="pw-row">
          <Field>
            Password
            <input
              type={showPw ? "text" : "password"}
              name="password"
              required
              minLength={register ? 10 : undefined}
              maxLength="128"
              placeholder={register ? "At least 10 characters" : ""}
              autoComplete={register ? "new-password" : "current-password"}
              onChange={
                register ? (e) => setPwValue(e.target.value) : undefined
              }
            />
          </Field>
          <Button
            type="button"
            variant="text"
            aria-label={showPw ? "Hide password" : "Show password"}
            onClick={() => setShowPw((v) => !v)}
          >
            {showPw ? "Hide" : "Show"}
          </Button>
        </div>
        {register && pwValue.length > 0 && (
          <div className="pw-strength" aria-live="polite">
            <div className="pw-strength-bars" aria-hidden="true">
              {[1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className={
                    "pw-strength-bar" +
                    (level <= strength.score
                      ? " is-filled " + strength.tone
                      : "")
                  }
                />
              ))}
            </div>
            <small className={"pw-strength-label " + strength.tone}>
              {strength.label}
            </small>
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="inline-error">
          {error === "Invalid login"
            ? "Email or password is incorrect. Check both and try again."
            : error}
        </p>
      )}
      <Button disabled={busy && !pending} loading={pending}>
        {submitLabel}
        <m3e-loading-indicator slot="loading-indicator" aria-hidden="true" />
      </Button>
    </form>
  );
}

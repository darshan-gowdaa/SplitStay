import { useState } from "react";
import {
  Action,
  Button,
  Field,
} from "../../design-system/components/Button.jsx";
function passwordStrength(value) {
  if (!value) return { score: 0, label: "", tone: "neutral" };
  let score = 0;
  if (value.length >= 6) score += 1;
  if (value.length >= 10) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d|[^A-Za-z0-9]/.test(value)) score += 1;
  const clamped = Math.min(4, Math.max(1, score));
  if (value.length < 10) return { score: 1, label: "Too short (min 10)", tone: "neg" };
  if (clamped <= 2) return { score: 2, label: "Fair", tone: "warn" };
  if (clamped === 3) return { score: 3, label: "Good", tone: "pos" };
  return { score: 4, label: "Strong", tone: "pos" };
}
export function Account({ register, run, busy }) {
  const [showPw, setShowPw] = useState(false);
  const [pwValue, setPwValue] = useState("");
  const strength = register ? passwordStrength(pwValue) : null;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run({
          path: register ? "auth/register" : "auth/login",
          data: Object.fromEntries(new FormData(e.currentTarget)),
        });
      }}
    >
      <div className="form-head">
        <h2>{register ? "Create account" : "Log in"}</h2>
        <small>
          {register
            ? "Use an email and a 10+ character password"
            : "Access your household ledger"}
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
        <input type="email" name="email" required autoComplete="email" />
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
              onChange={register ? (e) => setPwValue(e.target.value) : undefined}
            />
          </Field>
          <Action
            type="button"
            label={showPw ? "Hide password" : "Show password"}
            icon={showPw ? "visibility_off" : "visibility"}
            onClick={() => setShowPw((v) => !v)}
          />
        </div>
        {register && pwValue.length > 0 && (
          <div className="pw-strength" aria-live="polite">
            <div className="pw-strength-bars" aria-hidden="true">
              {[1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className={
                    "pw-strength-bar" +
                    (level <= strength.score ? " is-filled " + strength.tone : "")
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
      <Button disabled={busy}>{register ? "Register" : "Log in"}</Button>
    </form>
  );
}

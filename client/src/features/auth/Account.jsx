import { useState } from "react";
import {
  Action,
  Button,
  Field,
} from "../../design-system/components/Button.jsx";
export function Account({ register, run, busy }) {
  const [showPw, setShowPw] = useState(false);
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
      <h2>{register ? "Create account" : "Welcome back"}</h2>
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
          />
        </Field>
        <Action
          type="button"
          label={showPw ? "Hide password" : "Show password"}
          icon={showPw ? "visibility_off" : "visibility"}
          onClick={() => setShowPw((v) => !v)}
        />
      </div>
      <Button disabled={busy}>{register ? "Register" : "Log in"}</Button>
    </form>
  );
}

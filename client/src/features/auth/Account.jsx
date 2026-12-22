import { Button, Field } from "../../design-system/components/Button.jsx";
export function Account({ register, run, busy }) {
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
      <Field>
        Password
        <input
          type="password"
          name="password"
          required
          minLength="10"
          maxLength="128"
          placeholder="At least 10 characters"
          autoComplete={register ? "new-password" : "current-password"}
        />
      </Field>
      <Button disabled={busy}>{register ? "Register" : "Log in"}</Button>
    </form>
  );
}

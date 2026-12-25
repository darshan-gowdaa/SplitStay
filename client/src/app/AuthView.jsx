import Link from "next/link";
import { Card } from "../design-system/components/Button.jsx";
import { Account } from "../features/auth/Account.jsx";
import { Welcome } from "../features/auth/Welcome.jsx";

export function AuthView({
  pathname,
  props,
  pending,
  error,
  clearError,
  showDemo,
}) {
  const isRegister = pathname === "/register";
  return (
    <div className="auth auth-entry">
      <Card className="auth-card">
        <Account
          key={pathname}
          register={isRegister}
          {...props}
          pending={pending}
          error={error}
          clearError={clearError}
        />
        <div className="line auth-links">
          <Link className="nav-quiet" href={isRegister ? "/login" : "/register"}>
            {isRegister ? "Already registered? Log in" : "Create account"}
          </Link>
          {showDemo && (
            <Link className="nav-quiet" href="/demo">
              Try live demo
            </Link>
          )}
        </div>
      </Card>
      <Welcome compact />
    </div>
  );
}

import Link from "next/link";
import {
  Avatar,
  Button,
  Card,
  DemoGridSkeleton,
  Empty,
  Icon,
} from "../design-system/components/Button.jsx";
import { Account } from "../features/auth/Account.jsx";
import { DemoStates } from "../features/auth/DemoStates.jsx";
import { Welcome } from "../features/auth/Welcome.jsx";

export function DemoView({ demo, showDemo, busy, onSelect }) {
  return (
    <Card>
      {!demo.error && (
        <>
          <div className="line intro-tight">
            <div className="card-head-stack">
              <small>Interactive sandbox · fictional data</small>
              <h1>Explore Gulmohar House</h1>
            </div>
            <span className="ledger-row-icon">
              <Icon name="apartment" />
            </span>
          </div>
          <p className="muted-copy">
            Choose a fictional flatmate to explore shared bills and chores.
            Everyone can see changes here. Keep personal and banking details
            private.
          </p>
        </>
      )}
      {demo.isPending && <DemoGridSkeleton count={5} />}
      {!demo.isPending && demo.data?.people?.length > 0 && (
        <div className="demo-grid">
          {demo.data.people.map((name, idx) => (
            <m3e-card
              actionable
              variant="outlined"
              className="demo-person"
              key={name}
              disabled={busy}
              onClick={() => onSelect(name)}
            >
              <span className="demo-identity">
                <Avatar name={name} size={52} />
                <b>{name}</b>
                <small>{idx === 0 ? "Admin" : "Flatmate"}</small>
              </span>
            </m3e-card>
          ))}
        </div>
      )}
      {demo.error && !showDemo ? (
        <>
          <h1>Demo unavailable</h1>
          <p>
            This server has the demo turned off. Log in or create an account to
            start a household.
          </p>
        </>
      ) : (
        demo.error && (
          <Empty
            icon="info"
            action={
              <Button variant="tonal" onClick={() => demo.refetch()}>
                Try again
              </Button>
            }
          >
            {demo.error.message}
          </Empty>
        )
      )}
      <div className="action-row">
        <Link className="nav-quiet" href="/login">
          Log in with an account
        </Link>
        <Link className="nav-quiet" href="/register">
          Create account
        </Link>
      </div>
      <DemoStates />
    </Card>
  );
}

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

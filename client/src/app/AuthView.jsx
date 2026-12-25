import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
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
import { SPRINGS } from "../design-system/tokens/theme.js";

export function DemoView({ demo, showDemo, busy, onSelect }) {
  const [picked, setPicked] = useState(null);
  function choose(name) {
    if (busy) return;
    setPicked(name);
    onSelect(name);
  }
  return (
    <div className="demo-expressive">
      {!demo.error ? (
        <section className="demo-hero" aria-labelledby="demo-heading">
          <div className="demo-hero-copy">
            <span className="demo-eyebrow">
              <Icon name="science" />
              Interactive sandbox · fictional data
            </span>
            <h1 id="demo-heading">Explore Gulmohar House</h1>
            <p>
              Pick a fictional flatmate to try shared splits, pending repayments, and rotating chores. Everyone here shares the sandbox, so keep personal details private.
            </p>
          </div>
          <span className="demo-hero-emblem" aria-hidden="true">
            <Icon name="apartment" filled />
          </span>
        </section>
      ) : (
        <Card className="demo-error-card">
          {!showDemo ? (
            <>
              <h1>Demo unavailable</h1>
              <p>
                This server has the demo turned off. Log in or create an account to
                start a household.
              </p>
            </>
          ) : (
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
          )}
        </Card>
      )}

      {!demo.error && (
        <section className="demo-picker" aria-label="Choose a demo flatmate">
          {demo.isPending ? (
            <DemoGridSkeleton count={5} />
          ) : (
            demo.data?.people?.length > 0 && (
              <div className="demo-grid">
                {demo.data.people.map((name, idx) => {
                  const isAdmin = idx === 0;
                  const active = busy && picked === name;
                  return (
                    <motion.div
                      key={name}
                      className="demo-tile-wrap"
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.97 }}
                      transition={SPRINGS.balanced}
                    >
                      <m3e-card
                        actionable
                        variant="outlined"
                        className={`demo-person${isAdmin ? " is-admin" : ""}${active ? " is-entering" : ""}`}
                        disabled={busy}
                        onClick={() => choose(name)}
                      >
                        <span className="demo-identity">
                          <span className="demo-avatar-frame">
                            <Avatar name={name} size={56} />
                          </span>
                          <b>{name}</b>
                          <span className={`demo-role-pill${isAdmin ? " is-admin" : ""}`}>
                            {active ? "Opening…" : isAdmin ? "Admin" : "Flatmate"}
                          </span>
                        </span>
                      </m3e-card>
                    </motion.div>
                  );
                })}
              </div>
            )
          )}
        </section>
      )}

      <div className="demo-footer-actions">
        <Link className="nav-quiet" href="/login">
          Log in with an account
        </Link>
        <Link className="nav-quiet" href="/register">
          Create account
        </Link>
      </div>
      <DemoStates />
    </div>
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

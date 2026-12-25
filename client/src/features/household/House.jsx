import "../../design-system/components/workspace-m3e.js";
import { useRouter } from "next/navigation";
import {
  Button,
  Field,
  Card,
  Icon,
  Empty,
} from "../../design-system/components/Button.jsx";
export function House({ user, run, busy }) {
  const router = useRouter();
  return (
    <div className="house-page">
      <div className="intro-block">
        <h1>Hi, {user.name}</h1>
        <p className="subtitle">Pick a flat or create a new one</p>
      </div>
      {!user.flats.length ? (
        <Card>
          <Empty icon="apartment">
            No households yet. Create a flat or join with an invite code
          </Empty>
        </Card>
      ) : (
        <Card>
          <div className="line card-head">
            <h2>Your households</h2>
            <small className="num">{user.flats.length}</small>
          </div>
          <div className="ledger-list">
            {user.flats.map((f) => (
              <button
                type="button"
                className="ledger-row ledger-row-button"
                key={f._id}
                onClick={() => router.push("/households/" + f._id)}
              >
                <span className="ledger-row-icon">
                  <Icon name="apartment" />
                </span>
                <span className="ledger-row-main">
                  <b>{f.name}</b>
                  <small>Open household ledger</small>
                </span>
                <span className="ledger-row-end">
                  <Icon name="arrow_forward" />
                </span>
              </button>
            ))}
          </div>
        </Card>
      )}
      <div className="grid">
        {["name", "code"].map((field) => (
          <Card key={field}>
            <div className="card-head-stack">
              <h2>{field === "name" ? "Start a flat" : "Join your flatmates"}</h2>
              <small>
                {field === "name"
                  ? "Creates a shared ledger with you as admin"
                  : "Paste the 12-character invite code"}
              </small>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                run({
                  path: "households" + (field === "code" ? "/join" : ""),
                  data: Object.fromEntries(new FormData(e.currentTarget)),
                });
              }}
            >
              <Field>
                {field === "name" ? "Household name" : "Invite code"}
                <input
                  name={field}
                  required
                  minLength={field === "code" ? 12 : 1}
                  autoCapitalize={field === "code" ? "none" : "words"}
                  spellCheck={field !== "code"}
                  maxLength={field === "code" ? 12 : 60}
                  placeholder={field === "code" ? "12-character code" : "e.g. Gulmohar House"}
                />
              </Field>
              <Button
                icon={field === "name" ? "add_home" : "group_add"}
                disabled={busy}
              >
                {field === "name" ? "Create household" : "Join household"}
              </Button>
            </form>
          </Card>
        ))}
      </div>
    </div>
  );
}

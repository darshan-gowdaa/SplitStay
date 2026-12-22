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
    <>
      <h1>Hi, {user.name}</h1>
      <p className="subtitle">
        Pick a flat or create a new one with your flatmates.
      </p>
      {!user.flats.length ? (
        <Card>
          <Empty icon="apartment">
            No households yet. Create your first flat or join with an invite
            code.
          </Empty>
        </Card>
      ) : (
        <m3e-list variant="segmented" className="house-list">
          {user.flats.map((f) => (
            <m3e-list-item-button
              key={f._id}
              onClick={() => router.push("/households/" + f._id)}
            >
              <span className="tile" slot="leading">
                <Icon name="apartment" />
              </span>
              <b>{f.name}</b>
              <Icon slot="trailing" name="arrow_forward" />
            </m3e-list-item-button>
          ))}
        </m3e-list>
      )}
      <div className="grid">
        {["name", "code"].map((field) => (
          <Card key={field}>
            <h2>{field === "name" ? "Start a flat" : "Join your flatmates"}</h2>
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
    </>
  );
}

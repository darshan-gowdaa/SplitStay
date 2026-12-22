import {
  Button,
  Field,
  Card,
  Icon,
} from "../../design-system/components/Button.jsx";
import Link from "next/link";
export function House({ user, run, busy }) {
  return (
    <>
      <h1>Hi, {user.name}</h1>
      {!user.flats.length && (
        <p>Create your first flat or join with an invite code.</p>
      )}
      {user.flats.map((f) => (
        <Link key={f._id} href={"/households/" + f._id}>
          <Icon name="apartment" />
          {f.name} <Icon name="arrow_forward" />
        </Link>
      ))}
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
                <input name={field} required />
              </Field>
              <Button disabled={busy}>
                {field === "name" ? "Create household" : "Join household"}
              </Button>
            </form>
          </Card>
        ))}
      </div>
    </>
  );
}

import { Button } from "../../design-system/components/Button.jsx";
import { Link } from "react-router";
export function House({ user, run, busy }) {
  return (
    <>
      <h1>Hi, {user.name}</h1>
      {user.flats.map((f) => (
        <Link key={f._id} to={"/flat/" + f._id}>
          {f.name} ↗
        </Link>
      ))}
      {["name", "code"].map((field) => (
        <form
          key={field}
          onSubmit={(e) => {
            e.preventDefault();
            run({
              path: "households" + (field === "code" ? "/join" : ""),
              data: Object.fromEntries(new FormData(e.currentTarget)),
            });
          }}
        >
          <label>
            {field === "name" ? "Household name" : "Invite code"}
            <input name={field} required />
          </label>
          <Button disabled={busy}>
            {field === "name" ? "Create household" : "Join household"}
          </Button>
        </form>
      ))}
    </>
  );
}

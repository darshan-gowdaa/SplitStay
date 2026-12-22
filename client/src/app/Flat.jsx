import { useState } from "react";
import { Trends } from "../features/dashboard/Trends.jsx";
import { Statement } from "../features/dashboard/Statement.jsx";
import { motion } from "motion/react";
import { HouseArt } from "./HouseArt.jsx";
import {
  Button,
  Action,
  Card,
  Icon,
  Avatar,
  Empty,
} from "../design-system/components/Button.jsx";
import { Chores } from "../features/chores/Chores.jsx";
import { Expenses } from "../features/expenses/Expenses.jsx";
import { Payments } from "../features/settlements/Payments.jsx";
import { rupees } from "../lib/format.js";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
const sections = {
  Home: "",
  Bills: "/expenses",
  Settle: "/settlements",
  Chores: "/chores",
  Flat: "/members",
};
export function Flat({ flat, user, path, run, busy, code }) {
  const router = useRouter();
  const params = useSearchParams();
  const pathname = usePathname();
  const tab =
    Object.keys(sections).find((k) => pathname === "/" + path + sections[k]) ||
    "Home";
  function go({ tab, ...filters }, options) {
    const query = new URLSearchParams(filters).toString();
    router[options?.replace ? "replace" : "push"](
      "/" + path + sections[tab] + (query ? "?" + query : ""),
    );
  }
  const page = Number(params.get("page") || 0);
  const admin = flat.members[0].uid === user.id;
  const name = (id) =>
    flat.members.find((m) => m.uid === id)?.name || "Former member";
  function resource(kind, id) {
    switch (kind) {
      case "discussion":
        return "expenses/" + id + "/discussion";
      case "monthly":
        return "expenses/" + id + "/recurrence";
      case "payments":
        return id ? "settlements/" + id : "settlements";
      case "shopping":
        return id ? "shopping-items/" + id + "/purchase" : "shopping-items";
      case "chores":
        return id ? "chores/" + id + "/completion" : "chores";
      default:
        return kind + (id ? "/" + id : "");
    }
  }
  const save = (kind, data, id, done) =>
    run({
      path: path + "/" + resource(kind, id),
      data,
      method: id ? (data ? "PATCH" : "DELETE") : "POST",
      done,
    });
  const props = { flat, user, name, save, busy, admin };
  const [hidden, hide] = useState(
    () => localStorage.getItem("hide-dashboard") === "yes",
  );
  const amount = (value) => (hidden ? "••••" : rupees(value));
  const balance = flat.balances[user.id];
  const tasks = flat.chores.filter((c) => c.uid === user.id);
  const active = tasks.filter((c) => !c.done);
  const tabs = {
    Home: "home",
    Bills: "receipt_long",
    Settle: "handshake",
    Chores: "task_alt",
    Flat: "group",
  };
  function items() {
    return Object.entries(tabs).map(([title, icon]) => (
      <m3e-nav-item
        key={title}
        aria-label={title}
        selected={title === tab}
        onClick={() => go({ tab: title })}
      >
        <Icon slot="icon" name={icon} />
        {title}
      </m3e-nav-item>
    ));
  }
  return (
    <>
      <nav aria-label="Household">
        <m3e-nav-rail>{items()}</m3e-nav-rail>
        <m3e-nav-bar mode="compact">{items()}</m3e-nav-bar>
      </nav>
      <motion.div key={tab + page} initial={{ y: 14 }} animate={{ y: 0 }}>
        <div className="line intro">
          <div>
            <h2>{flat.name}</h2>
            <h1>
              {tab === "Home"
                ? "Hi, " + user.name
                : {
                    Bills: "Expenses",
                    Chores: "Chores",
                    Settle: "Settle up",
                    Flat: "Your flat",
                  }[tab] || flat.name}
            </h1>
          </div>
          {tab === "Home" && (
            <div className="stack">
              {flat.members.slice(0, 5).map((m) => (
                <Avatar key={m.uid} name={m.name} />
              ))}
            </div>
          )}
        </div>
        {tab === "Home" && (
          <>
            <Card className="hero">
              <HouseArt />
              <div className="money">
                <div className="actions">
                  {balance < 0
                    ? "You owe"
                    : balance
                      ? "You get back"
                      : "All settled"}
                  <Action
                    icon={hidden ? "visibility_off" : "visibility"}
                    label={
                      hidden
                        ? "Show dashboard amounts"
                        : "Hide dashboard amounts"
                    }
                    onClick={() => {
                      localStorage.setItem(
                        "hide-dashboard",
                        hidden ? "no" : "yes",
                      );
                      hide(!hidden);
                    }}
                  />
                </div>
                <motion.strong
                  key={String(hidden) + balance}
                  initial={{ y: 8 }}
                  animate={{ y: 0 }}
                >
                  {amount(Math.abs(balance))}
                </motion.strong>
                <div className="actions">
                  <Button
                    icon="add"
                    onClick={() => go({ tab: "Bills", add: "1" })}
                  >
                    Add expense
                  </Button>
                  <Button variant="tonal" onClick={() => go({ tab: "Settle" })}>
                    Settle up
                  </Button>
                </div>
              </div>
            </Card>
            <div className="grid">
              <Card>
                <div className="line">
                  <h2>Recent expenses</h2>
                  <Action
                    label="View all expenses"
                    icon="arrow_forward"
                    onClick={() => go({ tab: "Bills" })}
                  />
                </div>
                {!flat.expenses.length && (
                  <Empty icon="receipt_long">
                    Your first shared bill will appear here.
                  </Empty>
                )}
                {flat.expenses.slice(0, 4).map((e) => (
                  <div className="row" key={e._id}>
                    <span className="tile">
                      <Icon
                        name={
                          {
                            Groceries: "shopping_basket",
                            Dining: "restaurant",
                            Home: "chair",
                            Internet: "wifi",
                            Rent: "apartment",
                            Utilities: "bolt",
                          }[e.category] || "receipt"
                        }
                      />
                    </span>
                    <div>
                      <b>{e.title}</b>
                      <small>
                        {name(e.payer)} paid ·{" "}
                        {new Date(e.date).toLocaleDateString("en-IN", {
                          month: "short",
                          day: "numeric",
                        })}
                      </small>
                    </div>
                    <b>{amount(e.total)}</b>
                  </div>
                ))}
              </Card>
              <Card>
                <div className="line">
                  <h2>My chores</h2>
                  <Action
                    label="Open chores"
                    icon="arrow_forward"
                    onClick={() => go({ tab: "Chores" })}
                  />
                </div>
                {!active.length ? (
                  <Empty>Nothing due on this page</Empty>
                ) : (
                  <>
                    <small>{active.length} remaining</small>
                    <m3e-linear-progress-indicator
                      aria-label="Chores completed"
                      variant="wavy"
                      value={
                        (100 * (tasks.length - active.length)) / tasks.length
                      }
                    />
                  </>
                )}
                {active.slice(0, 3).map((c) => (
                  <div className="row" key={c._id}>
                    <span className="tile">
                      <Icon name="task_alt" />
                    </span>
                    <div>
                      <b>{c.title}</b>
                      <small>{c.due}</small>
                    </div>
                    <Action
                      label={"Complete " + c.title}
                      disabled={busy}
                      icon="check"
                      onClick={() => save("chores", {}, c._id)}
                    />
                  </div>
                ))}
                {flat.report.pending > 0 && (
                  <Button
                    icon="payments"
                    variant="tonal"
                    onClick={() => go({ tab: "Settle" })}
                  >
                    Pending payments · {flat.report.pending}
                  </Button>
                )}
              </Card>
            </div>
            <div className="grid">
              <Trends report={flat.report} hidden={hidden} />
              <Card>
                <h2>Recent activity</h2>
                {flat.activity.map((a, i) => (
                  <div className="event" key={i}>
                    <Icon name="history" />
                    {a}
                  </div>
                ))}
              </Card>
            </div>
          </>
        )}
        {tab === "Chores" && <Chores {...props} />}
        {tab === "Bills" && (
          <Expenses
            {...props}
            add={params.has("add")}
            close={() => go({ tab: "Bills" }, { replace: true })}
          />
        )}
        {tab === "Settle" && <Payments {...props} />}
        {tab === "Flat" && (
          <>
            <Statement flat={flat} name={name} path={path} />
            {flat.members.map((m) => (
              <section className="row member" key={m.uid}>
                <Avatar name={m.name} />
                <div>
                  <b>{m.name}</b>
                  <small>
                    {m.role} · {rupees(flat.balances[m.uid])}
                  </small>
                </div>
                {admin && m.uid !== user.id && (
                  <Button
                    variant="outlined"
                    onClick={() =>
                      confirm("Remove member?") &&
                      save("members", undefined, m.uid)
                    }
                  >
                    Remove
                  </Button>
                )}
              </section>
            ))}
            {admin && (
              <Button icon="person_add" onClick={() => save("invites", {})}>
                New invite
              </Button>
            )}
            {code && (
              <p>
                Valid for 24 hours <code>{code}</code>
              </p>
            )}
          </>
        )}
        {tab !== "Flat" && (
          <article>
            {page > 0 && (
              <Button onClick={() => go({ tab, page: page - 1 })}>
                Previous
              </Button>
            )}
            {flat.more && (
              <Button onClick={() => go({ tab, page: page + 1 })}>Next</Button>
            )}
          </article>
        )}
      </motion.div>
    </>
  );
}

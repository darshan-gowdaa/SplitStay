import { randomUUID } from "node:crypto";
import { User } from "../src/modules/auth/model.js";
import { authenticate, current } from "../src/modules/auth/service.js";
import { Flat } from "../src/modules/households/model.js";
import { expense } from "../src/modules/expenses/service.js";

export const DEMO_NAMES = ["Ananya", "Kabir", "Meera", "Rohan", "Isha"];
const demoEmail = (name) => name.toLowerCase() + "@demo.splitstay.invalid";

function populateDemoFlat(people) {
  const date = (offset = 0) =>
    new Date(Date.now() + offset * 86400000).toLocaleDateString("sv-SE", {
      timeZone: "Asia/Kolkata",
    });
  const ids = people.map((p) => p.uid);
  const [a, b, c, d, e] = ids;
  const flat = new Flat({ name: "Gulmohar House", demo: true, members: people });
  for (const [title, category, payer, total, days, mode, weights] of [
    ["October rent", "Rent", a, 4000000, -90, "equal", [1, 1, 1, 1, 1]],
    ["October groceries", "Groceries", c, 325000, -82, "equal", [1, 1, 1, 1, 1]],
    ["November rent", "Rent", a, 4000000, -60, "equal", [1, 1, 1, 1, 1]],
    ["November electricity", "Utilities", b, 248000, -49, "equal", [1, 1, 1, 1, 1]],
    ["November supplies", "Home", b, 240000, -38, "equal", [1, 1, 1, 1, 1]],
    ["OTT & music bundle", "Subscriptions", e, 79900, -28, "equal", [1, 1, 1, 1, 1]],
    ["Monthly rent", "Rent", a, 4000000, -18, "shares", [2, 2, 1, 1, 1]],
    ["LPG cylinder refill", "Utilities", e, 92000, -12, "equal", [1, 1, 1, 1, 1]],
    ["Electricity", "Utilities", b, 210000, -7, "equal", [1, 1, 1, 1, 1]],
    ["Wi-Fi recharge", "Internet", d, 99900, -5, "equal", [1, 1, 1, 1, 1]],
    ["Kitchen supplies", "Home", c, 78000, -3, "equal", [1, 1, 1, 1, 1]],
    ["Friday dinner", "Dining", b, 184000, -2, "equal", [1, 1, 1, 1, 1]],
    ["Fresh groceries", "Groceries", a, 148000, -1, "equal", [1, 1, 1, 1, 1]],
    ["Drinking water cans", "Utilities", d, 35000, 0, "equal", [1, 1, 1, 1, 1]],
  ])
    expense(flat, { id: payer }, "POST", {
      title,
      category,
      payer,
      total,
      mode,
      weights,
      ids,
      date: date(days),
    });
  flat.expenses[2].disputed = true;
  flat.expenses[2].comments = ["Meera · Could you check the delivery fee?"];
  flat.expenses[4].next = date(25);
  flat.expenses[7].next = date(12);
  flat.shopping = [
    { title: "Filter coffee" },
    { title: "Dish soap" },
    { title: "Basmati rice" },
    { title: "Toor dal (1 kg)" },
  ];
  flat.chores = [
    ["Water the plants", a, 0, 1],
    ["Take out recycling", a, 1, 7],
    ["Clean the kitchen", c, -1, 7],
    ["Vacuum the lounge", b, 2, 7],
    ["Mop common hallway", e, 0, 7],
    ["Check gas regulator", d, 5, 14],
    ["Refill water cans", d, 0, 0],
  ].map(([title, uid, offset, days], i) => ({
    title,
    uid,
    due: date(offset),
    days,
    done: i === 6,
  }));
  flat.payments = [
    { payer: c, receiver: a, total: 150000, status: "pending", at: new Date().toISOString() },
    { payer: b, receiver: a, total: 600000, status: "confirmed", at: new Date(Date.now() - 86400000 * 4).toISOString() },
    { payer: e, receiver: a, total: 400000, status: "confirmed", at: new Date(Date.now() - 86400000 * 10).toISOString() },
    { payer: d, receiver: a, total: 50000, status: "rejected", at: new Date(Date.now() - 86400000 * 6).toISOString() },
  ];
  flat.activity = [
    "Rohan added Drinking water cans",
    "Ananya added Fresh groceries",
    "Meera recorded payment",
    "Rohan completed Refill water cans",
    "Meera questioned Friday dinner",
    "Kabir added Friday dinner",
    "Isha confirmed payment",
    "Kabir confirmed payment",
    "Isha added LPG cylinder refill",
    "Ananya scheduled monthly Monthly rent",
  ];
  return flat;
}

// Called inside local disposable --demo database.
export async function seed(key) {
  const people = [];
  for (const name of DEMO_NAMES) {
    const email = demoEmail(name);
    const password = randomUUID();
    const token = await authenticate({ name, email, password }, true, key);
    const user = await current(token, key);
    user.demo = true;
    await user.save();
    people.push({
      uid: user.id,
      name,
      role: people.length ? "member" : "admin",
      upiId: name.toLowerCase() + "@demo.upi",
      email,
      password,
    });
  }
  const flat = populateDemoFlat(people);
  await flat.save();
  await Flat.create({ name: "New flat", demo: true, members: [people[0]] });
  return { people, flatId: flat.id };
}

/**
 * Idempotently ensure the isolated fictional demo household exists when
 * ENABLE_DEMO=true in production. Concurrent reviewers share each demo user's
 * stable session UUID so signing in as Ananya never kicks another visitor.
 */
export async function ensureLiveDemo() {
  const existingFlat = await Flat.findOne({ demo: true, name: "Gulmohar House" });
  const users = [];
  for (const name of DEMO_NAMES) {
    const email = demoEmail(name);
    let user = await User.findOne({ email, demo: true });
    if (!user) {
      user = await User.create({
        name,
        email,
        hash: randomUUID() + ":" + randomUUID(),
        session: randomUUID(),
        demo: true,
      });
    } else if (!user.session) {
      user.session = randomUUID();
      await user.save();
    }
    users.push(user);
  }
  const people = users.map((u, i) => ({
    uid: u.id,
    name: u.name,
    role: i === 0 ? "admin" : "member",
    upiId: u.name.toLowerCase() + "@demo.upi",
  }));
  let flat = existingFlat;
  if (!flat) {
    flat = populateDemoFlat(people);
    await flat.save();
  }
  const empty = await Flat.findOne({ demo: true, name: "New flat" });
  if (!empty) {
    await Flat.create({ name: "New flat", demo: true, members: [people[0]] });
  }
  return { users, flatId: flat.id };
}

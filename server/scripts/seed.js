import { randomUUID } from "node:crypto";
import { authenticate, current } from "../src/modules/auth/service.js";
import { Flat } from "../src/modules/households/model.js";
import { expense } from "../src/modules/expenses/service.js";

// Called only inside the loopback, disposable demo database.
export async function seed(app) {
  const people = [];
  for (const name of ["Ananya", "Kabir", "Meera", "Rohan"]) {
    const email = name.toLowerCase() + "@example.invalid";
    const password = randomUUID();
    const token = await authenticate(
      { name, email, password },
      true,
      app.locals.key,
    );
    const user = await current(token, app.locals.key);
    people.push({
      uid: user.id,
      name,
      role: people.length ? "member" : "admin",
      email,
      password,
    });
  }
  const date = (offset = 0) =>
    new Date(Date.now() + offset * 86400000).toLocaleDateString("sv-SE", {
      timeZone: "Asia/Kolkata",
    });
  const ids = people.map((p) => p.uid);
  const [a, b, c, d] = ids;
  const flat = new Flat({ name: "Gulmohar House", members: people });
  for (const [title, category, payer, total, days] of [
    ["November supplies", "Home", b, 240000, -38],
    ["Monthly rent", "Rent", a, 2400000, -18],
    ["Electricity", "Utilities", b, 210000, -7],
    ["Wi-Fi recharge", "Internet", d, 99900, -5],
    ["Kitchen supplies", "Home", c, 78000, -3],
    ["Friday dinner", "Dining", b, 164000, -2],
    ["Fresh groceries", "Groceries", a, 128000, -1],
  ])
    expense(flat, { id: payer }, "POST", {
      title,
      category,
      payer,
      total,
      mode: "equal",
      weights: [1, 1, 1, 1],
      ids,
      date: date(days),
    });
  flat.expenses[1].disputed = true;
  flat.expenses[1].comments = ["Meera · Could you check the delivery fee?"];
  flat.expenses[3].next = date(25);
  flat.shopping = [
    { title: "Filter coffee" },
    { title: "Dish soap" },
    { title: "Basmati rice" },
  ];
  flat.chores = [
    ["Water the plants", a, 0, 1],
    ["Take out recycling", a, 1, 7],
    ["Clean the kitchen", c, -1, 7],
    ["Vacuum the lounge", b, 2, 7],
    ["Refill water cans", d, 0, 0],
  ].map(([title, uid, offset, days], i) => ({
    title,
    uid,
    due: date(offset),
    days,
    done: i === 4,
  }));
  flat.payments = [
    { payer: c, receiver: a, total: 150000, status: "pending" },
    { payer: b, receiver: a, total: 300000, status: "confirmed" },
    { payer: d, receiver: a, total: 50000, status: "rejected" },
  ];
  flat.activity = [
    "Ananya added Fresh groceries",
    "Meera recorded payment",
    "Rohan completed Refill water cans",
    "Meera questioned Friday dinner",
    "Kabir added Friday dinner",
    "Kabir confirmed payment",
  ];
  await flat.save();
  await Flat.create({ name: "New flat", members: [people[0]] });
  app.locals.demo = async (req, res) => {
    if (req.method === "GET")
      return res.json({ people: people.map((p) => p.name) });
    if (req.method !== "POST") return res.sendStatus(405);
    const person = people.find((p) => p.name === req.body?.name);
    if (!person) return res.status(400).json({ error: "Unknown demo member" });
    const token = await authenticate(
      { email: person.email, password: person.password },
      false,
      app.locals.key,
    );
    res
      .cookie("session", token, { httpOnly: true, sameSite: "strict" })
      .json({ id: flat.id });
  };
}

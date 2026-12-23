import { randomUUID } from "node:crypto";
import { User } from "../src/modules/auth/model.js";
import { DEMO_EMAIL_SUFFIX } from "../src/modules/auth/service.js";
import { Flat } from "../src/modules/households/model.js";
import { expense } from "../src/modules/expenses/service.js";

export const DEMO_NAMES = ["Ananya", "Kabir", "Meera", "Rohan", "Isha"];
const demoEmail = (name) => name.toLowerCase() + DEMO_EMAIL_SUFFIX;

function populateDemoFlat(people) {
  const date = (offset = 0) =>
    new Date(Date.now() + offset * 86400000).toLocaleDateString("sv-SE", {
      timeZone: "Asia/Kolkata",
    });
  const ids = people.map((p) => p.uid);
  const [a, b, c, d, e] = ids;
  const flat = new Flat({
    name: "Gulmohar House",
    demo: true,
    members: people,
  });
  for (const [title, category, payer, total, days, mode, weights] of [
    ["October rent", "Rent", a, 4000000, -90, "equal", [1, 1, 1, 1, 1]],
    [
      "October groceries",
      "Groceries",
      c,
      325000,
      -82,
      "equal",
      [1, 1, 1, 1, 1],
    ],
    ["November rent", "Rent", a, 4000000, -60, "equal", [1, 1, 1, 1, 1]],
    [
      "November electricity",
      "Utilities",
      b,
      248000,
      -49,
      "equal",
      [1, 1, 1, 1, 1],
    ],
    ["November supplies", "Home", b, 240000, -38, "equal", [1, 1, 1, 1, 1]],
    [
      "OTT & music bundle",
      "Subscriptions",
      e,
      79900,
      -28,
      "equal",
      [1, 1, 1, 1, 1],
    ],
    ["Monthly rent", "Rent", a, 4000000, -18, "shares", [2, 2, 1, 1, 1]],
    [
      "LPG cylinder refill",
      "Utilities",
      e,
      92000,
      -12,
      "equal",
      [1, 1, 1, 1, 1],
    ],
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
    {
      payer: c,
      receiver: a,
      total: 150000,
      status: "pending",
      at: new Date().toISOString(),
    },
    {
      payer: b,
      receiver: a,
      total: 600000,
      status: "confirmed",
      at: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
    {
      payer: e,
      receiver: a,
      total: 400000,
      status: "confirmed",
      at: new Date(Date.now() - 86400000 * 10).toISOString(),
    },
    {
      payer: d,
      receiver: a,
      total: 50000,
      status: "rejected",
      at: new Date(Date.now() - 86400000 * 6).toISOString(),
    },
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

/** Create fictional records only for a demo-enabled server. */
export async function ensureLiveDemo() {
  const lookup = { demo: true, email: { $in: DEMO_NAMES.map(demoEmail) } };
  const [foundUsers, foundFlats] = await Promise.all([
    User.find(lookup),
    Flat.find(
      { demo: true, name: { $in: ["Gulmohar House", "New flat"] } },
      "_id name",
    ),
  ]);
  let byEmail = new Map(foundUsers.map((user) => [user.email, user]));
  const missing = DEMO_NAMES.filter((name) => !byEmail.has(demoEmail(name)));
  if (missing.length) {
    await User.bulkWrite(
      missing.map((name) => ({
        updateOne: {
          filter: { email: demoEmail(name), demo: true },
          update: {
            $setOnInsert: {
              name,
              hash: randomUUID() + ":" + randomUUID(),
              upiId: name.toLowerCase() + "@demo.upi",
            },
          },
          upsert: true,
        },
      })),
    );
    byEmail = new Map(
      (await User.find(lookup)).map((user) => [user.email, user]),
    );
  }
  const users = DEMO_NAMES.map((name) => byEmail.get(demoEmail(name)));
  const people = users.map((u, i) => ({
    uid: u.id,
    name: u.name,
    role: i === 0 ? "admin" : "member",
    upiId: u.name.toLowerCase() + "@demo.upi",
  }));
  let flat = foundFlats.find((item) => item.name === "Gulmohar House");
  if (!flat) {
    flat = populateDemoFlat(people);
    await flat.save();
  }
  if (!foundFlats.some((item) => item.name === "New flat")) {
    await Flat.create({ name: "New flat", demo: true, members: [people[0]] });
  }
  return { users, flatId: flat.id };
}

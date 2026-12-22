import { it, expect } from "vitest";
import { fork } from "node:child_process";
import { once } from "node:events";
import request from "supertest";
it("enforces CSRF, login, household isolation, roles and settlement integrity", async () => {
  const origin = "http://localhost:3151";
  const server = fork("server/src/server.js", ["--local", "--temporary"], {
    env: { ...process.env, PORT: "3151", NODE_ENV: "test" },
    execArgv: [],
  });
  try {
    await once(server, "message", { signal: AbortSignal.timeout(90000) });
    const app = origin;
    const agent = () =>
      request.agent(app).set("Origin", origin).set("X-SplitStay", "1");
    const a = agent(),
      b = agent();
    await request(app).post("/api/auth/login").expect(403);
    await b
      .post("/api/auth/login")
      .set("Origin", "https://example.org")
      .expect(403);
    await b
      .post("/api/auth/register")
      .send({ name: "x".repeat(17000) })
      .expect(413);
    await b.post("/api/auth/login").type("json").send("{").expect(400);
    await b.get("/api/auth/login").expect(405);
    const credentials = {
      name: "Ana",
      email: "a@example.org",
      password: "long password",
    };
    await a.post("/api/auth/register").send(credentials).expect(200);
    await b
      .post("/api/auth/register")
      .send({ ...credentials, email: "b@example.org" })
      .expect(200);
    const base = "/api/households";
    const path =
      base +
      "/" +
      (await a.post(base).send({ name: "Lake" }).expect(200)).body.id;
    await b.get(path).expect(404);
    await b.get(path + "/expenses.csv").expect(404);
    await b.get("/api/demo/flatmates").expect(404);
    await b
      .post(base + "/join")
      .send({ code: { $ne: null } })
      .expect(400);
    const { code } = (await a.post(path + "/invites").expect(200)).body;
    expect((await a.get(path)).body.hasInvite).toBe(true);
    await b
      .post(base + "/join")
      .send({ code })
      .expect(200);
    await b.post(path + "/invites").expect(403);
    await b.delete(path + "/invites").expect(403);
    await a.delete(path + "/invites").expect(200);
    expect((await a.get(path)).body.hasInvite).toBe(false);
    expect((await b.get(path)).body.members).toHaveLength(2);
    const [payer, debtor] = (await a.get(path)).body.members.map((m) => m.uid);
    // Missing member returns 404, self-removal returns 400
    await a.delete(path + "/members/000000000000000000000000").expect(404);
    await a.delete(path + "/members/" + payer).expect(400);

    const bill = {
      title: "Tea",
      total: 101,
      date: "2026-12-22",
      category: "Food",
      mode: "exact",
      payer,
      ids: [payer, debtor],
      weights: [51, 50],
    };
    await a.post(path + "/expenses").send(bill).expect(200);
    const state = (await a.get(path)).body;
    expect(state.balances[debtor]).toBe(-50);
    const url = path + "/expenses/" + state.expenses[0]._id;
    await b.delete(url).expect(403);
    await b.patch(url).send(bill).expect(403);
    await a.delete(path + "/members/" + debtor).expect(400);
    await b
      .post(path + "/settlements")
      .send({ receiver: payer, total: 50 })
      .expect(200);
    const pending = (await a.get(path)).body;
    expect(pending.balances[debtor]).toBe(-50);
    const payment = path + "/settlements/" + pending.payments[0]._id;
    await b.patch(payment).send({ status: "confirmed" }).expect(403);
    // Receiver cannot cancel as payer
    await a.delete(payment).expect(403);
    await a.patch(payment).send({ status: "rejected" }).expect(200);
    await a.patch(payment).send({ status: "confirmed" }).expect(403);

    // Payer cancels pending payment
    await b
      .post(path + "/settlements")
      .send({ receiver: payer, total: 50 })
      .expect(200);
    const pending2 = (await a.get(path)).body;
    await b.delete(path + "/settlements/" + pending2.payments[0]._id).expect(200);

    // Regression: stale pending payment cannot be confirmed after bill deleted
    await b
      .post(path + "/settlements")
      .send({ receiver: payer, total: 50 })
      .expect(200);
    const staleId = (await a.get(path)).body.payments[0]._id;
    await a.delete(url).expect(200);
    await a
      .patch(path + "/settlements/" + staleId)
      .send({ status: "confirmed" })
      .expect(409);
    await a
      .patch(path + "/settlements/" + staleId)
      .send({ status: "rejected" })
      .expect(200);

    // Re-create expense for discussion, recurrence, shopping, chores tests
    await a.post(path + "/expenses").send(bill).expect(200);
    const freshUrl = path + "/expenses/" + (await a.get(path)).body.expenses[0]._id;
    await b
      .patch(freshUrl + "/discussion")
      .send({ message: "Check tea", resolve: false })
      .expect(200);
    await a
      .patch(freshUrl + "/discussion")
      .send({ message: "Agreed", resolve: true })
      .expect(200);
    await a
      .patch(freshUrl)
      .send({ ...bill, date: "2020-01-31" })
      .expect(200);
    const monthly = freshUrl + "/recurrence";
    await a.patch(monthly).send({ action: "start" }).expect(200);
    const action = { action: "generate", due: "2020-02-29" };
    await a.patch(monthly).send(action).expect(200);
    await a.patch(monthly).send(action).expect(409);
    const generated = (await a.get(path)).body.expenses;
    expect(generated).toHaveLength(2);
    await a.delete(path + "/expenses/" + generated[0]._id).expect(200);

    // Shopping add + delete + add + purchase
    await a.post(path + "/shopping-items").send({ title: "Temp" }).expect(200);
    const tempId = (await a.get(path)).body.shopping[0]._id;
    await a.delete(path + "/shopping-items/" + tempId).expect(200);
    await a.post(path + "/shopping-items").send({ title: "Soap" }).expect(200);
    const shopping =
      path +
      "/shopping-items/" +
      (await a.get(path)).body.shopping[0]._id +
      "/purchase";
    await b.patch(shopping).send({ total: 300 }).expect(200);
    await b.patch(shopping).send({ total: 300 }).expect(409);

    // Chore fortnightly + delete
    await a
      .post(path + "/chores")
      .send({ title: "Deep clean", uid: debtor, due: "2026-12-22", days: 14 })
      .expect(200);
    const choreId = (await a.get(path)).body.chores[0]._id;
    await a.delete(path + "/chores/" + choreId).expect(200);

    await a
      .delete(path + "/expenses/" + (await a.get(path)).body.expenses[0]._id)
      .expect(200);
    await a.delete(freshUrl).expect(200);
    await a.delete(path + "/members/" + debtor).expect(200);
    await b.get(path).expect(404);
    await b.post("/api/auth/logout").expect(200);
    const login = { email: "b@example.org", password: credentials.password };
    await b
      .post("/api/auth/login")
      .send({ ...login, password: "wrong password" })
      .expect(401);
    const logged = await b.post("/api/auth/login").send(login).expect(200);
    expect(logged.headers["set-cookie"][0]).toMatch(/HttpOnly/i);
    expect(logged.headers["set-cookie"][0]).toMatch(/SameSite=strict/i);
    const session = await b.get("/api/auth/session").expect(200);
    expect(session.body.id).toBe(debtor);
    expect(session.headers["cache-control"]).toContain("no-store");
    await b.post("/api/auth/logout").expect(200);
    await b.get(path).expect(401);
  } finally {
    if (server.connected) server.send("stop");
  }
}, 120000);

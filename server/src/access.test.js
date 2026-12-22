import { it, expect } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "./app.js";
it("enforces CSRF, login, household isolation and roles", async () => {
  const db = await MongoMemoryServer.create();
  try {
    await mongoose.connect(db.getUri());
    const origin = "http://localhost:3000";
    const app = createApp(origin, "a".repeat(40));
    const agent = () =>
      request.agent(app).set("Origin", origin).set("X-SplitStay", "1");
    const a = agent(),
      b = agent();
    await request(app).post("/api/auth/login").expect(403);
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
    await b
      .post(base + "/join")
      .send({ code: { $ne: null } })
      .expect(400);
    const { code } = (await a.post(path + "/invites").expect(200)).body;
    await b
      .post(base + "/join")
      .send({ code })
      .expect(200);
    await b.post(path + "/invites").expect(403);
    expect((await b.get(path)).body.members).toHaveLength(2);
    const [payer, debtor] = (await a.get(path)).body.members.map((m) => m.uid);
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
    await a
      .post(path + "/expenses")
      .send(bill)
      .expect(200);
    const state = (await a.get(path)).body;
    expect(state.balances[debtor]).toBe(-50);
    const url = path + "/expenses/" + state.expenses[0]._id;
    await b.delete(url).expect(403);
    await b.patch(url).send(bill).expect(403);
    await a.delete(path + "/members/" + debtor).expect(400);
    await b
      .post(path + "/payments")
      .send({ receiver: payer, total: 50 })
      .expect(200);
    const pending = (await a.get(path)).body;
    expect(pending.balances[debtor]).toBe(-50);
    const payment = path + "/payments/" + pending.payments[0]._id;
    await b.patch(payment).send({ status: "confirmed" }).expect(403);
    await a.patch(payment).send({ status: "rejected" }).expect(200);
    await a.patch(payment).send({ status: "confirmed" }).expect(403);
    const id = state.expenses[0]._id;
    await b
      .patch(path + "/discussion/" + id)
      .send({ message: "Check tea", resolve: false })
      .expect(200);
    await a
      .patch(path + "/discussion/" + id)
      .send({ message: "Agreed", resolve: true })
      .expect(200);
    await a
      .patch(url)
      .send({ ...bill, date: "2020-01-31" })
      .expect(200);
    const monthly = path + "/monthly/" + id;
    await a.patch(monthly).send({ action: "start" }).expect(200);
    const action = { action: "generate", due: "2020-02-29" };
    await a.patch(monthly).send(action).expect(200);
    await a.patch(monthly).send(action).expect(409);
    const generated = (await a.get(path)).body.expenses;
    expect(generated).toHaveLength(2);
    await a.delete(path + "/expenses/" + generated[0]._id).expect(200);
    await a
      .post(path + "/shopping")
      .send({ title: "Soap" })
      .expect(200);
    const shopping =
      path + "/shopping/" + (await a.get(path)).body.shopping[0]._id;
    await b.patch(shopping).send({ total: 300 }).expect(200);
    await b.patch(shopping).send({ total: 300 }).expect(409);
    await a
      .delete(path + "/expenses/" + (await a.get(path)).body.expenses[0]._id)
      .expect(200);
    await a.delete(url).expect(200);
    await a.delete(path + "/members/" + debtor).expect(200);
    await b.get(path).expect(404);
    await b.post("/api/auth/logout").expect(200);
    await b.get(path).expect(401);
  } finally {
    await mongoose.disconnect();
    await db.stop();
  }
}, 120000);

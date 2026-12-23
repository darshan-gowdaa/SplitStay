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
    await b.get(path + "/expenses?q=milk").expect(404);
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
    // Profile, UPI sync, QR upload/isolation & received-proofs check
    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
      0x49, 0x48, 0x44, 0x52,
    ]);
    const c = agent();
    await c
      .post("/api/auth/register")
      .send({ ...credentials, email: "c@example.org" })
      .expect(200);
    const prof0 = (await a.get("/api/auth/profile").expect(200)).body;
    expect(prof0).toMatchObject({
      id: payer,
      name: "Ana",
      email: "a@example.org",
      upiId: "",
      hasQr: false,
    });
    expect(prof0).not.toHaveProperty("hash");
    expect(prof0).not.toHaveProperty("session");
    await a.patch("/api/auth/profile").send({ upiId: "bad-upi" }).expect(400);
    await a.patch("/api/auth/profile").send({ upiId: "ana@okaxis" }).expect(200);
    expect(
      (await b.get(path).expect(200)).body.members.find((m) => m.uid === payer)
        .upiId,
    ).toBe("ana@okaxis");
    expect((await a.get("/api/auth/session").expect(200)).body).toMatchObject({
      upiId: "ana@okaxis",
      hasQr: false,
    });
    await a
      .post("/api/auth/profile/qr")
      .send({
        proof: {
          mimeType: "image/png",
          base64: Buffer.from("<svg onload=alert(1)></svg>").toString("base64"),
        },
      })
      .expect(400);
    await a
      .post("/api/auth/profile/qr")
      .send({
        proof: { mimeType: "image/png", base64: validPng.toString("base64") },
      })
      .expect(200);
    expect((await a.get("/api/auth/profile").expect(200)).body.hasQr).toBe(true);
    const qrRes = await b.get("/api/auth/profile/qr?uid=" + payer).expect(200);
    expect(qrRes.headers["content-type"]).toBe("image/png");
    expect(qrRes.headers["x-content-type-options"]).toBe("nosniff");
    expect(qrRes.headers["cache-control"]).toContain("no-store");
    await c.get("/api/auth/profile/qr?uid=" + payer).expect(404);
    await a.get("/api/auth/profile/qr?uid=not-an-id").expect(400);
    await a.delete("/api/auth/profile/qr").expect(200);
    expect((await a.get("/api/auth/profile").expect(200)).body.hasQr).toBe(false);
    await a.get("/api/auth/profile/qr").expect(404);

    await a.post(path + "/expenses").send(bill).expect(200);
    const state = (await a.get(path)).body;
    const browse = (await a.get(path + "/expenses?filter=mine").expect(200)).body;
    expect(browse.total).toBe(bill.total);
    expect(browse.rows[0]._id).toBe(state.expenses[0]._id);
    await a.get(path + "/expenses?sort=bogus").expect(400);
    expect(state.balances[debtor]).toBe(-50);
    const url = path + "/expenses/" + state.expenses[0]._id;
    await b.delete(url).expect(403);
    await b.patch(url).send(bill).expect(403);
    await a.delete(path + "/members/" + debtor).expect(400);
    await b
      .post(path + "/settlements")
      .send({
        receiver: payer,
        total: 50,
        utr: "435612345679",
        proof: { mimeType: "image/png", base64: validPng.toString("base64") },
      })
      .expect(200);
    const pending = (await a.get(path)).body;
    expect(pending.balances[debtor]).toBe(-50);
    const received = (await a.get("/api/auth/received-proofs").expect(200)).body
      .items;
    expect(received).toHaveLength(1);
    expect(received[0]).toMatchObject({
      paymentId: pending.payments[0]._id,
      householdName: "Lake",
      payerName: "Ana",
      total: 50,
      status: "pending",
      utr: "435612345679",
    });
    expect((await b.get("/api/auth/received-proofs").expect(200)).body.items).toEqual([]);
    const payment = path + "/settlements/" + pending.payments[0]._id;
    const proofRes = await a.get(payment + "/proof").expect(200);
    expect(proofRes.headers["content-type"]).toBe("image/png");
    expect(proofRes.headers["x-content-type-options"]).toBe("nosniff");
    expect(proofRes.headers["cache-control"]).toContain("no-store");
    await b.get(payment + "/proof").expect(200);
    await c.get(payment + "/proof").expect(404);
    const receiptInvite = (await a.post(path + "/invites").expect(200)).body;
    await c.post(base + "/join").send({ code: receiptInvite.code }).expect(200);
    const memberView = (await c.get(path).expect(200)).body;
    expect(memberView.payments).toEqual([
      expect.objectContaining({ _id: pending.payments[0]._id, total: 50, status: "pending" }),
    ]);
    expect(memberView.payments[0]).not.toHaveProperty("utr");
    expect(memberView.payments[0]).not.toHaveProperty("hasProof");
    expect(memberView.reviewPayment).toBeNull();
    await c.get(payment + "/proof").expect(404);
    const summaryPage = `?page=1&review=${pending.payments[0]._id}`;
    const receiverView = (await a.get(path + summaryPage).expect(200)).body;
    expect(receiverView.payments).toEqual([]);
    expect(receiverView.reviewPayment).toMatchObject({
      _id: pending.payments[0]._id,
      utr: "435612345679",
      hasProof: true,
    });
    const payerView = (await b.get(`${path}?review=${pending.payments[0]._id}`).expect(200)).body;
    expect(payerView.reviewPayment).toBeNull();
    expect(payerView.payments[0]).toMatchObject({ utr: "435612345679", hasProof: true });
    const thirdMember = (await c.get("/api/auth/session").expect(200)).body.id;
    await a.delete(path + "/members/" + thirdMember).expect(200);
    await a.get(path + "/settlements/not-an-id/proof").expect(400);
    await a
      .get(path + "/settlements/000000000000000000000000/proof")
      .expect(404);
    await b.patch(payment).send({ status: "confirmed" }).expect(403);
    // Receiver cannot cancel as payer
    await a.delete(payment).expect(403);
    await a.patch(payment).send({ status: "rejected" }).expect(200);
    await a.patch(payment).send({ status: "confirmed" }).expect(403);
    // Non-pending payment cannot accept proof uploads
    await b
      .post(payment + "/proof")
      .send({
        proof: { mimeType: "image/png", base64: validPng.toString("base64") },
      })
      .expect(403);

    // Payer uploads proof on pending payment, then cancels it
    await b
      .post(path + "/settlements")
      .send({ receiver: payer, total: 50 })
      .expect(200);
    const pending2 = (await a.get(path)).body;
    const payment2 = path + "/settlements/" + pending2.payments[0]._id;
    await a.get(payment2 + "/proof").expect(404);
    await a
      .post(payment2 + "/proof")
      .send({
        proof: { mimeType: "image/png", base64: validPng.toString("base64") },
      })
      .expect(403);
    await c
      .post(payment2 + "/proof")
      .send({
        proof: { mimeType: "image/png", base64: validPng.toString("base64") },
      })
      .expect(404);
    await b
      .post(path + "/settlements/not-an-id/proof")
      .send({
        proof: { mimeType: "image/png", base64: validPng.toString("base64") },
      })
      .expect(400);
    await b
      .post(path + "/settlements/000000000000000000000000/proof")
      .send({
        proof: { mimeType: "image/png", base64: validPng.toString("base64") },
      })
      .expect(404);
    await b
      .post(payment2 + "/proof")
      .send({
        proof: { mimeType: "image/png", base64: validPng.toString("base64") },
      })
      .expect(200);
    expect(
      (await a.get(path)).body.payments.find(
        (p) => p._id === pending2.payments[0]._id,
      ).hasProof,
    ).toBe(true);
    const proofRes2 = await a.get(payment2 + "/proof").expect(200);
    expect(proofRes2.headers["content-type"]).toBe("image/png");
    expect(proofRes2.headers["x-content-type-options"]).toBe("nosniff");
    expect(proofRes2.headers["cache-control"]).toContain("no-store");
    await b.delete(payment2).expect(200);
    // Missing subdocs return 404 before ownership 403
    await a.delete(path + "/expenses/000000000000000000000000").expect(404);
    await a.delete(path + "/settlements/000000000000000000000000").expect(404);
    await a.delete(path + "/chores/000000000000000000000000").expect(404);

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

    await a.post(path + "/notes").send({ text: "Bins out Friday" }).expect(200);
    const [note] = (await a.get(path).expect(200)).body.notes;
    const notePath = path + "/notes/" + note._id;
    await b.patch(notePath).send({ pinned: true }).expect(200);
    expect((await a.get(path).expect(200)).body.notes[0].pinned).toBe(true);
    await b.delete(notePath).expect(403);
    await a.patch(notePath).send({ pinned: false }).expect(200);
    expect((await a.get(path).expect(200)).body.notes[0].pinned).toBe(false);
    await a.delete(notePath).expect(200);
    expect((await a.get(path).expect(200)).body.notes).toEqual([]);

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

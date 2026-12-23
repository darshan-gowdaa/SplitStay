import { fork } from "node:child_process";
import { once } from "node:events";
import request from "supertest";
import { expect, it } from "vitest";

it("allows two reviewers to use the same fictional flatmate and sign out independently", async () => {
  const origin = "http://localhost:3152";
  const server = fork("server/src/server.js", ["--local", "--demo"], {
    env: { ...process.env, PORT: "3152", NODE_ENV: "test" },
    execArgv: [],
  });
  try {
    await once(server, "message", { signal: AbortSignal.timeout(90000) });
    const visitor = () =>
      request.agent(origin).set("Origin", origin).set("X-SplitStay", "1");
    const reservedSignup = await visitor()
      .post("/api/auth/register")
      .send({
        name: "Reviewer",
        email: "reviewer@DEMO.SPLITSTAY.INVALID",
        password: "review password",
      })
      .expect(400);
    expect(reservedSignup.body).toEqual({ error: "Use a non-demo email address" });
    expect(reservedSignup.headers["set-cookie"]).toBeUndefined();
    const first = visitor(),
      second = visitor();
    const pick = (agent) =>
      agent.post("/api/demo/flatmates").send({ name: "Ananya" }).expect(200);
    const a = await pick(first);
    const b = await pick(second);
    expect(a.body.id).toEqual(b.body.id);
    const cookie = a.headers["set-cookie"][0].split(";")[0];
    await first.get("/api/households/" + a.body.id).expect(200);
    const real = visitor();
    await real
      .post("/api/auth/register")
      .send({
        name: "Reviewer",
        email: "review@example.org",
        password: "review password",
      })
      .expect(200);
    const realFlat = await real
      .post("/api/households")
      .send({ name: "Private" })
      .expect(200);
    for (const [owner, id, outsider] of [
      [first, a.body.id, real],
      [real, realFlat.body.id, first],
    ]) {
      const invite = await owner
        .post("/api/households/" + id + "/invites")
        .expect(200);
      await outsider
        .post("/api/households/join")
        .send({ code: invite.body.code })
        .expect(400);
    }
    await first.post("/api/auth/logout").expect(200);
    await request(origin)
      .get("/api/households/" + a.body.id)
      .set("Cookie", cookie)
      .expect(401);
    await second.get("/api/households/" + b.body.id).expect(200);
  } finally {
    if (server.connected) server.send("stop");
  }
}, 120000);

const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../app");

let mongo;
let token;
let otherToken;
let id;

const signup = (email) =>
  request(app).post("/api/auth/signup").send({ name: "Test User", email, password: "password123" });

const auth = (t) => ({ Authorization: `Bearer ${t}` });

// A temporary database, so real data is never touched
beforeAll(async () => {
  process.env.JWT_SECRET = "test-secret";
  mongo = await MongoMemoryServer.create();
    // Needed so the MongoDB library can connect while running inside Jest
  await mongoose.connect(mongo.getUri(), { runtimeAdapters: { os: require("os") } });
}, 300000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

test("signup creates users", async () => {
  const first = await signup("one@example.com");
  const second = await signup("two@example.com");
  expect(first.status).toBe(201);
  expect(second.status).toBe(201);
  token = first.body.token;
  otherToken = second.body.token;
});

test("duplicate email is rejected", async () => {
  expect((await signup("one@example.com")).status).toBe(409);
});

test("wrong password is rejected", async () => {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email: "one@example.com", password: "wrongpassword" });
  expect(res.status).toBe(401);
});

test("request without a token is rejected", async () => {
  expect((await request(app).get("/api/applications")).status).toBe(401);
});

test("user can create and list an application", async () => {
  const created = await request(app)
    .post("/api/applications")
    .set(auth(token))
    .send({ company: "Infosys", role: "Intern" });
  expect(created.status).toBe(201);
  id = created.body.application._id;

  const list = await request(app).get("/api/applications").set(auth(token));
  expect(list.body.total).toBe(1);
});

test("missing company is rejected", async () => {
  const res = await request(app).post("/api/applications").set(auth(token)).send({ role: "Intern" });
  expect(res.status).toBe(400);
});

test("another user cannot view, edit or delete it", async () => {
  const url = `/api/applications/${id}`;
  expect((await request(app).get(url).set(auth(otherToken))).status).toBe(404);
  expect((await request(app).put(url).set(auth(otherToken)).send({ company: "X", role: "Y" })).status).toBe(404);
  expect((await request(app).delete(url).set(auth(otherToken))).status).toBe(404);
});

test("owner can update and delete it", async () => {
  const url = `/api/applications/${id}`;
  const updated = await request(app)
    .put(url)
    .set(auth(token))
    .send({ company: "Infosys", role: "Intern", status: "Interview" });
  expect(updated.body.application.status).toBe("Interview");
  expect((await request(app).delete(url).set(auth(token))).status).toBe(200);
});

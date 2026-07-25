const request = require("supertest");
const app = require("../src/app");
const taskService = require("../src/services/taskService");

// Resetting the in-memory store before each test
// so every test starts with fresh data.
beforeEach(() => {
  taskService._reset();
});

describe("Task API", () => {

  test("GET /tasks should return empty array", async () => {
    const res = await request(app).get("/tasks");

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  test("POST /tasks should create a task", async () => {
    const res = await request(app)
      .post("/tasks")
      .send({
        title: "Testing API",
        priority: "high"
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe("Testing API");
    expect(res.body.priority).toBe("high");
  });

  test("POST /tasks should fail without title", async () => {
    const res = await request(app)
      .post("/tasks")
      .send({});

    expect(res.statusCode).toBe(400);
  });

  test("PATCH /tasks/:id/assign should assign a task", async () => {

    const created = await request(app)
      .post("/tasks")
      .send({
        title: "Assignment"
      });

    const id = created.body.id;

    const assigned = await request(app)
      .patch(`/tasks/${id}/assign`)
      .send({
        assignee: "Swarnim"
      });

    expect(assigned.statusCode).toBe(200);
    expect(assigned.body.assignee).toBe("Swarnim");
  });

  test("PATCH assign should return 404 for invalid id", async () => {

    const res = await request(app)
      .patch("/tasks/abc/assign")
      .send({
        assignee: "John"
      });

    expect(res.statusCode).toBe(404);
  });

  test("PATCH assign should reject empty assignee", async () => {

    const created = await request(app)
      .post("/tasks")
      .send({
        title: "Assignment"
      });

    const id = created.body.id;

    const res = await request(app)
      .patch(`/tasks/${id}/assign`)
      .send({
        assignee: ""
      });

    expect(res.statusCode).toBe(400);
  });

  test("PATCH complete should mark task completed", async () => {

    const created = await request(app)
      .post("/tasks")
      .send({
        title: "Finish Assignment"
      });

    const id = created.body.id;

    const res = await request(app)
      .patch(`/tasks/${id}/complete`);

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("done");
  });

  test("DELETE should remove task", async () => {

    const created = await request(app)
      .post("/tasks")
      .send({
        title: "Delete"
      });

    const id = created.body.id;

    const deleted = await request(app)
      .delete(`/tasks/${id}`);

    expect(deleted.statusCode).toBe(204);
  });

test("GET /tasks?status=todo should filter tasks", async () => {
  await request(app).post("/tasks").send({ title: "A", status: "todo" });
  await request(app).post("/tasks").send({ title: "B", status: "done" });

  const res = await request(app).get("/tasks?status=todo");

  expect(res.statusCode).toBe(200);
  expect(res.body.length).toBe(1);
});

test("GET /tasks?page=1&limit=1 should paginate", async () => {
  await request(app).post("/tasks").send({ title: "A" });
  await request(app).post("/tasks").send({ title: "B" });

  const res = await request(app).get("/tasks?page=1&limit=1");

  expect(res.statusCode).toBe(200);
  expect(res.body.length).toBe(1);
});

test("GET /tasks/stats should return statistics", async () => {
  await request(app).post("/tasks").send({ title: "A" });

  const res = await request(app).get("/tasks/stats");

  expect(res.statusCode).toBe(200);
  expect(res.body.todo).toBeDefined();
});

test("PUT should update task", async () => {
  const created = await request(app)
    .post("/tasks")
    .send({ title: "Old" });

  const res = await request(app)
    .put(`/tasks/${created.body.id}`)
    .send({ title: "Updated" });

  expect(res.statusCode).toBe(200);
  expect(res.body.title).toBe("Updated");
});

test("PUT should return 404 for invalid id", async () => {
  const res = await request(app)
    .put("/tasks/invalid-id")
    .send({ title: "Updated" });

  expect(res.statusCode).toBe(404);
});

test("DELETE should return 404 for invalid id", async () => {
  const res = await request(app).delete("/tasks/invalid-id");

  expect(res.statusCode).toBe(404);
});

test("PATCH complete should return 404 for invalid id", async () => {
  const res = await request(app)
    .patch("/tasks/invalid-id/complete");

  expect(res.statusCode).toBe(404);
});


});
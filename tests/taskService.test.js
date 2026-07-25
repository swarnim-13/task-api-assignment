const taskService = require("../src/services/taskService");

// Resetting the in-memory data before every test.
// This keeps every test independent.
beforeEach(() => {
  taskService._reset();
});

describe("Task Service", () => {

  test("should create a new task", () => {

    const task = taskService.create({
      title: "Learn Jest",
      priority: "high",
    });

    expect(task.title).toBe("Learn Jest");
    expect(task.priority).toBe("high");
    expect(task.status).toBe("todo");

    // Newly created task should not be assigned.
    expect(task.assignee).toBeNull();

    expect(task.id).toBeDefined();
  });

  test("should return all created tasks", () => {

    taskService.create({
      title: "Task 1",
    });

    taskService.create({
      title: "Task 2",
    });

    const tasks = taskService.getAll();

    expect(tasks.length).toBe(2);
  });

  test("should find task by id", () => {

    const created = taskService.create({
      title: "Find Me",
    });

    const task = taskService.findById(created.id);

    expect(task.title).toBe("Find Me");
  });

  test("should update a task", () => {

    const created = taskService.create({
      title: "Old Title",
    });

    const updated = taskService.update(created.id, {
      title: "New Title",
    });

    expect(updated.title).toBe("New Title");
  });

  test("should delete a task", () => {

    const created = taskService.create({
      title: "Delete Me",
    });

    const deleted = taskService.remove(created.id);

    expect(deleted).toBe(true);

    expect(taskService.getAll().length).toBe(0);
  });

  test("should mark task as completed", () => {

    const created = taskService.create({
      title: "Complete Me",
    });

    const completed = taskService.completeTask(created.id);

    expect(completed.status).toBe("done");
    expect(completed.completedAt).not.toBeNull();
  });

  test("should assign task", () => {

    const created = taskService.create({
      title: "Assign Me",
    });

    const updated = taskService.assignTask(
      created.id,
      "Swarnim"
    );

    expect(updated.assignee).toBe("Swarnim");
  });

  test("should not assign task twice", () => {

    const created = taskService.create({
      title: "Assignment",
    });

    taskService.assignTask(created.id, "Swarnim");

    const second = taskService.assignTask(
      created.id,
      "John"
    );

    expect(second.error).toBe("Task already assigned");
  });

test("should return null for invalid task id", () => {
  expect(taskService.findById("invalid-id")).toBeUndefined();
});

test("should return false when deleting invalid task", () => {
  expect(taskService.remove("invalid-id")).toBe(false);
});

test("should return null when updating invalid task", () => {
  expect(taskService.update("invalid-id", { title: "New" })).toBeNull();
});

test("should return null when completing invalid task", () => {
  expect(taskService.completeTask("invalid-id")).toBeNull();
});

test("should return null when assigning invalid task", () => {
  expect(taskService.assignTask("invalid-id", "Swarnim")).toBeNull();
});

test("should filter tasks by status", () => {
  taskService.create({ title: "Task 1", status: "todo" });
  taskService.create({ title: "Task 2", status: "done" });

  const todo = taskService.getByStatus("todo");

  expect(todo.length).toBe(1);
  expect(todo[0].status).toBe("todo");
});

test("should paginate tasks", () => {
  for (let i = 1; i <= 5; i++) {
    taskService.create({ title: `Task ${i}` });
  }

  const page2 = taskService.getPaginated(2, 2);

  expect(page2.length).toBe(2);
  expect(page2[0].title).toBe("Task 3");
});

test("should calculate task statistics", () => {
  taskService.create({ title: "Todo", status: "todo" });
  taskService.create({ title: "Done", status: "done" });

  const stats = taskService.getStats();

  expect(stats.todo).toBe(1);
  expect(stats.done).toBe(1);
});


});
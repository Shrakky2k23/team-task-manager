const router = require("express").Router();
const auth = require("../middleware/auth");
const Task = require("../models/Task");
const Project = require("../models/Project");

router.use(auth);

async function getRole(projectId, userId) {
  const p = await Project.findById(projectId);
  if (!p) return null;
  if (p.admin.equals(userId)) return { project: p, role: "Admin" };
  if (p.members.some((m) => m.equals(userId))) return { project: p, role: "Member" };
  return null;
}

router.get("/project/:projectId", async (req, res) => {
  const r = await getRole(req.params.projectId, req.user.id);
  if (!r) return res.status(403).json({ error: "Forbidden" });
  const tasks = await Task.find({ project: req.params.projectId })
    .populate("assignee", "name email")
    .populate("createdBy", "name email")
    .sort("-createdAt");
  res.json(tasks);
});

router.post("/", async (req, res) => {
  const { project, title, description, dueDate, priority, assignee, assigneeName } = req.body;
  const r = await getRole(project, req.user.id);
  if (!r) return res.status(403).json({ error: "Forbidden" });
  if (r.role !== "Admin") return res.status(403).json({ error: "Admin only" });
  const task = await Task.create({
    title,
    description,
    dueDate,
    priority,
    assignee: assignee || null,
    // Store manual name only when no member is assigned
    assigneeName: assignee ? "" : (assigneeName || ""),
    project,
    createdBy: req.user.id,
  });
  res.json(task);
});

router.patch("/:id", async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ error: "Not found" });
  const r = await getRole(task.project, req.user.id);
  if (!r) return res.status(403).json({ error: "Forbidden" });

  if (r.role === "Admin") {
    Object.assign(task, req.body);
  } else {
    if (!task.assignee || !task.assignee.equals(req.user.id))
      return res.status(403).json({ error: "Not your task" });
    if (req.body.status) task.status = req.body.status;
  }
  await task.save();
  res.json(task);
});

router.delete("/:id", async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ error: "Not found" });
  const r = await getRole(task.project, req.user.id);
  if (!r || r.role !== "Admin") return res.status(403).json({ error: "Admin only" });
  await task.deleteOne();
  res.json({ ok: true });
});

module.exports = router;
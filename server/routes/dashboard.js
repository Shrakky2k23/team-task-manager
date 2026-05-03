const router = require("express").Router();
const auth = require("../middleware/auth");
const Project = require("../models/Project");
const Task = require("../models/Task");

router.get("/", auth, async (req, res) => {
  try {
    console.log("DASHBOARD HIT — user:", req.user?.id);

    if (!req.user?.id) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    // Get all projects the user belongs to
    const projects = await Project.find({
      $or: [{ admin: req.user.id }, { members: req.user.id }],
    });

    console.log("Projects found:", projects.length);

    const projectIds = projects.map((p) => p._id);

    // Get all tasks in those projects
    let tasks = [];
    if (projectIds.length > 0) {
      tasks = await Task.find({
        project: { $in: projectIds },
      }).populate("assignee", "name");
    }

    console.log("Tasks found:", tasks.length);

    // Total
    const total = tasks.length;

    // Overdue
    const now = new Date();
    const overdue = tasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== "Done"
    ).length;

    // By status
    const byStatus = {
      "To Do": 0,
      "In Progress": 0,
      "Done": 0,
    };
    tasks.forEach((t) => {
      if (t.status && byStatus[t.status] !== undefined) {
        byStatus[t.status]++;
      }
    });

    // Per user
    const perUser = {};
    tasks.forEach((t) => {
      const name = t.assignee?.name || "Unassigned";
      perUser[name] = (perUser[name] || 0) + 1;
    });

    const result = { total, overdue, byStatus, perUser };
    console.log("DASHBOARD RESULT:", result);

    res.json(result);

  } catch (err) {
    console.error("DASHBOARD ERROR name:", err.name);
    console.error("DASHBOARD ERROR message:", err.message);
    console.error("DASHBOARD ERROR stack:", err.stack);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
const router = require("express").Router();
const auth = require("../middleware/auth");
const bcrypt = require("bcryptjs");
const Project = require("../models/Project");
const User = require("../models/User");

router.use(auth);

// GET ALL PROJECTS
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [{ admin: req.user.id }, { members: req.user.id }],
    })
      .populate("admin", "name email")
      .populate("members", "name email");

    res.json(projects);
  } catch (err) {
    console.error("GET PROJECTS ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// CREATE PROJECT
router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: "Name required" });
    }

    const project = await Project.create({
      name,
      description,
      admin: req.user.id,
      members: [req.user.id],
    });

    res.json(project);
  } catch (err) {
    console.error("CREATE PROJECT ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// GET SINGLE PROJECT
router.get("/:id", async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("admin", "name email")
      .populate("members", "name email");

    if (!project) {
      return res.status(404).json({ error: "Not found" });
    }

    const isMember =
      project.admin?._id?.equals(req.user.id) ||
      project.members.some((m) => m._id.equals(req.user.id));

    if (!isMember) {
      return res.status(403).json({ error: "Forbidden" });
    }

    res.json(project);
  } catch (err) {
    console.error("GET PROJECT ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// ADD MEMBER — accepts name + email, hashes default password
router.post("/:id/members", async (req, res) => {
  try {
    const { email, name } = req.body;

    if (!email || !email.includes("@")) {
      return res.status(400).json({ error: "Valid email required" });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    if (!project.admin.equals(req.user.id)) {
      return res.status(403).json({ error: "Admin only" });
    }

    let user = await User.findOne({ email });

    if (!user) {
      const resolvedName = name?.trim() || email.split("@")[0];
      const hashedPassword = await bcrypt.hash("default123", 10);

      user = await User.create({
        name: resolvedName,
        email,
        password: hashedPassword,
      });
    } else if (name?.trim() && user.name !== name.trim()) {
      user.name = name.trim();
      await user.save();
    }

    // Add member if not already present
    if (!project.members.some((m) => m.equals(user._id))) {
      project.members.push(user._id);
      await project.save();
    }

    const updatedProject = await Project.findById(req.params.id)
      .populate("admin", "name email")
      .populate("members", "name email");

    res.json(updatedProject);

  } catch (err) {
    console.error("ADD MEMBER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// REMOVE MEMBER
router.delete("/:id/members/:userId", async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ error: "Not found" });
    }

    if (!project.admin.equals(req.user.id)) {
      return res.status(403).json({ error: "Admin only" });
    }

    project.members = project.members.filter(
      (m) => !m.equals(req.params.userId)
    );

    await project.save();

    const updatedProject = await Project.findById(req.params.id)
      .populate("admin", "name email")
      .populate("members", "name email");

    res.json(updatedProject);

  } catch (err) {
    console.error("REMOVE MEMBER ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE PROJECT
router.delete("/:id", async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ error: "Not found" });
    }

    if (!project.admin.equals(req.user.id)) {
      return res.status(403).json({ error: "Admin only" });
    }

    await project.deleteOne();

    res.json({ ok: true });

  } catch (err) {
    console.error("DELETE PROJECT ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
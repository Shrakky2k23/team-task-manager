const router = require("express").Router();
const auth = require("../middleware/auth");
const User = require("../models/User");

router.get("/", auth, async (req, res) => {
  const q = req.query.q || "";
  const users = await User.find(
    q ? { $or: [{ email: new RegExp(q, "i") }, { name: new RegExp(q, "i") }] } : {}
  )
    .select("name email")
    .limit(20);
  res.json(users);
});

module.exports = router;

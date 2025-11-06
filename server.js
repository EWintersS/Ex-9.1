const path = require("path");
const express = require("express");
const jwt = require("jsonwebtoken");
const auth = require("./authMiddleware");
const allowRoles = require("./roleMiddleware");
require("dotenv").config();

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/login", (req, res) => {
  const { username, role } = req.body;
  if (!username || !role) return res.status(400).json({ error: "Username and Role required" });
  const token = jwt.sign({ username, role }, process.env.JWT_SECRET, { expiresIn: "1h" });
  res.json({ token });
});

app.get("/public", (req, res) => {
  res.json({ message: "Public Route" });
});

app.get("/user", auth, allowRoles(["User", "Moderator", "Admin"]), (req, res) => {
  res.json({ message: "User Content", user: req.user });
});

app.get("/moderator", auth, allowRoles(["Moderator", "Admin"]), (req, res) => {
  res.json({ message: "Moderator Content", user: req.user });
});

app.get("/admin", auth, allowRoles(["Admin"]), (req, res) => {
  res.json({ message: "Admin Content", user: req.user });
});

app.listen(4000, () => console.log("http://localhost:4000"));

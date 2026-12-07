const express = require("express");
const ApiError = require("../utils/ApiError");
const { assertValid, str } = require("../lib/validators");

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Contact messages are logged on the server. Connect an email service or a
// ContactMessage model here before launch.
router.post("/", (req, res, next) => {
  try {
    const body = req.body || {};
    const name = str(body.name);
    const email = str(body.email);
    const message = str(body.message);
    const errors = [];
    if (name.length < 2) errors.push({ field: "name", message: "Enter your name." });
    if (!EMAIL_RE.test(email)) errors.push({ field: "email", message: "Enter a valid email address." });
    if (message.length < 5 || message.length > 2000) errors.push({ field: "message", message: "Enter a message (5 to 2000 characters)." });
    assertValid(errors);
    console.log(`Contact form message received from ${email}`);
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

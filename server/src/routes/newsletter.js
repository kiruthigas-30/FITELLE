const express = require("express");
const { NewsletterSubscriber } = require("../models");
const { assertValid, str } = require("../lib/validators");

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post("/", async (req, res, next) => {
  try {
    const email = str(req.body && req.body.email).toLowerCase();
    const errors = [];
    if (!EMAIL_RE.test(email)) {
      errors.push({ field: "email", message: "Enter a valid email address." });
    }
    assertValid(errors);

    await NewsletterSubscriber.findOneAndUpdate(
      { email },
      { $setOnInsert: { email } },
      { upsert: true, new: true }
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

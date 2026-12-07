const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");
const ApiError = require("../utils/ApiError");
const { requireAuth, COOKIE_NAME, cookieOptions } = require("../middleware/auth");
const { assertValid, validateRegister, validateLogin } = require("../lib/validators");

const router = express.Router();

function publicUser(u) {
  return { id: u._id.toString(), name: u.name, email: u.email, phone: u.phone };
}

function issueCookie(res, user) {
  const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.cookie(COOKIE_NAME, token, cookieOptions());
}

router.post("/register", async (req, res, next) => {
  try {
    const { errors, value } = validateRegister(req.body || {});
    assertValid(errors);

    const exists = await User.exists({ email: value.email });
    if (exists) {
      throw new ApiError(409, "An account with this email already exists.", [
        { field: "email", message: "An account with this email already exists." },
      ]);
    }

    const passwordHash = await bcrypt.hash(value.password, 12);
    const user = await User.create({
      name: value.name,
      email: value.email,
      phone: value.phone,
      passwordHash,
    });
    issueCookie(res, user);
    res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { errors, value } = validateLogin(req.body || {});
    assertValid(errors);

    const user = await User.findOne({ email: value.email }).select("+passwordHash");
    const ok = user && (await bcrypt.compare(value.password, user.passwordHash));
    if (!ok) throw new ApiError(401, "Email or password is incorrect.");

    issueCookie(res, user);
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie(COOKIE_NAME, { path: "/" });
  res.json({ ok: true });
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) throw new ApiError(401, "Please sign in to continue.");
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

const express = require("express");
const { FitProfile } = require("../models");
const ApiError = require("../utils/ApiError");
const { requireAuth } = require("../middleware/auth");
const { assertValid, parseFitProfile } = require("../lib/validators");

const router = express.Router();
router.use(requireAuth);

const FIELDS = ["name", "label", "waist", "hip", "thigh", "inseam", "trouserLength", "silhouette", "preferredHem", "notes"];

function present(p) {
  const o = p.toObject ? p.toObject() : p;
  return { _id: o._id.toString(), ...Object.fromEntries(FIELDS.map((f) => [f, o[f]])), updatedAt: o.updatedAt };
}

function pickBody(body) {
  const out = {};
  for (const f of FIELDS) out[f] = body[f];
  return out;
}

router.get("/", async (req, res, next) => {
  try {
    const profiles = await FitProfile.find({ user: req.userId }).sort({ updatedAt: -1 });
    res.json({ profiles: profiles.map(present) });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { errors, value } = parseFitProfile(pickBody(req.body || {}));
    assertValid(errors);
    const profile = await FitProfile.create({ ...value, user: req.userId });
    res.status(201).json({ profile: present(profile) });
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const existing = await FitProfile.findOne({ _id: req.params.id, user: req.userId });
    if (!existing) throw new ApiError(404, "This Fit Profile could not be found.");
    const { errors, value } = parseFitProfile(pickBody(req.body || {}));
    assertValid(errors);
    Object.assign(existing, value);
    await existing.save();
    res.json({ profile: present(existing) });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const result = await FitProfile.deleteOne({ _id: req.params.id, user: req.userId });
    if (result.deletedCount === 0) throw new ApiError(404, "This Fit Profile could not be found.");
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

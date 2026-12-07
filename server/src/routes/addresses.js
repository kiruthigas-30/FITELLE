const express = require("express");
const { Address } = require("../models");
const ApiError = require("../utils/ApiError");
const { requireAuth } = require("../middleware/auth");
const { assertValid, validateAddress } = require("../lib/validators");

const router = express.Router();
router.use(requireAuth);

function present(a) {
  return {
    _id: a._id.toString(),
    fullName: a.fullName,
    phone: a.phone,
    line1: a.line1,
    city: a.city,
    state: a.state,
    pincode: a.pincode,
  };
}

router.get("/", async (req, res, next) => {
  try {
    const list = await Address.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json({ addresses: list.map(present) });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { errors, value } = validateAddress(req.body);
    assertValid(errors);
    const address = await Address.create({ ...value, user: req.userId });
    res.status(201).json({ address: present(address) });
  } catch (err) {
    next(err);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const { errors, value } = validateAddress(req.body);
    assertValid(errors);
    const address = await Address.findOneAndUpdate({ _id: req.params.id, user: req.userId }, value, { new: true });
    if (!address) throw new ApiError(404, "This address could not be found.");
    res.json({ address: present(address) });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const result = await Address.deleteOne({ _id: req.params.id, user: req.userId });
    if (result.deletedCount === 0) throw new ApiError(404, "This address could not be found.");
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

const express = require("express");
const { Feedback, Order } = require("../models");
const ApiError = require("../utils/ApiError");
const { requireAuth } = require("../middleware/auth");
const { assertValid, str } = require("../lib/validators");

const router = express.Router();
router.use(requireAuth);

const AREAS = ["waist", "hip", "thigh", "trouserLength"];

router.post("/", async (req, res, next) => {
  try {
    const body = req.body || {};
    const errors = [];
    const ratings = {};
    for (const area of AREAS) {
      const v = Number(body.ratings && body.ratings[area]);
      if (!Number.isInteger(v) || v < 1 || v > 5) {
        errors.push({ field: area, message: "Rate this area from 1 to 5." });
      } else {
        ratings[area] = v;
      }
    }
    const comment = str(body.comment);
    if (comment.length > 500) errors.push({ field: "comment", message: "Comments must be 500 characters or fewer." });
    assertValid(errors);

    const order = await Order.exists({ _id: body.orderId, user: req.userId });
    if (!order) throw new ApiError(404, "Order not found.");

    const fb = await Feedback.create({ user: req.userId, order: body.orderId, ratings, comment });
    res.status(201).json({ id: fb._id.toString() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

const express = require("express");
const { Wishlist, Product } = require("../models");
const ApiError = require("../utils/ApiError");
const { requireAuth } = require("../middleware/auth");
const { str } = require("../lib/validators");

const router = express.Router();
router.use(requireAuth);

async function getOrCreate(userId) {
  return Wishlist.findOneAndUpdate({ user: userId }, { $setOnInsert: { slugs: [] } }, { upsert: true, new: true });
}

router.get("/", async (req, res, next) => {
  try {
    const list = await getOrCreate(req.userId);
    res.json({ slugs: list.slugs });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const slug = str(req.body && req.body.slug);
    const product = await Product.exists({ slug });
    if (!product) throw new ApiError(404, "This product could not be found.");
    const list = await Wishlist.findOneAndUpdate(
      { user: req.userId },
      { $addToSet: { slugs: slug } },
      { upsert: true, new: true }
    );
    res.status(201).json({ slugs: list.slugs });
  } catch (err) {
    next(err);
  }
});

router.delete("/:slug", async (req, res, next) => {
  try {
    const list = await Wishlist.findOneAndUpdate(
      { user: req.userId },
      { $pull: { slugs: req.params.slug } },
      { new: true }
    );
    res.json({ slugs: list ? list.slugs : [] });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

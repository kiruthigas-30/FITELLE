const express = require("express");
const { Product } = require("../models");
const ApiError = require("../utils/ApiError");

const router = express.Router();

function present(p) {
  return {
    slug: p.slug,
    name: p.name,
    category: p.category,
    priceINR: p.priceINR,
    sizes: p.sizes,
    colors: p.colors,
    image: p.image,
    images: p.images,
    description: p.description,
  };
}

router.get("/", async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: 1 });
    res.json({ products: products.map(present) });
  } catch (err) {
    next(err);
  }
});

router.get("/:slug", async (req, res, next) => {
  try {
    const p = await Product.findOne({ slug: req.params.slug });
    if (!p) throw new ApiError(404, "This product could not be found.");
    res.json({ product: present(p) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

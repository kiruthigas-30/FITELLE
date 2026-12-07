const express = require("express");
const crypto = require("crypto");
const { Order, Product, FitProfile } = require("../models");
const ApiError = require("../utils/ApiError");
const { requireAuth } = require("../middleware/auth");
const { assertValid, validateAddress, str, SILHOUETTES, TROUSER_LENGTHS, STANDARD_SIZES } = require("../lib/validators");

const router = express.Router();
router.use(requireAuth);

const MAX_QTY = 10;

function orderNumber() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `FT-${stamp}-${rand}`;
}

/**
 * Builds order lines from the client's bag. Prices and product names come from the
 * database, never from the browser. Custom Fit lines are checked against the user's
 * own saved Fit Profiles.
 */
async function buildLines(userId, items) {
  const errors = [];
  if (!Array.isArray(items) || items.length === 0) {
    errors.push({ field: "items", message: "Your bag is empty." });
    return { errors, lines: [], subtotalINR: 0 };
  }

  const slugs = [...new Set(items.map((i) => str(i && i.slug)))];
  const products = await Product.find({ slug: { $in: slugs } });
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const lines = [];

  for (let i = 0; i < items.length; i++) {
    const raw = items[i] || {};
    const product = bySlug.get(str(raw.slug));
    if (!product) {
      errors.push({ field: `items[${i}]`, message: "One of the products in your bag is no longer available." });
      continue;
    }
    if (product.priceINR === null || product.priceINR === undefined) {
      errors.push({ field: `items[${i}]`, message: `The price for ${product.name} is not available. Remove it to continue.` });
      continue;
    }

    const qty = Number.isInteger(raw.qty) ? raw.qty : Number(raw.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      errors.push({ field: `items[${i}].qty`, message: `Quantity must be between 1 and ${MAX_QTY}.` });
      continue;
    }

    let color = null;
    if (product.colors.length > 0) {
      if (!product.colors.includes(raw.color)) {
        errors.push({ field: `items[${i}].color`, message: `Choose an available color for ${product.name}.` });
        continue;
      }
      color = raw.color;
    }

    const fit = raw.fit || {};
    let fitSnapshot;
    if (fit.type === "standard") {
      if (!STANDARD_SIZES.includes(fit.size) || !product.sizes.includes(fit.size)) {
        errors.push({ field: `items[${i}].fit.size`, message: `Choose an available size for ${product.name}.` });
        continue;
      }
      fitSnapshot = { type: "standard", size: fit.size };
    } else if (fit.type === "custom") {
      const profile = await FitProfile.findOne({ user: userId, name: str(fit.profileName) });
      if (!profile || !SILHOUETTES.includes(profile.silhouette) || !TROUSER_LENGTHS.includes(profile.preferredHem)) {
        errors.push({ field: `items[${i}].fit.profileName`, message: "Select one of your saved Fit Profiles." });
        continue;
      }
      fitSnapshot = {
        type: "custom",
        profileName: profile.name,
        silhouette: SILHOUETTES.includes(fit.silhouette) ? fit.silhouette : profile.silhouette,
        trouserLength: TROUSER_LENGTHS.includes(fit.trouserLength) ? fit.trouserLength : profile.preferredHem,
      };
    } else {
      errors.push({ field: `items[${i}].fit`, message: "Choose Standard Size or Custom Fit." });
      continue;
    }

    lines.push({
      slug: product.slug,
      name: product.name,
      qty,
      color,
      priceINR: product.priceINR,
      fit: fitSnapshot,
    });
  }

  const subtotalINR = lines.reduce((sum, l) => sum + l.priceINR * l.qty, 0);
  return { errors, lines, subtotalINR };
}

router.post("/", async (req, res, next) => {
  try {
    const body = req.body || {};
    const addr = validateAddress(body.address);
    const built = await buildLines(req.userId, body.items);
    assertValid([...addr.errors, ...built.errors]);

    const order = await Order.create({
      user: req.userId,
      orderNumber: orderNumber(),
      items: built.lines,
      address: addr.value,
      paymentOption: Number.isInteger(body.paymentOption) ? body.paymentOption : 0,
      subtotalINR: built.subtotalINR,
      totalINR: built.subtotalINR,
      status: "placed",
    });

    res.status(201).json({ orderId: order._id.toString(), orderNumber: order.orderNumber });
  } catch (err) {
    next(err);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .select("orderNumber status totalINR createdAt items.name items.qty");
    res.json({
      orders: orders.map((o) => ({
        _id: o._id.toString(),
        orderNumber: o.orderNumber,
        status: o.status,
        totalINR: o.totalINR,
        createdAt: o.createdAt,
        items: o.items.map((i) => ({ name: i.name, qty: i.qty })),
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const o = await Order.findOne({ _id: req.params.id, user: req.userId });
    if (!o) throw new ApiError(404, "Order not found.");
    res.json({
      order: {
        _id: o._id.toString(),
        orderNumber: o.orderNumber,
        status: o.status,
        totalINR: o.totalINR,
        createdAt: o.createdAt,
        address: o.address,
        items: o.items.map((i) => ({
          slug: i.slug,
          name: i.name,
          qty: i.qty,
          color: i.color,
          priceINR: i.priceINR,
          fit: i.fit,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

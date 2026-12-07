const mongoose = require("mongoose");
const { Schema, model } = mongoose;
const { SILHOUETTES, TROUSER_LENGTHS } = require("../lib/fitRules");

const userSchema = new Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, minlength: 2, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
  },
  { timestamps: true }
);

const productSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    priceINR: { type: Number, default: null },
    sizes: [{ type: String }],
    colors: [{ type: String }],
    image: { type: String, default: "" },
    images: [
      {
        label: { type: String, required: true },
        src: { type: String, required: true },
      },
    ],
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

const fitProfileSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    label: { type: String, default: "", trim: true, maxlength: 60 },
    waist: { type: Number, required: true, min: 30, max: 200 },
    hip: { type: Number, required: true, min: 30, max: 200 },
    thigh: { type: Number, required: true, min: 20, max: 120 },
    inseam: { type: Number, required: true, min: 40, max: 120 },
    trouserLength: { type: Number, required: true, min: 40, max: 160 },
    silhouette: { type: String, enum: SILHOUETTES, required: true },
    preferredHem: { type: String, enum: TROUSER_LENGTHS, required: true },
    notes: { type: String, default: "", maxlength: 500 },
  },
  { timestamps: true }
);

const addressSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, match: /^[0-9]{6}$/ },
  },
  { timestamps: true }
);

const wishlistSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    slugs: [{ type: String }],
  },
  { timestamps: true }
);

const orderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    orderNumber: { type: String, required: true, unique: true },
    items: [
      {
        slug: { type: String, required: true },
        name: { type: String, required: true },
        qty: { type: Number, required: true, min: 1, max: 10 },
        color: { type: String, default: null },
        priceINR: { type: Number, required: true },
        fit: {
          type: { type: String, enum: ["standard", "custom"], required: true },
          size: { type: String },
          profileName: { type: String },
          silhouette: { type: String },
          trouserLength: { type: String },
        },
      },
    ],
    address: {
      fullName: String,
      phone: String,
      line1: String,
      city: String,
      state: String,
      pincode: String,
    },
    paymentOption: { type: Number, default: 0 },
    subtotalINR: { type: Number, required: true },
    totalINR: { type: Number, required: true },
    // Placeholder lifecycle. Status is changed by staff, not by customers.
    status: {
      type: String,
      enum: ["placed", "processing", "tailored", "shipped", "delivered", "cancelled"],
      default: "placed",
    },
  },
  { timestamps: true }
);

const feedbackSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    ratings: {
      waist: { type: Number, required: true, min: 1, max: 5 },
      hip: { type: Number, required: true, min: 1, max: 5 },
      thigh: { type: Number, required: true, min: 1, max: 5 },
      trouserLength: { type: Number, required: true, min: 1, max: 5 },
    },
    comment: { type: String, default: "", maxlength: 500 },
  },
  { timestamps: true }
);

const newsletterSubscriberSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

module.exports = {
  User: model("User", userSchema),
  Product: model("Product", productSchema),
  FitProfile: model("FitProfile", fitProfileSchema),
  Address: model("Address", addressSchema),
  Wishlist: model("Wishlist", wishlistSchema),
  Order: model("Order", orderSchema),
  Feedback: model("Feedback", feedbackSchema),
  NewsletterSubscriber: model("NewsletterSubscriber", newsletterSubscriberSchema),
};

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const ApiError = require("./utils/ApiError");
const errorHandler = require("./middleware/errorHandler");

const authRoutes = require("./routes/auth");
const fitProfileRoutes = require("./routes/fitProfiles");
const addressRoutes = require("./routes/addresses");
const wishlistRoutes = require("./routes/wishlist");
const orderRoutes = require("./routes/orders");
const feedbackRoutes = require("./routes/feedback");
const productRoutes = require("./routes/products");
const contactRoutes = require("./routes/contact");
const newsletterRoutes = require("./routes/newsletter");

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "fitelle-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/fit-profiles", fitProfileRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/products", productRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/newsletter", newsletterRoutes);

app.use((req, res, next) => {
  next(new ApiError(404, "This endpoint does not exist."));
});

app.use(errorHandler);

module.exports = app;

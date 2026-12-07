// Usage: npm run seed   (also runs automatically when the API starts)
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const { Product } = require("./models");
const { PRODUCTS } = require("./data/products");

async function syncProducts() {
  if (mongoose.connection.readyState !== 1) throw new Error("Database is not connected.");
  await Product.bulkWrite(
    PRODUCTS.map((p) => ({
      updateOne: { filter: { slug: p.slug }, update: { $set: p }, upsert: true },
    }))
  );
  console.log(`Products synced: ${PRODUCTS.length}`);
}

module.exports = { syncProducts };

if (require.main === module) {
  connectDB(process.env.MONGODB_URI)
    .then(syncProducts)
    .then(() => mongoose.disconnect())
    .catch((err) => {
      console.error("Seed failed:", err.message);
      process.exit(1);
    });
}

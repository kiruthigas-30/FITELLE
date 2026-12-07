require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const { syncProducts } = require("./seed");

const PORT = Number(process.env.PORT) || 5000;

function requireEnv(name) {
  if (!process.env[name]) {
    throw new Error(`Missing ${name}. Copy server/.env.example to server/.env and set it.`);
  }
}

async function start() {
  requireEnv("MONGODB_URI");
  requireEnv("JWT_SECRET");
  if (process.env.JWT_SECRET.length < 32) {
    console.warn("Warning: JWT_SECRET is shorter than 32 characters. Use a longer random value.");
  }

  await connectDB(process.env.MONGODB_URI);
  await syncProducts();

  app.listen(PORT, () => {
    console.log(`FITELLE API running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start the API:", err.message);
  process.exit(1);
});

const jwt = require("jsonwebtoken");
const ApiError = require("../utils/ApiError");

const COOKIE_NAME = "fitelle_token";

/** Requires a valid login cookie. Sets req.userId on success. */
function requireAuth(req, res, next) {
  const token = req.cookies && req.cookies[COOKIE_NAME];
  if (!token) return next(new ApiError(401, "Please sign in to continue."));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.sub;
    return next();
  } catch {
    return next(new ApiError(401, "Your session has expired. Please sign in again."));
  }
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
}

module.exports = { requireAuth, COOKIE_NAME, cookieOptions };

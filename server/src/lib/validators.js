// Shared validation helpers. Rules mirror the client-side checks so users see the same
// messages from the browser and from the API.
const { FIT_LIMITS_CM, SILHOUETTES, TROUSER_LENGTHS, validateFitProfile } = require("./fitRules");
const { STANDARD_SIZES } = require("../data/products");
const ApiError = require("../utils/ApiError");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9 ]{10,15}$/;
const PIN_RE = /^[0-9]{6}$/;

function assertValid(errors) {
  if (errors.length > 0) {
    throw new ApiError(422, "Please fix the highlighted fields.", errors);
  }
}

function str(v) {
  return typeof v === "string" ? v.trim() : "";
}

function validateRegister(body) {
  const errors = [];
  const name = str(body.name);
  const email = str(body.email).toLowerCase();
  const phone = str(body.phone);
  const password = typeof body.password === "string" ? body.password : "";

  if (name.length < 2 || name.length > 60) errors.push({ field: "name", message: "Enter your full name (2 to 60 characters)." });
  if (!EMAIL_RE.test(email)) errors.push({ field: "email", message: "Enter a valid email address." });
  if (!PHONE_RE.test(phone)) errors.push({ field: "phone", message: "Enter a valid phone number." });
  if (password.length < 8) errors.push({ field: "password", message: "Password must be at least 8 characters." });
  if (password.length > 128) errors.push({ field: "password", message: "Password must be 128 characters or fewer." });
  return { errors, value: { name, email, phone, password } };
}

function validateLogin(body) {
  const errors = [];
  const email = str(body.email).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  if (!EMAIL_RE.test(email)) errors.push({ field: "email", message: "Enter a valid email address." });
  if (!password) errors.push({ field: "password", message: "Enter your password." });
  return { errors, value: { email, password } };
}

function validateAddress(body) {
  const errors = [];
  const a = body && typeof body === "object" ? body : {};
  const value = {
    fullName: str(a.fullName),
    phone: str(a.phone),
    line1: str(a.line1),
    city: str(a.city),
    state: str(a.state),
    pincode: str(a.pincode),
  };
  if (value.fullName.length < 2) errors.push({ field: "fullName", message: "Enter your full name." });
  if (!PHONE_RE.test(value.phone)) errors.push({ field: "phone", message: "Enter a valid phone number." });
  if (value.line1.length < 5) errors.push({ field: "line1", message: "Enter your house or street address." });
  if (value.city.length < 2) errors.push({ field: "city", message: "Enter your city." });
  if (value.state.length < 2) errors.push({ field: "state", message: "Enter your state." });
  if (!PIN_RE.test(value.pincode)) errors.push({ field: "pincode", message: "Enter a 6-digit PIN code." });
  return { errors, value };
}

/** Accepts only the fields used by the fit profile form and checks their ranges. */
function parseFitProfile(body) {
  const numeric = {};
  for (const key of Object.keys(FIT_LIMITS_CM)) {
    numeric[key] = body[key] === "" || body[key] === undefined || body[key] === null ? undefined : Number(body[key]);
  }
  const input = {
    name: str(body.name),
    label: str(body.label),
    ...numeric,
    silhouette: body.silhouette,
    preferredHem: body.preferredHem,
    notes: str(body.notes),
  };
  const fieldErrors = validateFitProfile(input);
  const errors = Object.entries(fieldErrors).map(([field, message]) => ({ field, message }));
  return { errors, value: input };
}

module.exports = {
  assertValid,
  validateRegister,
  validateLogin,
  validateAddress,
  parseFitProfile,
  str,
  SILHOUETTES,
  TROUSER_LENGTHS,
  STANDARD_SIZES,
};

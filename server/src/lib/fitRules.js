// Mirrors client/lib/fit/fitRules.ts. Keep the two files in sync.
// The limits are PLACEHOLDERS and must be confirmed before launch.

const FIT_LIMITS_CM = {
  waist: { min: 30, max: 200 },
  hip: { min: 30, max: 200 },
  thigh: { min: 20, max: 120 },
  inseam: { min: 40, max: 120 },
  trouserLength: { min: 40, max: 160 },
};

const SILHOUETTES = ["Slim", "Regular", "Relaxed"];
const TROUSER_LENGTHS = ["Ankle Length", "Full Length"];

function validateFitProfile(input) {
  const errors = {};
  if (!input.name || input.name.trim().length < 2) errors.name = "Enter a profile name (at least 2 characters).";
  if (input.name && input.name.length > 60) errors.name = "Profile name must be 60 characters or fewer.";

  for (const key of Object.keys(FIT_LIMITS_CM)) {
    const value = input[key];
    const limits = FIT_LIMITS_CM[key];
    if (typeof value !== "number" || Number.isNaN(value)) {
      errors[key] = "Enter this measurement in centimetres.";
    } else if (value < limits.min || value > limits.max) {
      errors[key] = `Check this value. Expected between ${limits.min} and ${limits.max} cm.`;
    }
  }
  if (!SILHOUETTES.includes(input.silhouette)) errors.silhouette = "Choose Slim, Regular or Relaxed.";
  if (!TROUSER_LENGTHS.includes(input.preferredHem)) errors.preferredHem = "Choose Ankle Length or Full Length.";
  if (input.notes && input.notes.length > 500) errors.notes = "Notes must be 500 characters or fewer.";
  return errors;
}

module.exports = { FIT_LIMITS_CM, SILHOUETTES, TROUSER_LENGTHS, validateFitProfile };

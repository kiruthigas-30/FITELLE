/**
 * Shared fit-profile rules used by the form and by the server.
 *
 * The Figma design asks for a "validation prompt" that flags unusual entries, but it
 * does not give the numeric limits. The limits below are PLACEHOLDER limits chosen for
 * basic input checking; they must be confirmed before launch.
 */

export const FIT_LIMITS_CM = {
  waist: { min: 30, max: 200 },
  hip: { min: 30, max: 200 },
  thigh: { min: 20, max: 120 },
  inseam: { min: 40, max: 120 },
  trouserLength: { min: 40, max: 160 },
} as const;

export type MeasurementKey = keyof typeof FIT_LIMITS_CM;

export const SILHOUETTES = ["Slim", "Regular", "Relaxed"] as const;
export type Silhouette = (typeof SILHOUETTES)[number];

export const TROUSER_LENGTHS = ["Ankle Length", "Full Length"] as const;
export type TrouserLength = (typeof TROUSER_LENGTHS)[number];

export const CM_PER_INCH = 2.54;

export interface FitProfileInput {
  name: string;
  label?: string;
  waist: number;
  hip: number;
  thigh: number;
  inseam: number;
  trouserLength: number;
  silhouette: Silhouette;
  preferredHem: TrouserLength;
  notes?: string;
}

/** Returns field errors keyed by field name. Empty object = valid. */
export function validateFitProfile(input: Partial<FitProfileInput>): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.name || input.name.trim().length < 2) errors.name = "Enter a profile name (at least 2 characters).";
  if (input.name && input.name.length > 60) errors.name = "Profile name must be 60 characters or fewer.";

  (Object.keys(FIT_LIMITS_CM) as MeasurementKey[]).forEach((key) => {
    const value = input[key];
    const limits = FIT_LIMITS_CM[key];
    if (typeof value !== "number" || Number.isNaN(value)) {
      errors[key] = "Enter this measurement in centimetres.";
    } else if (value < limits.min || value > limits.max) {
      errors[key] = `Check this value. Expected between ${limits.min} and ${limits.max} cm.`;
    }
  });

  if (input.silhouette && !SILHOUETTES.includes(input.silhouette)) errors.silhouette = "Choose Slim, Regular or Relaxed.";
  if (input.preferredHem && !TROUSER_LENGTHS.includes(input.preferredHem)) errors.preferredHem = "Choose Ankle Length or Full Length.";
  if (input.notes && input.notes.length > 500) errors.notes = "Notes must be 500 characters or fewer.";
  return errors;
}

export function inchesToCm(inches: number): number {
  return Math.round(inches * CM_PER_INCH * 10) / 10;
}

export function cmToInches(cm: number): number {
  return Math.round((cm / CM_PER_INCH) * 10) / 10;
}

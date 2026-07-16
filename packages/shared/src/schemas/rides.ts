import { z } from "zod";

const coordinateSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().min(2).max(255)
});

export const createRideSchema = z.object({
  origin: coordinateSchema,
  destination: coordinateSchema,
  departureAt: z.string().datetime(),
  seatsTotal: z.number().int().min(1).max(4),
  costPerSeat: z.number().int().min(0),
  genderPreference: z.enum(["ANY", "SAME_GENDER_ONLY", "FEMALE_ONLY"]).default("ANY"),
  instantMatch: z.boolean().default(false)
});

export const searchRidesSchema = z.object({
  origin: coordinateSchema,
  destination: coordinateSchema,
  departureAt: z.string().datetime(),
  timeWindowMinutes: z.union([z.literal(15), z.literal(30), z.literal(60)]).default(30),
  minimumRating: z.number().min(1).max(5).optional(),
  genderPreference: z.enum(["ANY", "SAME_GENDER_ONLY", "FEMALE_ONLY"]).optional()
});

export type CreateRideInput = z.infer<typeof createRideSchema>;
export type SearchRidesInput = z.infer<typeof searchRidesSchema>;

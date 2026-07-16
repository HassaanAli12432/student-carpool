import { z } from "zod";

export const upsertProfileSchema = z.object({
  fullName: z.string().min(2).max(120),
  phoneNumber: z.string().min(10).max(20).optional(),
  gender: z.enum(["MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"]),
  universityId: z.string().uuid()
});

export const submitVerificationSchema = z.object({
  documentUrl: z.string().url(),
  cnicLast4: z.string().length(4).regex(/^\d+$/)
});

export type UpsertProfileInput = z.infer<typeof upsertProfileSchema>;
export type SubmitVerificationInput = z.infer<typeof submitVerificationSchema>;

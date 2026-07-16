import { z } from "zod";

export const sendOtpSchema = z.object({
  email: z.string().email().refine((email) => email.toLowerCase().endsWith(".edu.pk"), {
    message: "Use your university email address ending in .edu.pk"
  })
});

export const verifyOtpSchema = z.object({
  email: z.string().email(),
  code: z.string().length(6).regex(/^\d+$/, "OTP must contain only digits"),
  deviceName: z.string().min(1).max(120).optional()
});

export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;

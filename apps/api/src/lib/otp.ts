import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";

export function generateOtp() {
  if (process.env.OTP_DEV_MODE === "true") {
    return "123456";
  }

  return nanoid(6).replace(/\D/g, "").padEnd(6, "0").slice(0, 6);
}

export async function hashSecret(value: string) {
  return bcrypt.hash(value, 12);
}

export async function verifySecret(value: string, hash: string) {
  return bcrypt.compare(value, hash);
}

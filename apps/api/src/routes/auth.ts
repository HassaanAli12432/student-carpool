import type { FastifyPluginAsync } from "fastify";
import { nanoid } from "nanoid";
import { prisma } from "@student-carpool/db";
import { sendOtpSchema, verifyOtpSchema } from "@student-carpool/shared";
import { createAuthTokens } from "../lib/tokens";
import { generateOtp, hashSecret, verifySecret } from "../lib/otp";

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.post("/send-otp", async (request) => {
    const input = sendOtpSchema.parse(request.body);
    const code = generateOtp();

    await prisma.otpCode.create({
      data: {
        email: input.email.toLowerCase(),
        codeHash: await hashSecret(code),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000)
      }
    });

    app.log.info({ email: input.email, code }, "OTP generated");

    return {
      ok: true,
      message: "OTP sent. In development, check the API logs."
    };
  });

  app.post("/verify-otp", async (request, reply) => {
    const input = verifyOtpSchema.parse(request.body);
    const email = input.email.toLowerCase();

    const otp = await prisma.otpCode.findFirst({
      where: {
        email,
        usedAt: null,
        expiresAt: { gt: new Date() }
      },
      orderBy: { createdAt: "desc" }
    });

    if (!otp || !(await verifySecret(input.code, otp.codeHash))) {
      return reply.code(401).send({ message: "Invalid or expired OTP" });
    }

    const universityDomain = email.split("@")[1] ?? "";
    const university = await prisma.university.upsert({
      where: { emailDomain: universityDomain },
      create: {
        name: universityDomain.replace(".edu.pk", "").toUpperCase(),
        emailDomain: universityDomain,
        city: "Unknown"
      },
      update: {}
    });

    const user = await prisma.user.upsert({
      where: { email },
      create: {
        email,
        universityId: university.id
      },
      update: {
        universityId: university.id
      }
    });

    await prisma.otpCode.update({
      where: { id: otp.id },
      data: {
        usedAt: new Date(),
        userId: user.id
      }
    });

    const refreshToken = nanoid(64);
    const tokens = await createAuthTokens(app, user, refreshToken);

    await prisma.session.create({
      data: {
        userId: user.id,
        refreshHash: tokens.refreshTokenHash,
        deviceName: input.deviceName,
        expiresAt: tokens.refreshExpiresAt
      }
    });

    return {
      user,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    };
  });
};

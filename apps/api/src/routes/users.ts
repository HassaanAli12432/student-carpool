import type { FastifyPluginAsync } from "fastify";
import { prisma } from "@student-carpool/db";
import { submitVerificationSchema, upsertProfileSchema } from "@student-carpool/shared";

export const userRoutes: FastifyPluginAsync = async (app) => {
  app.get("/me", { preHandler: app.authenticate }, async (request, reply) => {
    const payload = request.user as { sub?: string } | undefined;
    const userId = payload?.sub;

    if (!userId) return reply.code(401).send({ message: "Authentication required" });

    return prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: {
        university: true,
        verifications: {
          orderBy: { createdAt: "desc" },
          take: 1
        }
      }
    });
  });

  app.put("/me/profile", { preHandler: app.authenticate }, async (request, reply) => {
    const payload = request.user as { sub?: string } | undefined;
    const userId = payload?.sub;

    if (!userId) return reply.code(401).send({ message: "Authentication required" });

    const input = upsertProfileSchema.parse(request.body);

    return prisma.user.update({
      where: { id: userId },
      data: {
        fullName: input.fullName,
        phoneNumber: input.phoneNumber,
        gender: input.gender,
        universityId: input.universityId
      }
    });
  });

  app.post("/me/verification", { preHandler: app.authenticate }, async (request, reply) => {
    const payload = request.user as { sub?: string } | undefined;
    const userId = payload?.sub;

    if (!userId) return reply.code(401).send({ message: "Authentication required" });

    const input = submitVerificationSchema.parse(request.body);

    const verification = await prisma.userVerification.create({
      data: {
        userId,
        documentUrl: input.documentUrl,
        cnicLast4: input.cnicLast4
      }
    });

    await prisma.user.update({
      where: { id: userId },
      data: { verificationStatus: "PENDING" }
    });

    return verification;
  });
};

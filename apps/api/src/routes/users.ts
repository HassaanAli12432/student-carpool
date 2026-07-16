import type { FastifyPluginAsync } from "fastify";
import { prisma } from "@student-carpool/db";
import { submitVerificationSchema, upsertProfileSchema } from "@student-carpool/shared";

export const userRoutes: FastifyPluginAsync = async (app) => {
  app.get("/me", { preHandler: app.authenticate }, async (request) => {
    return prisma.user.findUniqueOrThrow({
      where: { id: request.currentUser!.id },
      include: {
        university: true,
        verifications: {
          orderBy: { createdAt: "desc" },
          take: 1
        }
      }
    });
  });

  app.put("/me/profile", { preHandler: app.authenticate }, async (request) => {
    const input = upsertProfileSchema.parse(request.body);

    return prisma.user.update({
      where: { id: request.currentUser!.id },
      data: {
        fullName: input.fullName,
        phoneNumber: input.phoneNumber,
        gender: input.gender,
        universityId: input.universityId
      }
    });
  });

  app.post("/me/verification", { preHandler: app.authenticate }, async (request) => {
    const input = submitVerificationSchema.parse(request.body);

    const verification = await prisma.userVerification.create({
      data: {
        userId: request.currentUser!.id,
        documentUrl: input.documentUrl,
        cnicLast4: input.cnicLast4
      }
    });

    await prisma.user.update({
      where: { id: request.currentUser!.id },
      data: { verificationStatus: "PENDING" }
    });

    return verification;
  });
};

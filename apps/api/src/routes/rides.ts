import type { FastifyPluginAsync } from "fastify";
import { prisma } from "@student-carpool/db";
import { createRideSchema, searchRidesSchema } from "@student-carpool/shared";

export const rideRoutes: FastifyPluginAsync = async (app) => {
  app.post("/", { preHandler: app.authenticate }, async (request, reply) => {
    const input = createRideSchema.parse(request.body);
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: request.currentUser!.id },
      select: { verificationStatus: true }
    });

    if (user.verificationStatus !== "APPROVED") {
      return reply.code(403).send({ message: "Only verified users can post rides" });
    }

    return prisma.ride.create({
      data: {
        driverId: request.currentUser!.id,
        originAddress: input.origin.address,
        originLat: input.origin.latitude,
        originLng: input.origin.longitude,
        destinationAddress: input.destination.address,
        destinationLat: input.destination.latitude,
        destinationLng: input.destination.longitude,
        departureAt: new Date(input.departureAt),
        seatsTotal: input.seatsTotal,
        seatsAvailable: input.seatsTotal,
        costPerSeat: input.costPerSeat,
        genderPreference: input.genderPreference,
        instantMatch: input.instantMatch
      }
    });
  });

  app.post("/search", { preHandler: app.authenticate }, async (request) => {
    const input = searchRidesSchema.parse(request.body);
    const departureAt = new Date(input.departureAt);
    const windowMs = input.timeWindowMinutes * 60 * 1000;

    return prisma.ride.findMany({
      where: {
        status: "ACTIVE",
        seatsAvailable: { gt: 0 },
        departureAt: {
          gte: new Date(departureAt.getTime() - windowMs),
          lte: new Date(departureAt.getTime() + windowMs)
        },
        ...(input.genderPreference ? { genderPreference: input.genderPreference } : {})
      },
      include: {
        driver: {
          select: {
            id: true,
            fullName: true,
            photoUrl: true,
            ratingAverage: true,
            ratingCount: true
          }
        }
      },
      orderBy: [{ departureAt: "asc" }, { costPerSeat: "asc" }],
      take: 20
    });
  });

  app.post("/:rideId/requests", { preHandler: app.authenticate }, async (request, reply) => {
    const { rideId } = request.params as { rideId: string };
    const ride = await prisma.ride.findUnique({ where: { id: rideId } });

    if (!ride || ride.status !== "ACTIVE" || ride.seatsAvailable < 1) {
      return reply.code(400).send({ message: "Ride is not available" });
    }

    return prisma.rideRequest.create({
      data: {
        rideId,
        riderId: request.currentUser!.id
      }
    });
  });
};

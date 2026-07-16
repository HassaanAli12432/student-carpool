import { prisma } from "@student-carpool/db";
import type { FastifyPluginAsync } from "fastify";

export const authPlugin: FastifyPluginAsync = async (app) => {
  app.decorateRequest("currentUser", undefined);

  app.decorate("authenticate", async (request) => {
    const payload = await request.jwtVerify<{ sub: string; email: string; roles: string[] }>();
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, roles: true }
    });

    if (!user) {
      const error = new Error("User no longer exists");
      Object.assign(error, { statusCode: 401 });
      throw error;
    }

    request.currentUser = {
      id: user.id,
      email: user.email,
      roles: user.roles
    };
  });
};

declare module "fastify" {
  interface FastifyInstance {
    authenticate: (request: import("fastify").FastifyRequest) => Promise<void>;
  }
}

import { prisma } from "@student-carpool/db";
import type { FastifyPluginAsync } from "fastify";
import fp from "fastify-plugin";

const authPluginImpl: FastifyPluginAsync = async (app) => {
  app.decorateRequest("currentUser", null);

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

    Object.defineProperty(request, "currentUser", {
      configurable: true,
      enumerable: true,
      value: {
        id: user.id,
        email: user.email,
        roles: user.roles
      },
      writable: true
    });

    app.log.debug({ userId: user.id }, "Authenticated request");
  });
};

export const authPlugin = fp(authPluginImpl, {
  name: "auth-plugin"
});

declare module "fastify" {
  interface FastifyInstance {
    authenticate: (request: import("fastify").FastifyRequest) => Promise<void>;
  }
}

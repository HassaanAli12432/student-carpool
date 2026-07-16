import type { FastifyPluginAsync } from "fastify";

export const healthRoutes: FastifyPluginAsync = async (app) => {
  app.get("/", async () => ({
    ok: true,
    service: "student-carpool-api",
    timestamp: new Date().toISOString()
  }));
};

import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import jwt from "@fastify/jwt";
import rateLimit from "@fastify/rate-limit";
import Fastify from "fastify";
import { env } from "./config/env";
import { authPlugin } from "./plugins/auth";
import { authRoutes } from "./routes/auth";
import { healthRoutes } from "./routes/health";
import { rideRoutes } from "./routes/rides";
import { userRoutes } from "./routes/users";

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: env.NODE_ENV === "development" ? "info" : "warn"
    }
  });

  await app.register(helmet);
  await app.register(cors, {
    origin: env.NODE_ENV === "development" ? true : false,
    credentials: true
  });
  await app.register(rateLimit, {
    max: 120,
    timeWindow: "1 minute"
  });
  await app.register(jwt, {
    secret: env.JWT_ACCESS_SECRET
  });
  await app.register(authPlugin);

  await app.register(healthRoutes, { prefix: "/health" });
  await app.register(authRoutes, { prefix: "/auth" });
  await app.register(userRoutes, { prefix: "/users" });
  await app.register(rideRoutes, { prefix: "/rides" });

  return app;
}

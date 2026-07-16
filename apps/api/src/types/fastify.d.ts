import type { UserRole } from "@student-carpool/shared";

declare module "fastify" {
  interface FastifyRequest {
    currentUser?: {
      id: string;
      email: string;
      roles: UserRole[];
    };
  }
}

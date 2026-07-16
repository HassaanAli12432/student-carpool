import type { FastifyInstance } from "fastify";
import { hashSecret } from "./otp";

const refreshTokenDays = 30;

export async function createAuthTokens(
  app: FastifyInstance,
  user: { id: string; email: string; roles: string[] },
  refreshToken: string
) {
  const accessToken = app.jwt.sign(
    {
      email: user.email,
      roles: user.roles
    },
    {
      sub: user.id,
      expiresIn: "15m"
    }
  );

  return {
    accessToken,
    refreshToken,
    refreshTokenHash: await hashSecret(refreshToken),
    refreshExpiresAt: new Date(Date.now() + refreshTokenDays * 24 * 60 * 60 * 1000)
  };
}

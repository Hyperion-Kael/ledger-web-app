import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import type { Role } from "@prisma/client";

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error("JWT_SECRET is required");
}

const secret: jwt.Secret = jwtSecret;

export type TokenPayload = {
  sub: string;
  role: Role;
};

export function signToken(payload: TokenPayload) {
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? "7d") as SignOptions["expiresIn"];
  return jwt.sign(payload, secret, {
    expiresIn
  });
}

export function verifyToken(token: string) {
  return jwt.verify(token, secret) as unknown as TokenPayload;
}

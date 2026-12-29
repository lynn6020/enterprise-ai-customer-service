import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";

import { jwtVerify } from "jose";
import type { AuthenticatedRequest } from "./auth.types.js";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  async canActivate(
    context: ExecutionContext
  ): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<AuthenticatedRequest & {
        headers: Record<string, string | string[] | undefined>;
      }>();

    const authorization = request.headers.authorization;

    if (
      typeof authorization !== "string" ||
      !authorization.startsWith("Bearer ")
    ) {
      throw new UnauthorizedException("Missing Bearer token");
    }

    const token = authorization.slice(7);

    const secret = process.env.JWT_SECRET;

    if (!secret || new TextEncoder().encode(secret).length < 32) {
      throw new Error("JWT_SECRET must contain at least 32 bytes");
    }

    try {
      const { payload } = await jwtVerify(
        token,
        new TextEncoder().encode(secret),
        {
          algorithms: ["HS256"],
          issuer: process.env.JWT_ISSUER,
          audience: process.env.JWT_AUDIENCE
        }
      );

      const { userId, tenantId, role } = payload;

      if (
        typeof userId !== "string" ||
        typeof tenantId !== "string" ||
        !["admin", "agent", "customer"].includes(String(role))
      ) {
        throw new UnauthorizedException("Invalid token claims");
      }

      request.auth = {
        userId,
        tenantId,
        role: role as "admin" | "agent" | "customer"
      };

      return true;
    } catch {
      throw new UnauthorizedException("Invalid or expired token");
    }
  }
}
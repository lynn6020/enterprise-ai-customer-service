import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable
} from "@nestjs/common";

import { Reflector } from "@nestjs/core";

import { ROLES_KEY } from "./roles.decorator.js";
import type { AuthenticatedRequest } from "./auth.types.js";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    @Inject(Reflector)
    private readonly reflector: Reflector
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()]
    );

    if (!roles || roles.length === 0) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<AuthenticatedRequest>();

    if (!roles.includes(request.auth.role)) {
      throw new ForbiddenException("Insufficient permissions");
    }

    return true;
  }
}
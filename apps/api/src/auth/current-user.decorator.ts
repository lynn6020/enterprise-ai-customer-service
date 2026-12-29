import {
  createParamDecorator,
  ExecutionContext
} from "@nestjs/common";

import type {
  AuthContext,
  AuthenticatedRequest
} from "./auth.types.js";

export const CurrentUser = createParamDecorator(
  (
    _data: unknown,
    context: ExecutionContext
  ): AuthContext => {
    const request = context
      .switchToHttp()
      .getRequest<AuthenticatedRequest>();

    return request.auth;
  }
);
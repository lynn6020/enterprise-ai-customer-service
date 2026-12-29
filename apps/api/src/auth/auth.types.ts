export interface AuthContext {
  userId: string;
  tenantId: string;
  role: "admin" | "agent" | "customer";
}

export interface AuthenticatedRequest {
  auth: AuthContext;
}
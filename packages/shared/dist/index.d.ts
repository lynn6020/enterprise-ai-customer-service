export interface TenantContext {
    tenantId: string;
    userId: string;
}
export interface Order {
    orderId: string;
    userId: string;
    tenantId: string;
    amount: number;
    status: string;
    trackingNumber: string | null;
}
export interface AgentMessage {
    role: "user" | "assistant" | "system";
    content: string;
    createdAt: Date;
}
//# sourceMappingURL=index.d.ts.map
export interface Conversation {
  id: string;
  tenant_id: string;
  user_id: string;
  title: string;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export interface ChatMessage {
  id: string;
  tenant_id: string;
  conversation_id: string;
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  metadata: Record<string, unknown> | null;
  created_at: Date;
}

export interface CreateMessageInput {
  tenantId: string;
  conversationId: string;
  role: "user" | "assistant";
  content: string;
  metadata?: Record<string, unknown>;
}
export type MessageRole =
  | "user"
  | "assistant"
  | "system"
  | "tool";

export interface Conversation {
  id: string;
  tenant_id: string;
  user_id: string;
  title: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  tenant_id: string;
  conversation_id: string;
  role: MessageRole;
  content: string;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface CreateConversationResponse {
  success: boolean;
  data: Conversation;
}

export interface ListConversationsResponse {
  success: boolean;
  data: Conversation[];
}

export interface ListMessagesResponse {
  success: boolean;
  data: ChatMessage[];
}
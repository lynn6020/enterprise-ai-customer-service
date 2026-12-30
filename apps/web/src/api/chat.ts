import { request, getToken } from "./http";
import type {
  Conversation,
  ChatMessage,
  CreateConversationResponse,
  ListConversationsResponse,
  ListMessagesResponse
} from "../types/chat";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";

export async function createConversation(
  title: string
): Promise<Conversation> {
  const result =
    await request<CreateConversationResponse>(
      "/chat/conversations",
      {
        method: "POST",
        body: JSON.stringify({ title })
      }
    );

  return result.data;
}

export async function listConversations(): Promise<Conversation[]> {
  const result =
    await request<ListConversationsResponse>(
      "/chat/conversations"
    );

  return result.data;
}

export async function listMessages(
  conversationId: string
): Promise<ChatMessage[]> {
  const result =
    await request<ListMessagesResponse>(
      `/chat/conversations/${conversationId}/messages`
    );

  return result.data;
}
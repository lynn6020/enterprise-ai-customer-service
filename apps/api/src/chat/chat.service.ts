import {
  Inject,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { ChatRepository } from "./chat.repository.js";
import type {
  Conversation,
  ChatMessage
} from "./chat.types.js";

@Injectable()
export class ChatService {
  constructor(
    @Inject(ChatRepository)
    private readonly chatRepository: ChatRepository
  ) {}

  async createConversation(
    tenantId: string,
    userId: string,
    title: string
  ): Promise<Conversation> {
    return this.chatRepository.createConversation(
      tenantId,
      userId,
      title
    );
  }

  async listConversations(
    tenantId: string,
    userId: string
  ): Promise<Conversation[]> {
    return this.chatRepository.listConversations(
      tenantId,
      userId
    );
  }

  async getMessages(
    tenantId: string,
    conversationId: string
  ): Promise<ChatMessage[]> {
    await this.ensureConversation(tenantId, conversationId);

    return this.chatRepository.listMessages(
      tenantId,
      conversationId
    );
  }

  async ensureConversation(
    tenantId: string,
    conversationId: string
  ): Promise<void> {
    const conversation = await this.chatRepository.findConversation(
      tenantId,
      conversationId
    );

    if (!conversation) {
      throw new NotFoundException("会话不存在");
    }
  }

  async saveUserMessage(
    tenantId: string,
    conversationId: string,
    content: string
  ): Promise<ChatMessage> {
    await this.ensureConversation(tenantId, conversationId);

    return this.chatRepository.createMessage({
      tenantId,
      conversationId,
      role: "user",
      content
    });
  }

  async saveAssistantMessage(
    tenantId: string,
    conversationId: string,
    content: string
  ): Promise<ChatMessage> {
    return this.chatRepository.createMessage({
      tenantId,
      conversationId,
      role: "assistant",
      content
    });
  }
}
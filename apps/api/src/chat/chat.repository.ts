import { Inject, Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { DatabaseService } from "@enterprise/database";
import type {
  Conversation,
  ChatMessage,
  CreateMessageInput
} from "./chat.types.js";

@Injectable()
export class ChatRepository {
  constructor(
    @Inject(DatabaseService)
    private readonly database: DatabaseService
  ) {}

  async createConversation(
    tenantId: string,
    userId: string,
    title: string
  ): Promise<Conversation> {
    const id = randomUUID();

    const result = await this.database.query<Conversation>(
      `
      INSERT INTO ecs_conversations (
        id,
        tenant_id,
        user_id,
        title,
        status,
        created_at,
        updated_at
      )
      VALUES ($1, $2, $3, $4, 'active', NOW(), NOW())
      RETURNING *
      `,
      [id, tenantId, userId, title]
    );

    return result.rows[0]!;
  }

  async listConversations(
    tenantId: string,
    userId: string
  ): Promise<Conversation[]> {
    const result = await this.database.query<Conversation>(
      `
      SELECT *
      FROM ecs_conversations
      WHERE tenant_id = $1 AND user_id = $2
      ORDER BY updated_at DESC
      `,
      [tenantId, userId]
    );

    return result.rows;
  }

  async findConversation(
    tenantId: string,
    conversationId: string
  ): Promise<Conversation | null> {
    const result = await this.database.query<Conversation>(
      `
      SELECT *
      FROM ecs_conversations
      WHERE tenant_id = $1 AND id = $2
      LIMIT 1
      `,
      [tenantId, conversationId]
    );

    return result.rows[0] ?? null;
  }

  async listMessages(
    tenantId: string,
    conversationId: string
  ): Promise<ChatMessage[]> {
    const result = await this.database.query<ChatMessage>(
      `
      SELECT *
      FROM ecs_messages
      WHERE tenant_id = $1 AND conversation_id = $2
      ORDER BY created_at ASC
      `,
      [tenantId, conversationId]
    );

    return result.rows;
  }

  async createMessage(
    input: CreateMessageInput
  ): Promise<ChatMessage> {
    const id = randomUUID();

    const result = await this.database.query<ChatMessage>(
      `
      INSERT INTO ecs_messages (
        id,
        tenant_id,
        conversation_id,
        role,
        content,
        metadata,
        created_at
      )
      VALUES ($1, $2, $3, $4, $5, $6::jsonb, NOW())
      RETURNING *
      `,
      [
        id,
        input.tenantId,
        input.conversationId,
        input.role,
        input.content,
        JSON.stringify(input.metadata ?? {})
      ]
    );

    await this.database.query(
      `
      UPDATE ecs_conversations
      SET updated_at = NOW()
      WHERE tenant_id = $1 AND id = $2
      `,
      [input.tenantId, input.conversationId]
    );

    return result.rows[0]!;
  }
}
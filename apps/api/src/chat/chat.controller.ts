import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Req,
  Res,
  UseGuards
} from "@nestjs/common";
import type {
  Request,
  Response
} from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { CurrentUser } from "../auth/current-user.decorator.js";
import type { AuthContext } from "../auth/auth.types.js";
import { CreateConversationDto } from "./dto/create-conversation.dto.js";
import { SendMessageDto } from "./dto/send-message.dto.js";
import { ChatService } from "./chat.service.js";
import { randomUUID } from "node:crypto";

@Controller("chat")
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(
    @Inject(ChatService)
    private readonly chatService: ChatService
  ) {}

  @Post("conversations")
  async createConversation(
    @CurrentUser() user: AuthContext,
    @Body() dto: CreateConversationDto
  ) {
    const conversation = await this.chatService.createConversation(
      user.tenantId,
      user.userId,
      dto.title
    );

    return {
      success: true,
      data: conversation
    };
  }

  @Get("conversations")
  async listConversations(
    @CurrentUser() user: AuthContext
  ) {
    const conversations = await this.chatService.listConversations(
      user.tenantId,
      user.userId
    );

    return {
      success: true,
      data: conversations
    };
  }

  @Get("conversations/:conversationId/messages")
  async getMessages(
    @CurrentUser() user: AuthContext,
    @Param("conversationId") conversationId: string
  ) {
    const messages = await this.chatService.getMessages(
      user.tenantId,
      conversationId
    );

    return {
      success: true,
      data: messages
    };
  }

  @Post("conversations/:conversationId/messages/stream")
  async sendMessage(
    @CurrentUser() user: AuthContext,
    @Param("conversationId") conversationId: string,
    @Body() dto: SendMessageDto,
    @Req() req: Request,
    @Res() res: Response
  ) {
    await this.chatService.saveUserMessage(
      user.tenantId,
      conversationId,
      dto.content
    );

    res.status(200);
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();

    const writeEvent = (
      event: string,
      data: Record<string, unknown>
    ) => {
      if (res.writableEnded || res.destroyed) {
        return false;
      }

      return res.write(
        `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
      );
    };

    let fullAnswer = "";

    try {
      writeEvent("message_start", {
        conversationId,
        messageId: randomUUID()
      });

      const chunks = [
        "你好，",
        "我是企业智能客服。",
        "目前这是一条 Mock 回复，",
        "下一阶段会接入真正的 Agent 系统。"
      ];

      for (const chunk of chunks) {
        if (req.aborted || res.destroyed) {
          return;
        }

        await new Promise(resolve => setTimeout(resolve, 300));

        if (req.aborted || res.destroyed) {
          return;
        }

        fullAnswer += chunk;

        const canContinue = writeEvent("token", {
          content: chunk
        });

        if (!canContinue) {
          return;
        }
      }

      await this.chatService.saveAssistantMessage(
        user.tenantId,
        conversationId,
        fullAnswer
      );

      writeEvent("message_end", {
        content: fullAnswer
      });

      res.end();
    } catch (error) {
      writeEvent("error", {
        message: "AI 回复生成失败"
      });

      if (!res.writableEnded) {
        res.end();
      }
    }
  }
}
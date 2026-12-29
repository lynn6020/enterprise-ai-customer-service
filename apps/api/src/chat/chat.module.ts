import { Module } from "@nestjs/common";
import { ChatController } from "./chat.controller.js";
import { ChatService } from "./chat.service.js";
import { ChatRepository } from "./chat.repository.js";

@Module({
  controllers: [ChatController],
  providers: [
    ChatRepository,
    ChatService
  ]
})
export class ChatModule {}
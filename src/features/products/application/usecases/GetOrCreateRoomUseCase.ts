import { ChatError } from "@shared/domain/errors/AppError";
import { Room } from "@features/chat/domain/entities/Message";
import { IChatRepository } from "@features/chat/domain/repositories/IChatRepository";

export class GetOrCreateRoomUseCase {
  constructor(private readonly chatRepo: IChatRepository) {}

  async execute(productId: string, sellerId: string, clientId: string): Promise<Room> {
    if (!productId || !sellerId || !clientId) {
      throw new ChatError("Faltan datos para crear la sala");
    }
    const existing = await this.chatRepo.getRoomByProduct(productId, clientId);
    if (existing) return existing;
    return this.chatRepo.createRoom(productId, sellerId, clientId);
  }
}
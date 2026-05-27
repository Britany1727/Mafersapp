import { ChatError } from "../../../../shared/domain/errors/AppError";
import {Room} from "../../domain/entities/Message"
import { IChatRepository } from "../../domain/repositories/IChatRepository";

export class CreateRoomUseCase{
    constructor(private readonly chatRepo: IChatRepository){}
        async execute(productId: string, sellerId: string, clientId: string):Promise<Room>{
            if(!productId || !sellerId || !clientId) throw new ChatError("Faltan datos para crear la sala");
            return this.chatRepo.createRoom(productId, sellerId, clientId);
        }
}
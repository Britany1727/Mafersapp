import { Message, Room } from "../entities/Message";

export interface IChatRepository {
    getRooms(): Promise<Room[]>;
    createRoom(name: string, userId: string): Promise<Room>;
    getMessages(roomId: string): Promise<Message[]>;
    sendMessage(
        roomId: string,
        userId: string,
        content: string,
        imageUrl?: string, // Parámetro opcional para la URL de la imagen
    ): Promise<Message>;
    // El método de uploadImage ahora devuelve una URL en lugar de un objeto con metadata
    uploadImage(uri: string, userId: string): Promise<string>; 
    //Devuelve la función de unsubscribe, compatible con el return de useEffect
    subscribeToRoom(
        roomId: string,
        onMessage: (msg: Message) => void,
    ): () => void;
}
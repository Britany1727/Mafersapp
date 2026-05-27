export interface Message {
    id: string;
    roomId: string;
    userId: string;
    content: string;
    createdAt: Date;
    imageUrl?: string; // Nuevo campo para la URL de la imagen
    authorUsername?: string; //Desnormalización controlada para la UI
}

export interface Room {
    id: string;
    name: string;
    createdBy: string;
    createdAt: Date;
}
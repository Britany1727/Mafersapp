export interface Message {
  id: string;
  roomId: string;
  userId: string;
  content: string;
  imageUrl?: string;
  createdAt: Date;
  authorUsername?: string;
}

export interface Room {
  id: string;
  productId: string;       // antes: no existía — ahora la sala pertenece a un producto
  productName?: string;    // antes: name — el nombre del producto es el nombre de la sala
  sellerId: string;        // antes: createdBy — el vendedor crea/posee la sala
  clientId: string;        // nuevo — el cliente que consulta
  clientUsername?: string; // nuevo — username del cliente (join con profiles)
  createdAt: Date;
}
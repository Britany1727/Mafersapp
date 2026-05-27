import { supabase } from "@shared/infrastructure/supabase/client";
import { Message, Room } from "@features/chat/domain/entities/Message";
import { IChatRepository } from "@features/chat/domain/repositories/IChatRepository";
import {ChatError} from "@shared/domain/errors/AppError";

export class SupabaseChatRepository implements IChatRepository {

  async getRooms(): Promise<Room[]> {
    const { data, error } = await supabase
      .from('rooms').select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []).map(this.mapRoom);
  }

  async createRoom(name: string, userId: string): Promise<Room> {
    const { data, error } = await supabase
      .from('rooms').insert({ name, created_by: userId })
      .select().single();
    if (error) throw error;
    return this.mapRoom(data);
  }

  async getMessages(roomId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      // ↓ agrega image_url al select
      .select('id, room_id, user_id, content, image_url, created_at, profiles(username)')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })
      .limit(50);
    if (error) throw error;
    return (data ?? []).map(this.mapMessage);
  }

  // ↓ acepta imageUrl opcional
  async sendMessage(
    roomId: string,
    userId: string,
    content: string,
    imageUrl?: string,
  ): Promise<Message> {
    const { data, error } = await supabase
      .from('messages')
      // ↓ incluye image_url en el insert y en el select de retorno
      .insert({ room_id: roomId, user_id: userId, content, image_url: imageUrl ?? null })
      .select('id, room_id, user_id, content, image_url, created_at, profiles(username)')
      .single();
    if (error) throw error;
    return this.mapMessage(data);
  }

  // Nuevo método para subir imagen, devuelve la URL pública de la imagen subida
  async uploadImage(uri: string, userId: string): Promise<string> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new ChatError('No hay sesión activa');
 // El nombre del archivo incluye el userId para organizar por usuario, y un timestamp para evitar colisiones
  const fileName = `${userId}/${Date.now()}.jpg`;
  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL; // tu variable de entorno
  const uploadUrl = `${supabaseUrl}/storage/v1/object/chat-images/${fileName}`;
  // Primero obtenemos el blob de la URI local (puede ser un archivo local o una imagen capturada con la cámara)
  const response = await fetch(uri);
  const blob = await response.blob();
  // Validación de tamaño (5MB máximo)
  const uploadResponse = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
      'Content-Type': 'image/jpeg',
      'x-upsert': 'false',
    },
    body: blob,
  });

  if (!uploadResponse.ok) {
    const errText = await uploadResponse.text();
    console.log('❌ Upload HTTP error:', uploadResponse.status, errText);
    throw new ChatError(`Error al subir imagen: ${uploadResponse.status}`);
  }

  return `${supabaseUrl}/storage/v1/object/public/chat-images/${fileName}`;
}


  subscribeToRoom(roomId: string, onMessage: (msg: Message) => void): () => void {
    const channel = supabase
      .channel(`room:${roomId}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public',
        table: 'messages', filter: `room_id=eq.${roomId}`,
      },
        async (payload) => {
          const { data: profile } = await supabase
            .from('profiles').select('username')
            .eq('id', payload.new.user_id).single();
          onMessage({
            id:             payload.new.id,
            roomId:         payload.new.room_id,
            userId:         payload.new.user_id,
            content:        payload.new.content,
            imageUrl:       payload.new.image_url ?? undefined, // ← nuevo
            createdAt:      new Date(payload.new.created_at),
            authorUsername: profile?.username,
          });
        }
      ).subscribe();

    return () => { supabase.removeChannel(channel); };
  }

  private mapRoom = (raw: any): Room => ({
    id: raw.id, name: raw.name,
    createdBy: raw.created_by, createdAt: new Date(raw.created_at),
  });

  private mapMessage = (raw: any): Message => ({
    id:             raw.id,
    roomId:         raw.room_id,
    userId:         raw.user_id,
    content:        raw.content,
    imageUrl:       raw.image_url ?? undefined, // ← nuevo
    createdAt:      new Date(raw.created_at),
    authorUsername: raw.profiles?.username,
  });
}
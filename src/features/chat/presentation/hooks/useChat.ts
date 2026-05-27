import { useAuthStore } from "@features/auth/presentation/store/authStore";
import { GetMessageUseCase } from "@features/chat/application/usecases/GetMessageUseCase";
import { SendMessageUseCAse } from "@features/chat/application/usecases/SendMessageUseCase";
import { SubscribeToRoomUseCase } from "@features/chat/application/usecases/SubscribeToRoomUseCasse";
import { UploadImageUseCase } from "@features/chat/application/usecases/UploadImageUseCase";
import { Message } from "@features/chat/domain/entities/Message";
import { SupabaseChatRepository } from "@features/chat/infrastructure/repositories/SupabaseChatRepository";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

const chatRepo           = new SupabaseChatRepository();
const sendMessageUseCase = new SendMessageUseCAse(chatRepo);
const getMessagesUseCase = new GetMessageUseCase(chatRepo);
const subscribeUseCase   = new SubscribeToRoomUseCase(chatRepo);
const uploadImageUseCase = new UploadImageUseCase(chatRepo);

export function useChat(roomId: string) {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ["messages", roomId],
    queryFn: () => getMessagesUseCase.execute(roomId),
    enabled: !!user,
    staleTime: Infinity,
  });

  useEffect(() => {
    const unsubscribe = subscribeUseCase.execute(roomId, (newMsg) => {
      queryClient.setQueryData(["messages", roomId], (old: Message[] = []) => {
        const exists = old.some((m) => m.id === newMsg.id);
        return exists ? old : [...old, newMsg];
      });
    });
    return unsubscribe;
  }, [roomId]);

  // Envío de texto
  const sendMutation = useMutation({
    mutationFn: (content: string) =>
      sendMessageUseCase.execute(roomId, user!.id, content),
    onMutate: async (content) => {
      const tempMsg: Message = {
        id: `temp-${Date.now()}`,
        roomId, userId: user!.id, content,
        createdAt: new Date(), authorUsername: user!.username,
      };
      queryClient.setQueryData(["messages", roomId], (old: Message[] = []) => [...old, tempMsg]);
      return { tempMsg };
    },
    onSuccess: (realMsg, _content, context) => {
      queryClient.setQueryData(["messages", roomId], (old: Message[] = []) =>
        old.map((m) => (m.id === context?.tempMsg.id ? realMsg : m)),
      );
    },
    onError: (_err, _content, context) => {
      if (context?.tempMsg) {
        queryClient.setQueryData(["messages", roomId], (old: Message[] = []) =>
          old.filter((m) => m.id !== context.tempMsg.id),
        );
      }
    },
  });

  // Envío de imagen (sube primero, luego envía mensaje con imageUrl)
  const sendImageMutation = useMutation({
  mutationFn: async (uri: string) => {
    // console.log('📸 URI recibida:', uri);
    const imageUrl = await uploadImageUseCase.execute(uri, user!.id);
    // console.log('✅ URL subida:', imageUrl);
    const msg = await sendMessageUseCase.execute(roomId, user!.id, '', imageUrl);
    // console.log('✅ Mensaje guardado:', msg);
    return msg;
  },
  onMutate: async (uri) => {
    // console.log('⚡ onMutate ejecutado');
    // ...resto igual
  },
  onError: (err) => {
    console.log('❌ Error:', JSON.stringify(err));
  },
  // ...resto igual
});
  return {
    messages,
    sendMessage:    sendMutation.mutate,
    sendImage:      sendImageMutation.mutate,
    isLoading,
    isSending:      sendMutation.isPending,
    isUploadingImg: sendImageMutation.isPending,
  };
}
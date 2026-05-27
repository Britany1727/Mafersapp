import { GetOrCreateSellerRoomUseCase } from '@features/chat/application/usecases/GetOrCreateSellerRoomUseCase';
import { SupabaseChatRepository } from '@features/chat/infrastructure/repositories/SupabaseChatRepository';
import { useAuthStore } from '@features/auth/presentation/store/authStore';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';

const chatRepo = new SupabaseChatRepository();
const getOrCreateSellerRoom = new GetOrCreateSellerRoomUseCase(chatRepo);

export default function GeneralChatScreen() {
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        if (user.role === 'vendedor') {
          const room = await getOrCreateSellerRoom.execute(user.id);
          router.replace({
            pathname: '/(app)/chat/[roomId]',
            params: { roomId: room.id, productName: 'Chat del Vendedor' },
          });
        } else {
          router.replace('/(app)/sellers');
        }
      } catch (e: any) {
        setError(e.message);
      }
    })();
  }, [user]);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#007AFF" />
    </View>
  );
}

const styles = StyleSheet.create({
  center:  { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f7f7f7' },
  error:   { color: '#FF3B30', fontSize: 14, textAlign: 'center', paddingHorizontal: 32 },
});

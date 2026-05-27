import { useAuthStore } from '@features/auth/presentation/store/authStore';
import { GetOrCreateSellerRoomUseCase } from '@features/chat/application/usecases/GetOrCreateSellerRoomUseCase';
import { SupabaseChatRepository } from '@features/chat/infrastructure/repositories/SupabaseChatRepository';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  View, Text, Image, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, ScrollView,
} from 'react-native';

const chatRepo = new SupabaseChatRepository();
const getOrCreateSellerRoom = new GetOrCreateSellerRoomUseCase(chatRepo);

export default function ProductDetailScreen() {
  const { name, description, price, imageUrl, sellerId, sellerName } =
    useLocalSearchParams<{
      id: string; name: string; description: string; price: string;
      imageUrl?: string; sellerId: string; sellerName?: string;
    }>();
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleChat = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const room = await getOrCreateSellerRoom.execute(sellerId);
      router.push({
        pathname: '/(app)/chat/[roomId]',
        params: { roomId: room.id, productName: name },
      });
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {imageUrl
        ? <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="cover" />
        : <View style={styles.imagePlaceholder}><Text style={styles.placeholderEmoji}>📦</Text></View>}

      <View style={styles.body}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.price}>${parseFloat(price).toFixed(2)}</Text>
        {sellerName && <Text style={styles.seller}>Vendido por: {sellerName}</Text>}
        <Text style={styles.desc}>{description}</Text>

        {user?.role === 'cliente' && (
          <TouchableOpacity style={styles.chatBtn} onPress={handleChat} disabled={loading}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.chatBtnText}>💬 Preguntar al vendedor</Text>}
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:        { flexGrow: 1, backgroundColor: '#fff' },
  image:            { width: '100%', height: 280 },
  imagePlaceholder: { width: '100%', height: 280, backgroundColor: '#EBF4FF', justifyContent: 'center', alignItems: 'center' },
  placeholderEmoji: { fontSize: 64 },
  body:             { padding: 20 },
  name:             { fontSize: 24, fontWeight: '700', color: '#111', marginBottom: 8 },
  price:            { fontSize: 28, fontWeight: '800', color: '#007AFF', marginBottom: 8 },
  seller:           { fontSize: 14, color: '#888', marginBottom: 16 },
  desc:             { fontSize: 15, color: '#444', lineHeight: 22, marginBottom: 24 },
  chatBtn:          { backgroundColor: '#007AFF', borderRadius: 14, padding: 16, alignItems: 'center' },
  chatBtnText:      { color: '#fff', fontWeight: '700', fontSize: 16 },
});

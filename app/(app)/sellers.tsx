import { GetOrCreateSellerRoomUseCase } from '@features/chat/application/usecases/GetOrCreateSellerRoomUseCase';
import { SupabaseChatRepository } from '@features/chat/infrastructure/repositories/SupabaseChatRepository';
import { supabase } from '@shared/infrastructure/supabase/client';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
} from 'react-native';

const chatRepo = new SupabaseChatRepository();
const getOrCreateSellerRoom = new GetOrCreateSellerRoomUseCase(chatRepo);

interface Seller {
  id: string; username: string; avatar_url?: string;
}

export default function SellersScreen() {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, avatar_url')
        .eq('role', 'vendedor');
      if (error) {
        Alert.alert('Error', error.message);
      } else {
        setSellers(data ?? []);
      }
      setLoading(false);
    })();
  }, []);

  const handleSellerPress = async (sellerId: string) => {
    setJoining(sellerId);
    try {
      const room = await getOrCreateSellerRoom.execute(sellerId);
      router.replace({
        pathname: '/(app)/chat/[roomId]',
        params: { roomId: room.id },
      });
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setJoining(null);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Selecciona un vendedor</Text>
      <FlatList
        data={sellers}
        keyExtractor={(s) => s.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => handleSellerPress(item.id)}
            disabled={joining === item.id}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {item.username?.charAt(0).toUpperCase() || '?'}
              </Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.name}>{item.username}</Text>
              <Text style={styles.sub}>🏪 Vendedor</Text>
            </View>
            {joining === item.id
              ? <ActivityIndicator size="small" color="#007AFF" />
              : <Text style={styles.arrow}>›</Text>}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>No hay vendedores disponibles</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f7f7f7' },
  center:    { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f7f7f7' },
  title:     { fontSize: 18, fontWeight: '700', color: '#111', padding: 20, paddingBottom: 8 },
  list:      { paddingHorizontal: 16, paddingBottom: 24 },
  card:      { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  avatar:    { width: 44, height: 44, borderRadius: 22, backgroundColor: '#007AFF', justifyContent: 'center', alignItems: 'center' },
  avatarText:{ color: '#fff', fontSize: 18, fontWeight: '700' },
  info:      { flex: 1, marginLeft: 12 },
  name:      { fontSize: 16, fontWeight: '600', color: '#111' },
  sub:       { fontSize: 13, color: '#888', marginTop: 2 },
  arrow:     { fontSize: 24, color: '#ccc' },
  empty:     { textAlign: 'center', color: '#aaa', marginTop: 60, fontSize: 15 },
});

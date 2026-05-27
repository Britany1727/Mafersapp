import { useAuth } from '@features/auth/presentation/hooks/useAuth';
import { useProducts } from '@features/products/presentation/hooks/useProducts';
import { Product } from '@features/products/domain/entities/Product';
import { useRouter } from 'expo-router';
import {
  View, Text, Image, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from 'react-native';

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const { products, isLoading } = useProducts();
  const router = useRouter();

  const handleProductPress = (product: Product) => {
    router.push({
      pathname: '/(app)/product/[id]',
      params: {
        id: product.id, name: product.name,
        description: product.description, price: String(product.price),
        imageUrl: product.imageUrl ?? '', sellerId: product.sellerId,
        sellerName: product.sellerName ?? '',
      },
    });
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity style={styles.card} onPress={() => handleProductPress(item)}>
      {item.imageUrl
        ? <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
        : <View style={styles.cardImagePlaceholder}><Text style={styles.cardEmoji}>📦</Text></View>}
      <View style={styles.cardBody}>
        <Text style={styles.cardName}>{item.name}</Text>
        <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
        <Text style={styles.cardPrice}>${item.price.toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hola, {user?.username} 👋</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>
              {user?.role === 'vendedor' ? '🏪 Vendedor' : '🛍️ Cliente'}
            </Text>
          </View>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Salir</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>
        {user?.role === 'vendedor' ? 'Mis productos' : 'Productos disponibles'}
      </Text>

      {user?.role === 'vendedor' && (
        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => router.push({ pathname: '/(app)/create-product' })}
        >
          <Text style={styles.createBtnText}>+ Nuevo producto</Text>
        </TouchableOpacity>
      )}

      {isLoading
        ? <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 40 }} />
        : (
          <FlatList
            data={user?.role === 'vendedor'
              ? products.filter(p => p.sellerId === user.id)
              : products
            }
            keyExtractor={(p) => p.id}
            renderItem={renderProduct}
            contentContainerStyle={{ padding: 16, gap: 14 }}
            ListEmptyComponent={
              <Text style={styles.empty}>
                {user?.role === 'vendedor'
                  ? 'No tienes productos aún'
                  : 'No hay productos disponibles'}
              </Text>
            }
          />
        )
      }

      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.8}
        onPress={() => router.push({ pathname: '/(app)/general-chat' })}
      >
        <Text style={styles.fabIcon}>💬</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container:           { flex: 1, backgroundColor: '#f7f7f7' },
  header:              { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 60, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#eee' },
  greeting:            { fontSize: 18, fontWeight: '700', color: '#111' },
  roleBadge:           { marginTop: 4, backgroundColor: '#EBF4FF', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start' },
  roleBadgeText:       { fontSize: 12, color: '#007AFF', fontWeight: '600' },
  logoutBtn:           { backgroundColor: '#FF3B30', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  logoutText:          { color: '#fff', fontWeight: '600', fontSize: 13 },
  sectionTitle:        { fontSize: 16, fontWeight: '600', color: '#555', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 4 },
  card:                { backgroundColor: '#fff', borderRadius: 16, flexDirection: 'row', overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  cardImage:           { width: 90, height: 90, resizeMode: 'cover' },
  cardImagePlaceholder:{ width: 90, height: 90, backgroundColor: '#EBF4FF', justifyContent: 'center', alignItems: 'center' },
  cardEmoji:           { fontSize: 32 },
  cardBody:            { flex: 1, padding: 14 },
  cardName:            { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 4 },
  cardDesc:            { fontSize: 13, color: '#888', marginBottom: 8 },
  cardPrice:           { fontSize: 18, fontWeight: '800', color: '#007AFF', marginBottom: 6 },
  empty:               { textAlign: 'center', color: '#aaa', marginTop: 60, fontSize: 15 },
  createBtn:           { backgroundColor: '#34C759', marginHorizontal: 16, marginTop: 12, borderRadius: 12, padding: 14, alignItems: 'center' },
  createBtnText:       { color: '#fff', fontWeight: '700', fontSize: 15 },
  fab:                 { position: 'absolute', bottom: 24, right: 24, backgroundColor: '#007AFF', width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', elevation: 6, shadowColor: '#007AFF', shadowOpacity: 0.4, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  fabIcon:             { fontSize: 24 },
});
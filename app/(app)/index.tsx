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
  const { products, isLoading, error } = useProducts();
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
        : (
          <View style={styles.cardImagePlaceholder}>
            <Text style={styles.cardEmoji}>📦</Text>
          </View>
        )}
      <View style={styles.heartBtn}>
        <Text style={{ fontSize: 11, color: '#b3006a' }}>♡</Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardCategory}>PRODUCTO</Text>
        <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
        <Text style={styles.cardPrice}>${item.price.toFixed(2)}</Text>
      </View>
    </TouchableOpacity>
  );

  const filteredProducts = user?.role === 'vendedor'
    ? products.filter(p => p.sellerId === user.id)
    : products;

  return (
    <View style={styles.container}>
      {/* Header siempre visible */}
      <View style={styles.header}>
        <Text style={styles.headerBrand}>{"Mafer's"}</Text>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Salir</Text>
        </TouchableOpacity>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>Error al cargar: {error.message}</Text>
        </View>
      )}

      {isLoading
        ? <ActivityIndicator size="large" color="#b3006a" style={{ marginTop: 80 }} />
        : (
          <FlatList<Product>
            data={filteredProducts}
            keyExtractor={(p) => p.id}
            numColumns={2}
            columnWrapperStyle={styles.columnWrapper}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={renderProduct}
            ListHeaderComponent={() => (
              <View>
                <View style={styles.heroSection}>
                  <View style={styles.catalogBadge}>
                    <Text style={styles.catalogBadgeText}>
                      {user?.role === 'vendedor' ? 'MIS PRODUCTOS' : 'CATÁLOGO 2026'}
                    </Text>
                  </View>
                  <Text style={styles.heroTitle}>Detalles para toda ocasión</Text>
                  <Text style={styles.heroSub}>
                    Hola, {user?.username} 👋 — Bienvenida a nuestra colección
                  </Text>
                  <View style={styles.roleBadge}>
                    <Text style={styles.roleBadgeText}>
                      {user?.role === 'vendedor' ? '🏪 Vendedor' : '🛍️ Cliente'}
                    </Text>
                  </View>
                </View>
                {user?.role === 'vendedor' && (
                  <TouchableOpacity
                    style={styles.createBtn}
                    onPress={() => router.push({ pathname: '/(app)/create-product' })}
                  >
                    <Text style={styles.createBtnText}>+ Nuevo producto</Text>
                  </TouchableOpacity>
                )}
                <View style={styles.promoBanner}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.promoTitle}>¿Diseño Personalizado?</Text>
                    <Text style={styles.promoSub}>Hablemos de tu próximo detalle</Text>
                    <TouchableOpacity
                      style={styles.promoBtn}
                      onPress={() => router.push({ pathname: '/(app)/general-chat' })}
                    >
                      <Text style={styles.promoBtnText}>Consultar</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={{ fontSize: 42 }}>💐</Text>
                </View>
                <Text style={styles.sectionTitle}>
                  {user?.role === 'vendedor' ? 'Mis productos' : 'Productos disponibles'}
                </Text>
              </View>
            )}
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
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: '#f9f9ff' },
  listContent:      { paddingBottom: 100 },
  columnWrapper:    { paddingHorizontal: 16, gap: 12 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1, borderColor: '#f0e4ea',
  },
  headerBrand:      { fontSize: 18, fontWeight: '700', color: '#b3006a' },
  logoutBtn: {
    borderWidth: 1, borderColor: '#e3bdc8',
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6,
  },
  logoutText:       { color: '#b3006a', fontWeight: '600', fontSize: 13 },
  heroSection: {
    alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 28, paddingBottom: 20,
  },
  catalogBadge: {
    backgroundColor: '#ffd9e4', borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 6, marginBottom: 12,
  },
  catalogBadgeText: { fontSize: 12, fontWeight: '700', color: '#b3006a', letterSpacing: 0.8 },
  heroTitle: {
    fontSize: 28, fontWeight: '800', color: '#151c27',
    textAlign: 'center', letterSpacing: -0.5,
  },
  heroSub: {
    fontSize: 14, color: '#5f5e5e',
    textAlign: 'center', marginTop: 8, lineHeight: 20,
  },
  roleBadge: {
    marginTop: 12, backgroundColor: '#fff0f6',
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4,
    borderWidth: 1, borderColor: '#e3bdc8',
  },
  roleBadgeText:    { fontSize: 12, color: '#b3006a', fontWeight: '600' },
  createBtn: {
    backgroundColor: '#b3006a',
    marginHorizontal: 16, marginBottom: 16,
    borderRadius: 12, padding: 14, alignItems: 'center',
  },
  createBtnText:    { color: '#fff', fontWeight: '700', fontSize: 15 },
  promoBanner: {
    backgroundColor: '#e00086',
    marginHorizontal: 16, marginBottom: 20,
    borderRadius: 16, padding: 20,
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  promoTitle:       { fontSize: 17, fontWeight: '800', color: '#fff', marginBottom: 4 },
  promoSub:         { fontSize: 12, color: 'rgba(255,255,255,0.85)', marginBottom: 12 },
  promoBtn: {
    backgroundColor: '#fff', borderRadius: 20,
    paddingHorizontal: 16, paddingVertical: 7, alignSelf: 'flex-start',
  },
  promoBtnText:     { color: '#b3006a', fontWeight: '700', fontSize: 13 },
  sectionTitle: {
    fontSize: 15, fontWeight: '700', color: '#151c27',
    paddingHorizontal: 16, marginBottom: 12,
  },
  card: {
    flex: 1, backgroundColor: '#fff',
    borderRadius: 14, overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1, borderColor: '#f0e4ea',
  },
  cardImage:            { width: '100%', height: 140, resizeMode: 'cover' },
  cardImagePlaceholder: {
    width: '100%', height: 140,
    backgroundColor: '#fff0f6',
    justifyContent: 'center', alignItems: 'center',
  },
  cardEmoji:        { fontSize: 36 },
  heartBtn: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: '#fff', borderRadius: 20,
    width: 28, height: 28,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#e3bdc8',
  },
  cardBody:         { padding: 10 },
  cardCategory: {
    fontSize: 10, fontWeight: '700', color: '#b3006a',
    letterSpacing: 0.8, marginBottom: 2,
  },
  cardName:         { fontSize: 13, fontWeight: '700', color: '#151c27', marginBottom: 4 },
  cardDesc:         { fontSize: 11, color: '#8f6e79', marginBottom: 6 },
  cardPrice:        { fontSize: 15, fontWeight: '800', color: '#b3006a' },
  empty:            { textAlign: 'center', color: '#aaa', marginTop: 60, fontSize: 15 },
  errorBanner: {
    backgroundColor: '#ffdad6', padding: 12, marginHorizontal: 16, borderRadius: 8, marginTop: 8,
  },
  errorBannerText:  { color: '#93000a', fontSize: 13, textAlign: 'center' },
  fab: {
    position: 'absolute', bottom: 28, right: 20,
    backgroundColor: '#b3006a', width: 52, height: 52,
    borderRadius: 26, justifyContent: 'center', alignItems: 'center',
    elevation: 6, shadowColor: '#b3006a',
    shadowOpacity: 0.4, shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  fabIcon:          { fontSize: 28, color: '#fff', fontWeight: '300', lineHeight: 32 },
});

import { useAuthStore } from '@features/auth/presentation/store/authStore';
import { CreateProductUseCase } from '@features/products/application/usecases/CreateProductUseCase';
import { SupabaseProductRepository } from '@features/products/infrastructure/repositories/SupabaseProductRepository';
import { supabase } from '@shared/infrastructure/supabase/client';
import * as ImagePicker from 'expo-image-picker';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, ScrollView, Image,
} from 'react-native';

const productRepo = new SupabaseProductRepository();
const createProduct = new CreateProductUseCase(productRepo);

export default function CreateProductScreen() {
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [loading, setLoading] = useState(false);

  const pickImage = () => {
    Alert.alert('Foto del producto', 'Elige una opción', [
      {
        text: 'Cámara',
        onPress: async () => {
          const perm = await ImagePicker.requestCameraPermissionsAsync();
          if (!perm.granted) { Alert.alert('Permiso denegado'); return; }
          const result = await ImagePicker.launchCameraAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
          if (!result.canceled) setImageUri(result.assets[0].uri);
        },
      },
      {
        text: 'Galería',
        onPress: async () => {
          const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (!perm.granted) { Alert.alert('Permiso denegado'); return; }
          const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
          if (!result.canceled) setImageUri(result.assets[0].uri);
        },
      },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const uploadImage = async (uri: string): Promise<string> => {
    const extMatch = uri.match(/\.(\w+)(?:\?\w+=.*)?$/);
    const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
    const fileName = `products/${user!.id}/${Date.now()}.${ext}`;

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('No hay sesión activa');

    const formData = new FormData();
    formData.append('file', {
      uri,
      type: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
      name: `image.${ext}`,
    } as any);

    const response = await fetch(
      `${process.env.EXPO_PUBLIC_SUPABASE_URL}/storage/v1/object/chat-images/${fileName}`,
      {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${session.access_token}` },
        body: formData as any,
      },
    );
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Error al subir imagen: ${text}`);
    }

    const { data: { publicUrl } } = supabase.storage
      .from('chat-images')
      .getPublicUrl(fileName);
    return publicUrl;
  };

  const handleCreate = async () => {
    if (!user) return;
    if (!name.trim()) { Alert.alert('Error', 'El nombre es requerido'); return; }
    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) { Alert.alert('Error', 'Ingresa un precio válido'); return; }

    setLoading(true);
    try {
      let imageUrl: string | undefined;
      if (imageUri) {
        setUploadingImg(true);
        imageUrl = await uploadImage(imageUri);
      }
      await createProduct.execute(name, description, priceNum, user.id, imageUrl);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      router.back();
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'No se pudo crear el producto');
    } finally {
      setUploadingImg(false);
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Nuevo producto</Text>

      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {imageUri
          ? <Image source={{ uri: imageUri }} style={styles.imagePreview} />
          : <Text style={styles.imagePlaceholder}>📷 Agregar foto</Text>}
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        placeholder="Nombre del producto"
        value={name}
        onChangeText={setName}
        placeholderTextColor="#888"
      />
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Descripción"
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={3}
        placeholderTextColor="#888"
      />
      {/* Color de texto */}
      <TextInput
        style={styles.input}
        placeholder="Precio"
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
        placeholderTextColor="#888"
      />

      <TouchableOpacity style={styles.btn} onPress={handleCreate} disabled={loading || uploadingImg}>
        {loading || uploadingImg
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.btnText}>Crear producto</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:       { flexGrow: 1, padding: 24, backgroundColor: '#fff' },
  title:           { fontSize: 24, fontWeight: '700', marginBottom: 24, color: '#111' },
  imagePicker:     { width: '100%', height: 180, borderRadius: 14, backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center', marginBottom: 16, overflow: 'hidden' },
  imagePreview:    { width: '100%', height: '100%', resizeMode: 'cover' },
  imagePlaceholder:{ fontSize: 16, color: '#888' },
  input:           { borderWidth: 1, borderColor: '#db2f2f11', borderRadius: 12, padding: 14, marginBottom: 14, fontSize: 15, color: '#111' },
  textArea:        { minHeight: 80, textAlignVertical: 'top' },
  btn:             { backgroundColor: '#007AFF', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8 },
  btnText:         { color: '#fff', fontWeight: '700', fontSize: 16 },
});

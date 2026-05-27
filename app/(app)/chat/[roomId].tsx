import { useAuthStore } from '@features/auth/presentation/store/authStore';
import { Message } from '@features/chat/domain/entities/Message';
import { useChat } from '@features/chat/presentation/hooks/useChat';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, FlatList, Image,
  KeyboardAvoidingView, Platform, StyleSheet,
  Text, TextInput, TouchableOpacity, View,
} from 'react-native';

export default function ChatScreen() {
  const { roomId, productName } = useLocalSearchParams<{ roomId: string; productName: string }>();
  const { messages, sendMessage, sendImage, isLoading, isUploadingImg, unreadCount, clearUnread } = useChat(roomId);
  const user = useAuthStore((s) => s.user);
  const router = useRouter();
  const [input, setInput] = useState('');
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (messages.length > 0) listRef.current?.scrollToEnd({ animated: true });
  }, [messages.length]);

  const handleSend = useCallback(() => {
    if (!input.trim()) return;
    sendMessage(input.trim());
    setInput('');
  }, [input, sendMessage]);

  const handlePickImage = useCallback(async () => {
  Alert.alert("Enviar imagen", "Elige una opción", [
    {
      text: "Cámara",
      onPress: async () => {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          Alert.alert("Permiso denegado", "Se necesita acceso a la cámara.");
          return;
        }
        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
        });
        if (!result.canceled) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          sendImage(result.assets[0].uri);
        }
      },
    },
    {
      text: "Galería",
      onPress: async () => {

        // Solicitar permiso para acceder a la galería
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          Alert.alert("Permiso denegado", "Se necesita acceso a la galería.");
          return;
        }
        // Abrir el selector de imágenes
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
        });
        // Si el usuario seleccionó una imagen, enviarla
        if (!result.canceled) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          sendImage(result.assets[0].uri);
        }
      },
    },
    { text: "Cancelar", style: "cancel" },
  ]);
}, [sendImage]);


  const renderMsg = ({ item }: { item: Message }) => {
    const isOwn = item.userId === user?.id;
    const isVendedor = user?.role === 'vendedor';
    return (
      <View style={[styles.row, isOwn && styles.rowOwn]}>
        {!isOwn && (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {isVendedor ? '🛍️' : '🏪'}
            </Text>
          </View>
        )}
        <View style={[styles.bubble, isOwn ? styles.own : styles.other]}>
          {!isOwn && <Text style={styles.author}>{item.authorUsername}</Text>}
          {item.imageUrl
            ? <Image source={{ uri: item.imageUrl }} style={styles.chatImage} resizeMode="cover" />
            : <Text style={[styles.text, isOwn && styles.textOwn]}>{item.content}</Text>
          }
          <Text style={[styles.time, isOwn && styles.timeOwn]}>
            {item.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 120}
    >
      {/* Header con producto */}
      <View style={styles.chatHeader}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <View style={styles.chatHeaderInfo}>
          <Text style={styles.chatHeaderTitle} numberOfLines={1}>
            📦 {productName ?? 'Producto'}
          </Text>
          <Text style={styles.chatHeaderSub}>
            {user?.role === 'cliente' ? 'Chateando con el vendedor' : 'Chateando con el cliente'}
          </Text>
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={renderMsg}
        contentContainerStyle={{ padding: 12 }}
        ListEmptyComponent={
          <Text style={styles.emptyChat}>
            {user?.role === 'cliente'
              ? '¡Hola! Pregunta lo que quieras sobre el producto 👇'
              : 'Esperando preguntas del cliente...'}
          </Text>
        }
      />

      {unreadCount > 0 && (
        <TouchableOpacity
          style={styles.unreadBadge}
          onPress={() => { listRef.current?.scrollToEnd({ animated: true }); clearUnread(); }}
        >
          <Text style={styles.unreadText}>
            {unreadCount} mensaje{unreadCount > 1 ? 's' : ''} nuevo{unreadCount > 1 ? 's' : ''} ↓
          </Text>
        </TouchableOpacity>
      )}

      {isUploadingImg && (
        <View style={styles.uploadingBar}>
          <ActivityIndicator size="small" color="#fff" />
          <Text style={styles.uploadingText}>Subiendo imagen...</Text>
        </View>
      )}

      <View style={styles.inputRow}>
        <TouchableOpacity style={styles.attachBtn} onPress={handlePickImage} disabled={isUploadingImg}>
          <Text style={styles.attachIcon}>📎</Text>
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder={user?.role === 'cliente' ? '¿Tienes alguna pregunta?' : 'Responde al cliente...'}
          multiline
          maxLength={500}
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
          <Text style={styles.sendIcon}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: '#f5f5f5' },
  chatHeader:      { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingTop: 52, paddingBottom: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderColor: '#eee' },
  backBtn:         { marginRight: 12 },
  backText:        { fontSize: 22, color: '#007AFF' },
  chatHeaderInfo:  { flex: 1 },
  chatHeaderTitle: { fontSize: 16, fontWeight: '700', color: '#111' },
  chatHeaderSub:   { fontSize: 12, color: '#888', marginTop: 2 },
  row:             { flexDirection: 'row', marginVertical: 4, alignItems: 'flex-end' },
  rowOwn:          { justifyContent: 'flex-end' },
  avatar:          { width: 28, height: 28, borderRadius: 14, backgroundColor: '#EBF4FF', justifyContent: 'center', alignItems: 'center', marginRight: 6 },
  avatarText:      { fontSize: 14 },
  bubble:          { maxWidth: '75%', borderRadius: 16, padding: 10 },
  own:             { backgroundColor: '#007AFF', borderBottomRightRadius: 4 },
  other:           { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e0e0e0', borderBottomLeftRadius: 4 },
  author:          { fontSize: 11, fontWeight: '600', color: '#555', marginBottom: 2 },
  text:            { fontSize: 15, color: '#000' },
  textOwn:         { color: '#fff' },
  chatImage:       { width: 200, height: 200, borderRadius: 10 },
  time:            { fontSize: 10, color: '#aaa', marginTop: 4, alignSelf: 'flex-end' },
  timeOwn:         { color: 'rgba(255,255,255,0.6)' },
  emptyChat:       { textAlign: 'center', color: '#aaa', marginTop: 60, fontSize: 14, paddingHorizontal: 32 },
  unreadBadge:     { position: 'absolute', bottom: 90, alignSelf: 'center', backgroundColor: '#007AFF', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8, elevation: 4 },
  unreadText:      { color: '#fff', fontWeight: '600', fontSize: 13 },
  uploadingBar:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#333', paddingVertical: 6, gap: 8 },
  uploadingText:   { color: '#fff', fontSize: 13 },
  inputRow:        { flexDirection: 'row', padding: 20, paddingBottom: 30, backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#e0e0e0', alignItems: 'flex-end' },
  attachBtn:       { paddingBottom: 8, paddingRight: 6 },
  attachIcon:      { fontSize: 22 },
  input:           { flex: 1, borderWidth: 1, borderColor: '#ccc', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, maxHeight: 100 },
  sendBtn:         { marginLeft: 8, backgroundColor: '#007AFF', borderRadius: 20, width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  sendIcon:        { color: '#fff', fontSize: 16 },
});
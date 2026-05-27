import { useAuthStore } from "@features/auth/presentation/store/authStore";
import { Message } from "@features/chat/domain/entities/Message";
import { useChat } from "@features/chat/presentation/hooks/useChat";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function ChatScreen() {
  const { roomId } = useLocalSearchParams<{ roomId: string }>();
  const { messages, sendMessage, sendImage, isLoading, isUploadingImg } = useChat(roomId);
  const user = useAuthStore((s) => s.user);
  const [input, setInput] = useState("");
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (messages.length > 0) listRef.current?.scrollToEnd({ animated: true });
  }, [messages.length]);

  const handleSend = useCallback(() => {
    if (!input.trim()) return;
    sendMessage(input.trim());
    setInput("");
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
    return (
      <View style={[styles.row, isOwn && styles.rowOwn]}>
        <View style={[styles.bubble, isOwn ? styles.own : styles.other]}>
          {!isOwn && <Text style={styles.author}>{item.authorUsername}</Text>}

          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.chatImage}
              resizeMode="cover"
            />
          ) : (
            <Text style={[styles.text, isOwn && styles.textOwn]}>
              {item.content}
            </Text>
          )}

          <Text style={styles.time}>
            {item.createdAt.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 120}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={renderMsg}
        contentContainerStyle={{ padding: 12 }}
      />

      {isUploadingImg && (
        <View style={styles.uploadingBar}>
          <ActivityIndicator size="small" color="#fff" />
          <Text style={styles.uploadingText}>Subiendo imagen...</Text>
        </View>
      )}

      <View style={styles.inputRow}>
        <TouchableOpacity
          style={styles.attachBtn}
          onPress={handlePickImage}
          disabled={isUploadingImg}
        >
          <Text style={styles.attachIcon}>📎</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Escribe..."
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
  container:    { flex: 1, backgroundColor: "#f5f5f5" },
  row:          { flexDirection: "row", marginVertical: 4 },
  rowOwn:       { justifyContent: "flex-end" },
  bubble:       { maxWidth: "75%", borderRadius: 12, padding: 10 },
  own:          { backgroundColor: "#007AFF" },
  other:        { backgroundColor: "#fff", borderWidth: 1, borderColor: "#e0e0e0" },
  author:       { fontSize: 11, fontWeight: "600", color: "#555", marginBottom: 2 },
  text:         { fontSize: 15, color: "#000" },
  textOwn:      { color: "#fff" },
  chatImage:    { width: 200, height: 200, borderRadius: 10 },
  time:         { fontSize: 10, color: "#aaa", marginTop: 4, alignSelf: "flex-end" },
  uploadingBar: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    backgroundColor: "#333", paddingVertical: 6, gap: 8,
  },
  uploadingText: { color: "#fff", fontSize: 13 },
  inputRow: {
    flexDirection: "row", padding: 20, paddingBottom: 30,
    backgroundColor: "#fff", borderTopWidth: 1, borderColor: "#e0e0e0",
    alignItems: "flex-end",
  },
  attachBtn:  { paddingBottom: 8, paddingRight: 6 },
  attachIcon: { fontSize: 22 },
  input: {
    flex: 1, borderWidth: 1, borderColor: "#ccc", borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 8, maxHeight: 100,
  },
  sendBtn: {
    marginLeft: 8, backgroundColor: "#007AFF", borderRadius: 20,
    width: 40, height: 40, justifyContent: "center", alignItems: "center",
  },
  sendIcon: { color: "#fff", fontSize: 16 },
});
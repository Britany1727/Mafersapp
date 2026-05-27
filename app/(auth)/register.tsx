import { useAuth } from '@features/auth/presentation/hooks/useAuth';
import { UserRole } from '@features/auth/domain/entities/User';
import { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, ScrollView,
} from 'react-native';

export default function RegisterScreen() {
  const { register, isLoading, error } = useAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole]         = useState<UserRole>('cliente');

  useEffect(() => {
    if (error) Alert.alert('Error', error);
  }, [error]);

  const handleRegister = () => {
    if (!email || !password || !username) {
      Alert.alert('Error', 'Completa todos los campos');
      return;
    }
    register({ email, password, username, role });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Crear cuenta</Text>

      <TextInput style={styles.input} placeholder="Nombre de usuario" placeholderTextColor="#888"
        value={username} onChangeText={setUsername} autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Correo electrónico" placeholderTextColor="#888"
        value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Contraseña" placeholderTextColor="#888"
        value={password} onChangeText={setPassword} secureTextEntry />

      <Text style={styles.roleLabel}>Selecciona tu rol</Text>
      <View style={styles.roleRow}>
        <TouchableOpacity
          style={[styles.roleBtn, role === 'cliente' && styles.roleBtnActive]}
          onPress={() => setRole('cliente')}
        >
          <Text style={styles.roleEmoji}>🛍️</Text>
          <Text style={[styles.roleText, role === 'cliente' && styles.roleTextActive]}>Cliente</Text>
          <Text style={styles.roleDesc}>Consulta productos</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.roleBtn, role === 'vendedor' && styles.roleBtnActive]}
          onPress={() => setRole('vendedor')}
        >
          <Text style={styles.roleEmoji}>🏪</Text>
          <Text style={[styles.roleText, role === 'vendedor' && styles.roleTextActive]}>Vendedor</Text>
          <Text style={styles.roleDesc}>Vende productos</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={isLoading}>
        {isLoading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.btnText}>Registrarse</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => Alert.alert('', 'Ve a iniciar sesión')}>
        <Text style={styles.link}>¿Ya tienes cuenta? Inicia sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:      { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  title:          { fontSize: 28, fontWeight: '700', marginBottom: 24, color: '#111' },
  input:          { borderWidth: 1, borderColor: '#150e0e', borderRadius: 12, padding: 14, marginBottom: 14, fontSize: 15 },
  roleLabel:      { fontSize: 15, fontWeight: '600', color: '#555', marginBottom: 12 },
  roleRow:        { flexDirection: 'row', gap: 12, marginBottom: 20 },
  roleBtn:        { flex: 1, borderWidth: 2, borderColor: '#e0e0e0', borderRadius: 14, padding: 16, alignItems: 'center' },
  roleBtnActive:  { borderColor: '#007AFF', backgroundColor: '#EBF4FF' },
  roleEmoji:      { fontSize: 28, marginBottom: 6 },
  roleText:       { fontSize: 15, fontWeight: '600', color: '#555' },
  roleTextActive: { color: '#007AFF' },
  roleDesc:       { fontSize: 11, color: '#999', marginTop: 2 },
  btn:            { backgroundColor: '#007AFF', borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 16 },
  btnText:        { color: '#fff', fontWeight: '700', fontSize: 16 },
  link:           { textAlign: 'center', color: '#007AFF', fontSize: 14 },
});
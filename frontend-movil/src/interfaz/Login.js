import React, { useContext, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, Alert } from "react-native";
import { AuthContext } from "../context/AuthContext";
import AsyncStorage from '@react-native-async-storage/async-storage'; // Importante para guardar token

export default function Login({ navigation }) {
    const { login } = useContext(AuthContext); // Solo usamos 'login'
    
    const [correo, setCorreo] = useState("");
    const [contraseña, setContraseña] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!correo || !contraseña) {
            Alert.alert("Error", "Por favor, complete todos los campos.");
            return;
        }

        setLoading(true);
        try {
            // 1. Ejecutar Login del Contexto
            // Asumimos que tu función 'login' devuelve la respuesta del backend (data)
            // Si tu función login no devuelve nada, revisa AuthContext.js
            const data = await login(correo, contraseña);
            
            // 2. Guardar Token Manualmente para asegurar persistencia
            // Verificamos si la respuesta tiene el token
            if (data && data.token) {
                console.log("✅ Token recibido:", data.token);
                await AsyncStorage.setItem('token', data.token);
                console.log("💾 Token guardado en storage correctamente.");
            } else {
                console.warn("⚠️ Login exitoso pero no se recibió 'token' en la respuesta.", data);
                // Si el backend usa otro nombre como 'access_token', ajusta la línea de arriba.
            }

            // Nota: Normalmente el AuthContext maneja la navegación al cambiar el estado de 'user',
            // pero si necesitas navegar manualmente:
            // navigation.replace('Home'); 

        } catch (error) {
            console.error("Login Error:", error);
            let mensaje = 'Hubo un problema al iniciar sesión.';
            
            if (error.response) {
                // Error que viene del backend (ej: 401 Credenciales inválidas)
                mensaje = error.response.data.message || 'Credenciales incorrectas.';
            } else if (error.request) {
                // Error de red (no se alcanzó el servidor)
                mensaje = 'No se pudo conectar con el servidor. Verifica tu conexión a internet o IP.';
            } else {
                // Otro error
                mensaje = error.message;
            }

            Alert.alert('Error de conexión', mensaje);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Bienvenido</Text>
                <Text style={styles.subtitle}>Tutor Virtual de Programación</Text>
            </View>

            <View style={styles.form}>
                <Text style={styles.label}>Correo Institucional</Text>
                <TextInput 
                    style={styles.input}
                    placeholder="ejemplo@escuela.edu"
                    value={correo}
                    onChangeText={setCorreo}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />

                <Text style={styles.label}>Contraseña</Text>
                <TextInput 
                    style={styles.input}
                    placeholder="******"
                    value={contraseña}
                    onChangeText={setContraseña}
                    secureTextEntry
                />

                <TouchableOpacity 
                    style={styles.button} 
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>Iniciar Sesión</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate('Registro')}>
                    <Text style={styles.linkText}>¿No tienes cuenta? <Text style={styles.linkBold}>Regístrate aquí</Text></Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f7fa', justifyContent: 'center', padding: 20 },
    header: { marginBottom: 40, alignItems: 'center' },
    title: { fontSize: 28, fontWeight: 'bold', color: '#333', marginBottom: 10 },
    subtitle: { fontSize: 16, color: '#666' },
    form: { backgroundColor: 'white', padding: 20, borderRadius: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
    label: { fontSize: 14, color: '#333', marginBottom: 5, fontWeight: '500' },
    input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 8, marginBottom: 15, fontSize: 16, backgroundColor: '#fafafa' },
    button: { backgroundColor: '#007AFF', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
    buttonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
    linkText: { marginTop: 20, textAlign: 'center', color: '#666' },
    linkBold: { color: '#007AFF', fontWeight: 'bold' },
});
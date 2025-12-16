import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  Alert, 
  ScrollView, 
  KeyboardAvoidingView, 
  Platform 
} from 'react-native';
import api from '../api/axiosConfig';

export default function RegisterScreen({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [apellidoPaterno, setApellidoPaterno] = useState('');
  const [apellidoMaterno, setApellidoMaterno] = useState('');
  const [correo, setCorreo] = useState('');
  const [contraseña, setContraseña] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    // 1. Validación simple en el cliente
    if (!nombre || !apellidoPaterno || !apellidoMaterno || !correo || !contraseña) {
      Alert.alert('Campos incompletos', 'Por favor, llena todos los campos para continuar.');
      return;
    }

    if (contraseña.length < 8) {
      Alert.alert('Contraseña insegura', 'La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    setLoading(true);

    try {
      // 2. Construcción del Payload (Datos en ESPAÑOL para Laravel)
      const payload = {
        nombre: nombre.trim(),
        apellido_paterno: apellidoPaterno.trim(),
        apellido_materno: apellidoMaterno.trim(),
        correo: correo.trim(),
        contraseña: contraseña // Laravel espera 'contraseña'
      };

      console.log('Enviando registro:', payload);

      // 3. Petición POST al endpoint /register
      await api.post('/register', payload);

      // 4. Éxito
      Alert.alert(
        '¡Registro Exitoso!',
        'Tu cuenta ha sido creada. Ahora puedes iniciar sesión con tus credenciales.',
        [
          { text: 'Ir al Login', onPress: () => navigation.navigate('Login') }
        ]
      );

    } catch (error) {
      console.log('Error registro:', error.response?.data);
      
      // Manejo de errores del servidor
      let mensaje = 'No se pudo crear la cuenta. Intenta más tarde.';
      
      if (error.response?.data) {
        const data = error.response.data;
        // Si Laravel devuelve errores de validación (ej: correo duplicado)
        if (data.message) mensaje = data.message;
        if (data.correo) mensaje = data.correo[0];
        if (data.contraseña) mensaje = data.contraseña[0];
      }

      Alert.alert('Error', mensaje);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        
        {/* Encabezado */}
        <View style={styles.header}>
          <Text style={styles.title}>Crear Cuenta</Text>
          <Text style={styles.subtitle}>Únete y domina la programación</Text>
        </View>

        {/* Formulario */}
        <View style={styles.form}>
          
          <Text style={styles.label}>Nombre(s)</Text>
          <TextInput 
            style={styles.input} 
            value={nombre} 
            onChangeText={setNombre} 
            placeholder="Ej: Ana María" 
            placeholderTextColor="#C7C7CC"
          />

          <View style={styles.row}>
            <View style={styles.halfInputContainer}>
              <Text style={styles.label}>Apellido Paterno</Text>
              <TextInput 
                style={styles.input} 
                value={apellidoPaterno} 
                onChangeText={setApellidoPaterno} 
                placeholder="Ej: López"
                placeholderTextColor="#C7C7CC"
              />
            </View>
            <View style={[styles.halfInputContainer, { marginLeft: 10 }]}>
              <Text style={styles.label}>Apellido Materno</Text>
              <TextInput 
                style={styles.input} 
                value={apellidoMaterno} 
                onChangeText={setApellidoMaterno} 
                placeholder="Ej: García"
                placeholderTextColor="#C7C7CC"
              />
            </View>
          </View>

          <Text style={styles.label}>Correo Institucional</Text>
          <TextInput 
            style={styles.input} 
            value={correo} 
            onChangeText={setCorreo} 
            placeholder="alumno@escuela.edu" 
            placeholderTextColor="#C7C7CC"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Contraseña</Text>
          <TextInput 
            style={styles.input} 
            value={contraseña} 
            onChangeText={setContraseña} 
            placeholder="Mínimo 8 caracteres" 
            placeholderTextColor="#C7C7CC"
            secureTextEntry 
          />

          <TouchableOpacity 
            style={styles.button} 
            onPress={handleRegister} 
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Registrarme</Text>
            )}
          </TouchableOpacity>

        </View>

        {/* Pie de página */}
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.footerLink}
        >
          <Text style={styles.footerText}>
            ¿Ya tienes cuenta? <Text style={styles.linkBold}>Inicia Sesión</Text>
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#F2F2F7',
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: '800', // Extra bold para estilo moderno
    color: '#000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
    fontWeight: '500',
  },
  form: {
    backgroundColor: 'white',
    padding: 24,
    borderRadius: 20, // Bordes más redondeados estilo iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3A3A3C',
    marginBottom: 6,
    marginLeft: 2,
    textTransform: 'uppercase', // Estilo técnico/limpio
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#000',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: 'transparent', // Se puede activar al enfocar si se desea
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInputContainer: {
    flex: 1,
  },
  button: {
    backgroundColor: '#34C759', // Verde iOS (Success)
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#34C759',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 17,
  },
  footerLink: {
    marginTop: 30,
    alignItems: 'center',
    padding: 10,
  },
  footerText: {
    color: '#8E8E93',
    fontSize: 15,
  },
  linkBold: {
    color: '#007AFF', // Azul iOS
    fontWeight: '700',
  },
});
import React, {useContext, useEffect, useState, useCallback} from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator, Alert } from "react-native";
import { AuthContext } from "../context/AuthContext";
import api from "../api/axiosConfig";
import { useFocusEffect } from '@react-navigation/native'; // Importante para recargar al volver

export default function Inicio({ navigation }) {
    const { userInfo, logout } = useContext(AuthContext);
    const [materias, setMaterias] = useState([]);
    const [loading, setLoading] = useState(true);

    // Usamos useFocusEffect para recargar el progreso cada vez que volvemos a esta pantalla
    // (Por si el usuario acaba de terminar una materia)
    useFocusEffect(
        useCallback(() => {
            fetchMaterias();
        }, [])
    );

    const fetchMaterias = async () => {
        try {
            const response = await api.get('/materias');
            setMaterias(response.data);
        } catch (error) {
            console.log('Error al obtener materias:', error);
            // MEJORA DE DEBUG: Mostrar el error real del backend
            if (error.response && error.response.data) {
                console.log('Detalle del error Backend:', error.response.data);
                Alert.alert(
                    "Error del Servidor", 
                    `Detalle: ${error.response.data.error_detail || error.response.data.message || "Error desconocido"}`
                );
            } else {
                Alert.alert("Error de Conexión", "No se pudo conectar con el servidor.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handlePress = (item) => {
        if (item.bloqueado) {
            Alert.alert("Materia Bloqueada 🔒", "Debes completar la materia anterior al 100% para desbloquear esta.");
        } else {
            navigation.navigate('Unidades', { 
                materiaId: item.id, 
                nombreMateria: item.nombre 
            });
        }
    };

    const renderMaterias = ({ item }) => (
        <TouchableOpacity 
          style={[styles.card, item.bloqueado && styles.cardLocked]}
          onPress={() => handlePress(item)}
          activeOpacity={item.bloqueado ? 1 : 0.7}
        >
          {/* Icono: Letra o Candado */}
          <View style={[styles.cardIcon, item.bloqueado && styles.iconLocked]}>
            <Text style={[styles.iconText, item.bloqueado && styles.textLocked]}>
                {item.bloqueado ? "🔒" : item.nombre.charAt(0)}
            </Text>
          </View>

          <View style={styles.cardContent}>
            <Text style={[styles.cardTitle, item.bloqueado && styles.textGray]}>
                {item.nombre}
            </Text>
            
            {item.bloqueado ? (
                <Text style={styles.cardSubtitle}>Completa el nivel anterior</Text>
            ) : (
                <View>
                    <Text style={styles.cardSubtitle}>{item.porcentaje}% Completado</Text>
                    {/* Barra de progreso visual */}
                    <View style={styles.progressBarBg}>
                        <View style={[styles.progressBarFill, { width: `${item.porcentaje}%` }]} />
                    </View>
                </View>
            )}
          </View>
          
          {!item.bloqueado && (
            <View style={styles.arrowContainer}>
              <Text style={styles.arrow}>›</Text>
            </View>
          )}
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.greeting}>Hola de nuevo,</Text>
                    <Text style={styles.username}>{userInfo?.nombre || 'Estudiante'}</Text>
                </View>
                <TouchableOpacity onPress={logout} style={styles.logoutButton}>
                    <Text style={styles.logoutText}>Salir</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Tu Ruta de Aprendizaje</Text>

            {loading ? (
                <ActivityIndicator size="large" color="#007AFF" style={{marginTop: 50}} />
            ) : (
                <FlatList
                    data={materias}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderMaterias}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7', padding: 20, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  greeting: { fontSize: 16, color: '#8E8E93', fontWeight: '500' },
  username: { fontSize: 28, fontWeight: '800', color: '#000' },
  logoutButton: { backgroundColor: '#FF3B30', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20 },
  logoutText: { color: 'white', fontWeight: '700', fontSize: 14 },
  sectionTitle: { fontSize: 22, fontWeight: '700', color: '#1C1C1E', marginBottom: 15 },
  list: { paddingBottom: 20 },
  
  // Estilos de Tarjeta
  card: {
    backgroundColor: 'white', borderRadius: 16, padding: 16, marginBottom: 12,
    flexDirection: 'row', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2
  },
  cardLocked: { backgroundColor: '#E5E5EA', opacity: 0.8 }, // Gris para bloqueados
  
  cardIcon: {
    width: 50, height: 50, borderRadius: 12, backgroundColor: '#EAF4FF',
    justifyContent: 'center', alignItems: 'center', marginRight: 15
  },
  iconLocked: { backgroundColor: '#C7C7CC' },
  
  iconText: { fontSize: 24, fontWeight: 'bold', color: '#007AFF' },
  textLocked: { color: '#636366' },
  
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#000', marginBottom: 4 },
  textGray: { color: '#8E8E93' },
  
  cardSubtitle: { fontSize: 13, color: '#8E8E93', marginBottom: 6 },
  
  // Barra de progreso
  progressBarBg: { height: 6, backgroundColor: '#F2F2F7', borderRadius: 3, width: '100%' },
  progressBarFill: { height: 6, backgroundColor: '#34C759', borderRadius: 3 },
  
  arrowContainer: { justifyContent: 'center', alignItems: 'center', paddingLeft: 10 },
  arrow: { fontSize: 24, color: '#C7C7CC', fontWeight: 'bold' },
});
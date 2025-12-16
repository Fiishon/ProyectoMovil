import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, StyleSheet, Alert } from "react-native";
import { useFocusEffect } from '@react-navigation/native';
import api from "../api/axiosConfig";

export default function Unidades({ route, navigation }) {
    const { materiaId, nombreMateria } = route.params; 
    const [unidades, setUnidades] = useState([]);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            fetchUnidades();
        }, [materiaId])
    );

    const fetchUnidades = async () => {
        try {
            const response = await api.get(`/materias/${materiaId}/unidades`);
            // Nota: Si en el futuro tu API manda "bloqueado", esto funcionará automático.
            // Por ahora mostrará todas desbloqueadas si la API no manda ese campo.
            setUnidades(response.data);
        } catch (error) {
            console.log('Error cargando unidades:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePress = (item) => {
        // Lógica de protección
        if (item.bloqueado) {
            Alert.alert("Unidad Bloqueada 🔒", "Debes completar la unidad anterior para avanzar.");
            return;
        }

        navigation.navigate('Subtemas', { 
            unidadId: item.id, 
            nombreUnidad: item.nombre 
        });
    };

    const renderItem = ({ item }) => {
        const bloqueado = item.bloqueado || false; // Fallback por si la API no lo envía aún

        return (
            <TouchableOpacity 
                style={[styles.card, bloqueado && styles.cardLocked]}
                onPress={() => handlePress(item)}
                activeOpacity={bloqueado ? 1 : 0.7}
            >
                <View style={[styles.numberBox, bloqueado && styles.numberBoxLocked]}>
                    <Text style={[styles.number, bloqueado && styles.textLocked]}>
                        {bloqueado ? "🔒" : item.orden}
                    </Text>
                </View>
                
                <View style={styles.content}>
                    <Text style={[styles.title, bloqueado && styles.textGray]}>{item.nombre}</Text>
                    <Text style={styles.subtitle}>
                        {bloqueado ? 'Completa lo anterior' : 'Ver temas y ejercicios ›'}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <Text style={styles.headerTitle}>{nombreMateria}</Text>
            <Text style={styles.sectionTitle}>Unidades</Text>
            
            {loading ? (
                <ActivityIndicator size="large" color="#007AFF" style={{marginTop: 50}} />
            ) : (
                <FlatList
                    data={unidades}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderItem}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={<Text style={styles.emptyText}>No hay unidades disponibles.</Text>}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F2F2F7', padding: 20 },
    headerTitle: { fontSize: 13, color: '#8E8E93', fontWeight: '600', textTransform: 'uppercase', marginBottom: 5 },
    sectionTitle: { fontSize: 28, fontWeight: '800', color: '#000', marginBottom: 20 },
    list: { paddingBottom: 20 },
    
    // Tarjeta Normal
    card: { 
        backgroundColor: 'white', borderRadius: 16, padding: 16, marginBottom: 12, 
        flexDirection: 'row', alignItems: 'center',
        shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 
    },
    // Tarjeta Bloqueada
    cardLocked: { backgroundColor: '#E5E5EA', opacity: 0.8 },
    
    numberBox: { 
        width: 40, height: 40, borderRadius: 20, backgroundColor: '#EAF4FF', 
        justifyContent: 'center', alignItems: 'center', marginRight: 15 
    },
    numberBoxLocked: { backgroundColor: '#C7C7CC' },
    
    number: { fontSize: 18, fontWeight: 'bold', color: '#007AFF' },
    textLocked: { color: '#636366' },
    textGray: { color: '#8E8E93' },

    content: { flex: 1 },
    title: { fontSize: 16, fontWeight: '700', color: '#000' },
    subtitle: { fontSize: 13, color: '#8E8E93', marginTop: 2 },
    emptyText: { textAlign: 'center', color: '#8E8E93', marginTop: 20 }
});
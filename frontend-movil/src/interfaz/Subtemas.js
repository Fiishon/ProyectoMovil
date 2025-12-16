import React, { useEffect, useState, useCallback } from "react";
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, StyleSheet, Alert } from "react-native";
import { useFocusEffect } from '@react-navigation/native';
import api from "../api/axiosConfig";

export default function Subtemas({ route, navigation }) {
    const { unidadId, nombreUnidad } = route.params;
    const [subtemas, setSubtemas] = useState([]);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            fetchSubtemas();
        }, [unidadId])
    );

    const fetchSubtemas = async () => {
        try {
            const response = await api.get(`/unidades/${unidadId}/subtemas`);
            setSubtemas(response.data);
        } catch (error) {
            console.log('Error cargando subtemas:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePress = (item) => {
        if (item.bloqueado) {
            Alert.alert("Tema Bloqueado 🔒", "Debes dominar el tema anterior primero.");
            return;
        }

        navigation.navigate('Teoria', { 
            subtemaId: item.id,
            nombreSubtema: item.nombre
        });
    };

    const renderItem = ({ item }) => {
        const bloqueado = item.bloqueado || false;

        return (
            <TouchableOpacity 
                style={[styles.card, bloqueado && styles.cardLocked]}
                onPress={() => handlePress(item)}
                activeOpacity={bloqueado ? 1 : 0.7}
            >
                <View style={[styles.iconBox, bloqueado && styles.iconBoxLocked]}>
                    <Text style={styles.icon}>{bloqueado ? "🔒" : "🎓"}</Text>
                </View>
                
                <View style={styles.content}>
                    <Text style={[styles.title, bloqueado && styles.textGray]}>{item.nombre}</Text>
                    <Text style={styles.subtitle}>
                        {bloqueado ? 'Bloqueado' : (item.descripcion || 'Toca para aprender')}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <Text style={styles.headerLabel}>UNIDAD: {nombreUnidad}</Text>
            <Text style={styles.titleMain}>Temas</Text>

            {loading ? (
                <ActivityIndicator size="large" color="#007AFF" style={{marginTop: 50}} />
            ) : (
                <FlatList
                    data={subtemas}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderItem}
                    ListEmptyComponent={<Text style={styles.emptyText}>No hay temas en esta unidad.</Text>}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F2F2F7', padding: 20 },
    headerLabel: { fontSize: 12, color: '#8E8E93', fontWeight: '700', textTransform: 'uppercase' },
    titleMain: { fontSize: 28, fontWeight: '800', marginBottom: 20, color: '#000' },
    
    card: { 
        backgroundColor: 'white', padding: 16, borderRadius: 16, marginBottom: 12, 
        flexDirection: 'row', alignItems: 'center',
        shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 
    },
    cardLocked: { backgroundColor: '#E5E5EA', opacity: 0.8 },

    iconBox: { 
        width: 40, height: 40, backgroundColor: '#FFF4E5', borderRadius: 20, 
        justifyContent: 'center', alignItems: 'center', marginRight: 15 
    },
    iconBoxLocked: { backgroundColor: '#C7C7CC' },
    icon: { fontSize: 20 },

    content: { flex: 1 },
    title: { fontSize: 16, fontWeight: '600', color: '#000' },
    textGray: { color: '#8E8E93' },
    subtitle: { fontSize: 13, color: '#8E8E93' },
    emptyText: { textAlign: 'center', color: '#8E8E93', marginTop: 20 }
});
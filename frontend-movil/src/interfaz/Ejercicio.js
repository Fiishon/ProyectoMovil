import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import api from "../api/axiosConfig";

export default function EjercicioIA({ route, navigation }) {
    const { subtemaId } = route.params;
    
    const [ejercicio, setEjercicio] = useState(null);
    const [loadingData, setLoadingData] = useState(true);
    const [codigo, setCodigo] = useState("");
    const [evaluando, setEvaluando] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const [siguienteSubtema, setSiguienteSubtema] = useState(null);

    useEffect(() => {
        const fetchEjercicio = async () => {
            try {
                const response = await api.get(`/subtemas/${subtemaId}`);
                
                // Verificamos si hay ejercicios
                if (response.data.ejercicios && response.data.ejercicios.length > 0) {
                    const ej = response.data.ejercicios[0];
                    setEjercicio(ej);
                    setCodigo(ej.starter_code || ""); 
                    
                    // Obtenemos el ID de la unidad (puede venir directo o en objeto)
                    const unidadId = response.data.unidad_id || (response.data.unidad && response.data.unidad.id);
                    
                    if (unidadId) {
                        // Buscamos el siguiente tema
                        const subtemasResponse = await api.get(`/unidades/${unidadId}/subtemas`);
                        const listaSubtemas = subtemasResponse.data;
                        const currentIndex = listaSubtemas.findIndex(s => s.id === subtemaId);
                        
                        if (currentIndex !== -1 && currentIndex < listaSubtemas.length - 1) {
                            setSiguienteSubtema(listaSubtemas[currentIndex + 1]);
                        }
                    }
                } else {
                    Alert.alert("Aviso", "No hay ejercicios cargados para este tema.");
                    navigation.goBack();
                }
            } catch (error) {
                console.log("Error cargando ejercicio:", error);
                Alert.alert("Error", "No se pudo cargar el ejercicio.");
                navigation.goBack();
            } finally {
                setLoadingData(false);
            }
        };
        fetchEjercicio();
    }, [subtemaId]);

    const guardarProgreso = async () => {
        try {
            await api.post('/progreso', { subtema_id: subtemaId });
        } catch (error) { console.log("Error progreso:", error); }
    };

    const evaluarCodigo = async () => {
        if (!ejercicio) return;
        setEvaluando(true);
        setFeedback(null);
        
        try {
            const response = await api.post('/ia/evaluar', {
                ejercicio_id: ejercicio.id,
                codigo_usuario: codigo
            });

            const result = response.data;
            setFeedback(result); 

            if (result.es_correcto) {
                await guardarProgreso();

                if (siguienteSubtema) {
                    Alert.alert(
                        "¡Felicidades! 🎉", 
                        "Ejercicio completado. Vamos por el siguiente.",
                        [
                            {
                                text: "Continuar",
                                // CORRECCIÓN: Navegamos directo al siguiente 'Ejercicio', saltando 'TeoriaIA'
                                onPress: () => navigation.replace('EjercicioIA', {
                                    subtemaId: siguienteSubtema.id,
                                    nombreSubtema: siguienteSubtema.nombre
                                })
                            }
                        ]
                    );
                } else {
                    Alert.alert("¡Unidad Terminada! 🏆", "Has completado todos los ejercicios.", [
                        { text: "Volver al Menú", onPress: () => navigation.popToTop() }
                    ]);
                }
            }
        } catch (error) {
            console.log(error);
            Alert.alert("Error", "No se pudo conectar con el Tutor Virtual (IA).");
        } finally {
            setEvaluando(false);
        }
    };

    if (loadingData) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
            </View>
        );
    }

    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{flex:1}}>
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.label}>DESAFÍO PRÁCTICO</Text>
                <Text style={styles.title}>{ejercicio?.titulo}</Text>
                <Text style={styles.description}>{ejercicio?.descripcion}</Text>

                <View style={styles.editorContainer}>
                    <Text style={styles.editorLabel}>TU CÓDIGO:</Text>
                    <TextInput
                        style={styles.codeInput}
                        multiline
                        value={codigo}
                        onChangeText={setCodigo}
                        autoCapitalize="none"
                        autoCorrect={false}
                        fontFamily={Platform.OS === 'ios' ? 'Courier' : 'monospace'} 
                    />
                </View>

                {feedback && (
                    <View style={[styles.feedbackContainer, feedback.es_correcto ? styles.success : styles.error]}>
                        <Text style={styles.feedbackTitle}>
                            {feedback.es_correcto ? "¡Correcto! 🎉" : "Revisa tu código 🤔"}
                        </Text>
                        <Text style={styles.feedbackText}>{feedback.retroalimentacion}</Text>
                    </View>
                )}

                <TouchableOpacity 
                    style={styles.button} 
                    onPress={evaluarCodigo}
                    disabled={evaluando}
                >
                    {evaluando ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Evaluar Código</Text>}
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    container: { flexGrow: 1, padding: 20, backgroundColor: '#F2F2F7' },
    label: { fontSize: 12, color: '#007AFF', fontWeight: '700', marginBottom: 5 },
    title: { fontSize: 24, fontWeight: '800', color: '#1C1C1E', marginBottom: 10 },
    description: { fontSize: 16, color: '#3A3A3C', marginBottom: 20 },
    editorContainer: { marginBottom: 20 },
    editorLabel: { fontSize: 12, color: '#8E8E93', marginBottom: 5, fontWeight: '600' },
    codeInput: {
        backgroundColor: '#1C1C1E', color: '#34C759', padding: 15, borderRadius: 12,
        height: 200, textAlignVertical: 'top', fontSize: 14,
    },
    button: {
        backgroundColor: '#007AFF', padding: 16, borderRadius: 14, alignItems: 'center',
        shadowColor: '#007AFF', shadowOffset: { width: 0, height: 4 }, elevation: 5
    },
    buttonText: { color: 'white', fontWeight: '700', fontSize: 17 },
    feedbackContainer: { padding: 15, borderRadius: 12, marginBottom: 20, borderWidth: 1 },
    success: { backgroundColor: '#E8F5E9', borderColor: '#4CAF50' },
    error: { backgroundColor: '#FFEBEE', borderColor: '#EF5350' },
    feedbackTitle: { fontWeight: 'bold', marginBottom: 5 },
    feedbackText: { fontSize: 15 }
});
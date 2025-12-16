import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet, Alert, Linking } from 'react-native';
// IMPORTANTE: Usamos tu configuración de API que ya funciona (maneja el token automáticamente)
import api from '../api/axiosConfig'; 

export default function TeoriaScreen({ route, navigation }) {
    // Obtenemos el ID igual que en tu EjercicioIA
    const { subtemaId } = route.params || {}; 

    const [loading, setLoading] = useState(true);
    const [generatingQuiz, setGeneratingQuiz] = useState(false);
    
    // Datos BD
    const [subtema, setSubtema] = useState(null);
    const [teoria, setTeoria] = useState(null);
    
    // Estados del Quiz
    const [modoQuiz, setModoQuiz] = useState(false);
    const [quiz, setQuiz] = useState([]);
    const [indicePregunta, setIndicePregunta] = useState(0);
    const [puntaje, setPuntaje] = useState(0);
    const [mostrarFeedback, setMostrarFeedback] = useState(false);
    const [respuestaSeleccionada, setRespuestaSeleccionada] = useState(null);

    // 1. CARGA DE TEORÍA (Desde Base de Datos)
    useEffect(() => {
        const cargarDatos = async () => {
            if (!subtemaId) return;
            try {
                setLoading(true);
                // Usamos api.get en lugar de fetch
                const response = await api.get(`/subtemas/${subtemaId}`);
                console.log("Datos cargados:", response.data);
                
                setSubtema(response.data);
                
                // Verificamos si trae teoría
                if (response.data.teoria) {
                    setTeoria(response.data.teoria);
                } else {
                    setTeoria({
                        titulo: response.data.nombre,
                        contenido: "No hay contenido teórico registrado para este tema aún.",
                        video_url: null
                    });
                }
            } catch (error) {
                console.error("Error cargando teoría:", error);
                Alert.alert("Error", "No se pudo cargar la teoría.");
                navigation.goBack();
            } finally {
                setLoading(false);
            }
        };

        cargarDatos();
    }, [subtemaId]);

    // 2. GENERAR QUIZ (Usando IAController)
    const iniciarQuizIA = async () => {
        try {
            setGeneratingQuiz(true);
            
            // Petición POST limpia usando tu instancia api
            const response = await api.post('/ia/quiz', {
                subtema_id: subtemaId,
                cantidad: 3 // Número de preguntas
            });

            const data = response.data;

            if (data.quiz && data.quiz.length > 0) {
                setQuiz(data.quiz);
                setModoQuiz(true); // Cambiamos a vista de Quiz
                setIndicePregunta(0);
                setPuntaje(0);
            } else {
                Alert.alert("Aviso IA", "La IA no generó preguntas. Pasaremos directo al ejercicio.");
                irAlEjercicio();
            }
        } catch (error) {
            console.error("Error generando quiz:", error);
            Alert.alert("Error IA", "Hubo un problema generando el quiz. Intenta de nuevo.");
        } finally {
            setGeneratingQuiz(false);
        }
    };

    const irAlEjercicio = () => {
        // Navegamos a tu pantalla EjercicioIA existente
        // Usamos 'replace' para que no pueda volver al quiz con el botón atrás
        navigation.replace('EjercicioIA', { 
            subtemaId: subtemaId 
        });
    };

    // --- LÓGICA DEL QUIZ ---
    const seleccionarOpcion = (index) => {
        if (mostrarFeedback) return;
        setRespuestaSeleccionada(index);
        setMostrarFeedback(true);
        if (index === quiz[indicePregunta].respuesta_correcta_index) {
            setPuntaje(puntaje + 1);
        }
    };

    const siguientePregunta = () => {
        setMostrarFeedback(false);
        setRespuestaSeleccionada(null);
        
        if (indicePregunta < quiz.length - 1) {
            setIndicePregunta(indicePregunta + 1);
        } else {
            // Fin del Quiz
            Alert.alert(
                puntaje === quiz.length ? "¡Perfecto! 🌟" : "Quiz Terminado", 
                `Obtuviste ${puntaje} de ${quiz.length} aciertos.`,
                [
                    { text: "Repasar Teoría", onPress: () => setModoQuiz(false) },
                    { text: "Ir al Ejercicio", onPress: irAlEjercicio }
                ]
            );
        }
    };

    // --- RENDERIZADO ---

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>Cargando lección...</Text>
            </View>
        );
    }

    if (generatingQuiz) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.loadingText}>La IA está creando tu quiz personalizado...</Text>
            </View>
        );
    }

    // VISTA: QUIZ GENERADO POR IA
    if (modoQuiz && quiz.length > 0) {
        const pregunta = quiz[indicePregunta];
        return (
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.label}>QUIZ IA ({indicePregunta + 1}/{quiz.length})</Text>
                <Text style={styles.questionText}>{pregunta.pregunta}</Text>

                {pregunta.opciones.map((opcion, idx) => {
                    let btnStyle = styles.optionButton;
                    if (mostrarFeedback) {
                        if (idx === pregunta.respuesta_correcta_index) btnStyle = styles.optionCorrect;
                        else if (idx === respuestaSeleccionada) btnStyle = styles.optionWrong;
                    }
                    return (
                        <TouchableOpacity 
                            key={idx} 
                            style={btnStyle} 
                            onPress={() => seleccionarOpcion(idx)}
                            disabled={mostrarFeedback}
                        >
                            <Text style={styles.optionText}>{opcion}</Text>
                        </TouchableOpacity>
                    );
                })}

                {mostrarFeedback && (
                    <View style={styles.feedbackContainer}>
                        <Text style={styles.feedbackTitle}>Explicación:</Text>
                        <Text style={styles.feedbackText}>{pregunta.retroalimentacion}</Text>
                        <TouchableOpacity style={styles.secondaryButton} onPress={siguientePregunta}>
                            <Text style={styles.secondaryButtonText}>
                                {indicePregunta < quiz.length - 1 ? 'Siguiente Pregunta' : 'Ver Resultados'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}
            </ScrollView>
        );
    }

    // VISTA: TEORÍA (DEFAULT)
    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.label}>TEORÍA</Text>
            <Text style={styles.title}>{teoria?.titulo || subtema?.nombre}</Text>
            
            <View style={styles.card}>
                <Text style={styles.textContent}>{teoria?.contenido}</Text>
            </View>

            {teoria?.video_url ? (
                <TouchableOpacity style={styles.videoButton} onPress={() => Linking.openURL(teoria.video_url)}>
                    <Text style={styles.videoButtonText}>▶ Ver Video Explicativo</Text>
                </TouchableOpacity>
            ) : null}

            <TouchableOpacity style={styles.primaryButton} onPress={iniciarQuizIA}>
                <Text style={styles.buttonText}>Practicar (Generar Quiz con IA)</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F2F2F7' },
    container: { flexGrow: 1, padding: 20, backgroundColor: '#F2F2F7' },
    loadingText: { marginTop: 15, color: '#007AFF', fontSize: 16, fontWeight: '500' },
    
    label: { fontSize: 12, color: '#007AFF', fontWeight: '700', marginBottom: 5, textTransform: 'uppercase' },
    title: { fontSize: 24, fontWeight: '800', color: '#1C1C1E', marginBottom: 15 },
    
    card: { backgroundColor: 'white', padding: 20, borderRadius: 16, marginBottom: 20, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
    textContent: { fontSize: 16, color: '#3A3A3C', lineHeight: 24 },
    
    videoButton: { backgroundColor: '#E5E5EA', padding: 15, borderRadius: 12, alignItems: 'center', marginBottom: 20 },
    videoButtonText: { color: '#007AFF', fontWeight: '600', fontSize: 16 },

    primaryButton: { backgroundColor: '#007AFF', padding: 16, borderRadius: 14, alignItems: 'center', shadowColor: '#007AFF', shadowOpacity: 0.3, shadowOffset: {width: 0, height: 4}, elevation: 5 },
    buttonText: { color: 'white', fontWeight: '700', fontSize: 17 },

    // Estilos Quiz
    questionText: { fontSize: 20, fontWeight: '700', color: '#1C1C1E', marginBottom: 20 },
    optionButton: { backgroundColor: 'white', padding: 16, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#C6C6C8' },
    optionCorrect: { backgroundColor: '#E8F5E9', borderColor: '#4CAF50', borderWidth: 2 },
    optionWrong: { backgroundColor: '#FFEBEE', borderColor: '#EF5350', borderWidth: 2 },
    optionText: { fontSize: 16, color: '#1C1C1E' },

    feedbackContainer: { marginTop: 10, padding: 15, backgroundColor: 'white', borderRadius: 12, borderLeftWidth: 4, borderLeftColor: '#007AFF' },
    feedbackTitle: { fontWeight: 'bold', color: '#007AFF', marginBottom: 5 },
    feedbackText: { color: '#3A3A3C', marginBottom: 10 },
    
    secondaryButton: { padding: 10, backgroundColor: '#F2F2F7', borderRadius: 8, alignItems: 'center', marginTop: 5 },
    secondaryButtonText: { color: '#007AFF', fontWeight: 'bold' }
});
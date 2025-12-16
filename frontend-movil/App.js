import React, { useContext } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthProvider, AuthContext } from './src/context/AuthContext';

// Importa tus pantallas
import Login from './src/interfaz/Login';
import Inicio from './src/interfaz/inicio';
import Registro from './src/interfaz/Registro';
import Unidades from './src/interfaz/Unidades';
import Subtemas from './src/interfaz/Subtemas';
import TeoriaIA from './src/interfaz/Teoria';
import EjercicioIA from './src/interfaz/Ejercicio';

const Stack = createNativeStackNavigator();

const AppNav = () => {
  const { isLoading, userToken } = useContext(AuthContext);

  // Mientras verificamos si hay token guardado, mostramos cargando
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {userToken === null ? (
          // Rutas de Autenticación (Si no está logueado)
          <>
            <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
            <Stack.Screen name="Registro" component={Registro} options={{ headerShown: false }} />
          </>
        ) : (
            <>
          <Stack.Screen name="Inicio" component={Inicio} />

          <Stack.Screen 
              name="Unidades" 
              component={Unidades} 
              options={{ title: '', headerBackTitleVisible: false }} 
            /> 

            <Stack.Screen 
              name="Subtemas" 
              component={Subtemas} 
              options={{ title: '', headerBackTitleVisible: false }} 
            />

            <Stack.Screen 
              name="Teoria" 
              component={TeoriaIA} 
              options={{ title: 'Lección IA', headerBackTitleVisible: false }} 
            />

            <Stack.Screen 
              name="EjercicioIA" 
              component={EjercicioIA} 
              options={{ title: 'Práctica', headerBackTitleVisible: false }} 
            />

            </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppNav />
    </AuthProvider>
  );
}
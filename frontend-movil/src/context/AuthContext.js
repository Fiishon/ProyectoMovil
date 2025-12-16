import React, { createContext, useState, useEffect, use } from 'react';
import * as SecureStore from 'expo-secure-store';
import api from '../api/axiosConfig';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [userToken, setUserToken] = useState(null);
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    isLoggedIn();
  }, []);

  const isLoggedIn = async () => {  
    try {
      const token = await SecureStore.getItemAsync('userToken');
      const user = await SecureStore.getItemAsync('userInfo');

      if (token) {
        setUserToken(token);
        setUserInfo(JSON.parse(user));
      }
    } catch (e) {
      console.log(`Error recuperando sesión: ${e}`);
    }
    setIsLoading(false);
  };

    const login = async (correo, contraseña) => {
        setIsLoading(true);
        try {
            const response = await api.post('/login', {
                correo,
                contraseña,
            });
            const { access_token, user } = response.data;

            await SecureStore.setItemAsync('userToken', access_token);
            await SecureStore.setItemAsync('userInfo', JSON.stringify(user));

            setUserToken(access_token);
            setUserInfo(user);

            console.log('Login exitoso:', user.nombre);
        } catch (error) {
            console.log('Error en login:', error.response?.data || error.message);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const googleLogin = async (idToken) => {
        setIsLoading(true);
        try {
            // Enviamos el JWT (id_token) al backend
            const response = await api.post('/auth/google', { id_token: idToken });
            const { access_token, user } = response.data;
            await guardarSesion(access_token, user);
        } catch (error) {
            console.log('Error en Google login:', error.response?.data || error.message);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    const guardarSesion = async (token, user) => {
        await SecureStore.setItemAsync('userToken', token);
        await SecureStore.setItemAsync('userInfo', JSON.stringify(user));
        setUserToken(token);
        setUserInfo(user);
    };

    const logout = async () => {
    setIsLoading(true);
    try {
      await api.post('/logout'); 
    } catch (e) {
      console.error(e);
    }
    await SecureStore.deleteItemAsync('userToken');
    await SecureStore.deleteItemAsync('userInfo');
    setUserToken(null);
    setUserInfo(null);
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider value={{ login, googleLogin, logout, isLoading, userToken, userInfo }}>
      {children}
    </AuthContext.Provider>
  );
};
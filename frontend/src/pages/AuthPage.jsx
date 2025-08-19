import React, { useState } from 'react';
import AuthForm from '../components/AuthForm/AuthForm';
import { loginUser, registerUser } from '../services/api';
import useAuthStore from '../store/authStore';
import { useNavigate } from 'react-router-dom';

const AuthPage = () => {
    const [isRegister, setIsRegister] = useState(false);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const setAuth = useAuthStore((state) => state.setAuth);
    const navigate = useNavigate();

    const handleSubmit = async (formData) => {
        setIsLoading(true);
        setError(null);
        try {
            if (isRegister) {
                await registerUser(formData);
                setIsRegister(false);
            } else {
                const data = await loginUser(formData.username, formData.password);
                setAuth(data.access_token, {id: data.user_id, username: formData.username});
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err.message || 'Ocurrió un error. Por favor, inténtalo de nuevo.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleForm = (e) => {
        e.preventDefault();
        setIsRegister(!isRegister);
        setError(null);
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
                <div className="text-center">
                    <h1 className="text-2xl font-bold">{isRegister ? 'Crear una Cuenta' : 'Iniciar Sesión'}</h1>
                </div>
                <AuthForm
                    onSubmit={handleSubmit}
                    isRegister={isRegister}
                    error={error}
                    isLoading={isLoading}
                />
                <div className="text-sm text-center">
                    <a href="#" onClick={toggleForm} className="font-medium text-blue-600 hover:underline">
                        {isRegister
                            ? '¿Ya tienes una cuenta? Inicia sesión'
                            : '¿No tienes una cuenta? Regístrate'}
                    </a>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;

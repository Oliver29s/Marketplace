import React, { useState } from 'react';

const AuthForm = ({ onSubmit, isRegister = false, error, isLoading }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [location, setLocation] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = isRegister ? { username, password, email, location } : { username, password };
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="mt-1 w-full">
            {error && <div className="mb-2 p-2 text-sm text-red-700 bg-red-100 rounded-lg">{error}</div>}
            <input
                type="text"
                placeholder="Nombre de Usuario"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
                className="mt-2 p-2 w-full border border-gray-300 rounded-lg"
                required
            />
            {isRegister && (
                <input
                    type="email"
                    placeholder="Correo Electrónico"
                    name="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    className="mt-2 p-2 w-full border border-gray-300 rounded-lg"
                    required
                />
            )}
            <div className="relative">
                <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Contraseña"
                    name="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    className="mt-2 p-2 w-full border border-gray-300 rounded-lg"
                    required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 px-3 flex items-center text-sm leading-5">
                    {showPassword ? 'Hide' : 'Show'}
                </button>
            </div>
            {isRegister && (
                <input
                    type="text"
                    placeholder="Ubicación (Opcional)"
                    name="location"
                    autoComplete="address-level2"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    disabled={isLoading}
                    className="mt-2 p-2 w-full border border-gray-300 rounded-lg"
                />
            )}
            <button
                type="submit"
                className="mt-3 mb-2 py-3 w-full bg-blue-600 text-white rounded-lg disabled:bg-gray-400"
                disabled={isLoading}
            >
                {isLoading ? 'Cargando...' : (isRegister ? 'Registrarse' : 'Iniciar Sesión')}
            </button>
        </form>
    );
};

export default AuthForm;

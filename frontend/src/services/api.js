const API_BASE_URL = 'http://localhost:8000'; // Asegúrate de que esta URL sea correcta

export const registerUser = async (userData) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
    });
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Error al registrar usuario');
    }
    return response.json();
};

export const loginUser = async (username, password) => {
    const formBody = new URLSearchParams();
    formBody.append("username", username);
    formBody.append("password", password);

    const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formBody.toString(),
    });
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Error al iniciar sesión');
    }
    return response.json();
};

export const getProducts = async (params) => {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(`${API_BASE_URL}/products?${query}`);
    if (!response.ok) {
        throw new Error('Error al obtener productos');
    }
    return response.json();
};

export const getProduct = async (productId) => {
    const response = await fetch(`${API_BASE_URL}/products/${productId}`);
    if (!response.ok) {
        throw new Error('Error al obtener el producto');
    }
    return response.json();
};

export const getUserReviews = async (userId) => {
    const response = await fetch(`${API_BASE_URL}/reviews/users/${userId}`);
    if (!response.ok) {
        throw new Error('Error al obtener las reseñas del usuario');
    }
    return response.json();
};

export const createReview = async (productId, reviewData, token) => {
    const response = await fetch(`${API_BASE_URL}/reviews/products/${productId}/reviews`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(reviewData),
    });
    if (!response.ok) {
        throw new Error('Error al crear la reseña');
    }
    return response.json();
};

export const getUserProfile = async (userId) => {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`);
    if (!response.ok) {
        throw new Error('Error al obtener el perfil del usuario');
    }
    return response.json();
};

export const getUserProducts = async (userId) => {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/products`);
    if (!response.ok) {
        throw new Error('Error al obtener los productos del usuario');
    }
    return response.json();
};

export const getDashboard = async (token) => {
    const response = await fetch(`${API_BASE_URL}/users/dashboard`, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
    if (!response.ok) {
        throw new Error('Error al obtener los datos del dashboard');
    }
    return response.json();
};

export const toggleFavorite = async (productId, token) => {
    const response = await fetch(`${API_BASE_URL}/favorites/products/${productId}/favorite`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
    if (!response.ok) {
        throw new Error('Error al alternar favoritos');
    }
    return response.json();
};

export const getNotifications = async (token) => {
    const response = await fetch(`${API_BASE_URL}/notifications`, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
    if (!response.ok) {
        throw new Error('Error al obtener notificaciones');
    }
    return response.json();
};

export const markNotificationAsRead = async (notificationId, token) => {
    const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
    if (!response.ok) {
        throw new Error('Error al marcar notificación como leída');
    }
    return response.json();
};

export const createProduct = async (productData, token) => {
    const response = await fetch(`${API_BASE_URL}/products`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
    });
    if (!response.ok) {
        throw new Error('Error al crear el producto');
    }
    return response.json();
};

export const updateProduct = async (productId, productData, token) => {
    const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(productData),
    });
    if (!response.ok) {
        throw new Error('Error al actualizar el producto');
    }
    return response.json();
};

export const deleteProduct = async (productId, token) => {
    const response = await fetch(`${API_BASE_URL}/products/${productId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
    if (!response.ok) {
        throw new Error('Error al eliminar el producto');
    }
    return response.json();
};

// Lógica para llamadas a la API

import React, { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { getUserProfile, getUserProducts } from '../services/api';
import ProductList from '../components/ProductList/ProductList';

const ProfilePage = () => {
    const { id } = useParams();
    const [userProfile, setUserProfile] = useState(null);
    const [userProducts, setUserProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [profileData, productsData] = await Promise.all([
                getUserProfile(id),
                getUserProducts(id)
            ]);

            setUserProfile(profileData);
            setUserProducts(productsData);
        } catch (err) {
            setError("No se pudo cargar el perfil del usuario. Es posible que el usuario no exista.");
            console.error("Error fetching user profile or products:", err);
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (isLoading) {
        return <div className="flex justify-center items-center h-screen"><p>Loading...</p></div>;
    }

    if (error) {
        return <div className="container mx-auto mt-4"><p className="text-red-500">{error}</p></div>;
    }

    if (!userProfile) {
        return <div className="container mx-auto mt-4"><p>No se encontró el usuario.</p></div>;
    }

    return (
        <div className="container mx-auto mt-4 mb-4">
            <div className="p-4 md:p-8 mb-4 rounded-lg bg-white shadow-md">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-orange-500 flex items-center justify-center text-white text-3xl font-bold">
                        {userProfile.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold">{userProfile.username}</h1>
                        {userProfile.location && (
                            <div className="flex items-center text-gray-500 mt-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                </svg>
                                <p>{userProfile.location}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <h2 className="text-xl font-bold mb-4">Productos de {userProfile.username}</h2>
            <ProductList products={userProducts} />
        </div>
    );
};

export default ProfilePage;

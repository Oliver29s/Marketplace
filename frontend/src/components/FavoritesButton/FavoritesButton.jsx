import React, { useState, useEffect } from 'react';
import { IconButton, Tooltip } from '@mui/material';
import { Favorite, FavoriteBorder } from '@mui/icons-material';
import { toggleFavorite } from '../../services/api';
import useAuthStore from '../../store/authStore';

const FavoritesButton = ({ productId, isFavoritedInitially }) => {
    const [isFavorited, setIsFavorited] = useState(isFavoritedInitially);
    const [isLoading, setIsLoading] = useState(false);
    const token = useAuthStore((state) => state.token);

    useEffect(() => {
        setIsFavorited(isFavoritedInitially);
    }, [isFavoritedInitially]);

    const handleToggleFavorite = async (e) => {
        // Detener la propagación para evitar que se active el click del contenedor padre (ej. la Card del producto)
        e.stopPropagation();
        e.preventDefault();

        if (!token) {
            // En una app real, aquí se mostraría un diálogo o un snackbar para iniciar sesión
            alert("Debes iniciar sesión para añadir a favoritos.");
            return;
        }
        setIsLoading(true);
        try {
            const result = await toggleFavorite(productId, token);
            setIsFavorited(result.status === "added");
        } catch (error) {
            console.error("Error al alternar favoritos:", error);
            alert("Error al alternar favoritos.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Tooltip title={isFavorited ? 'Quitar de Favoritos' : 'Añadir a Favoritos'}>
            {/* El span es importante para que el tooltip funcione cuando el botón está deshabilitado */}
            <span>
                 <IconButton
                    aria-label="toggle favorite"
                    onClick={handleToggleFavorite}
                    disabled={isLoading}
                    color="secondary"
                >
                    {isFavorited ? <Favorite /> : <FavoriteBorder />}
                </IconButton>
            </span>
        </Tooltip>
    );
};

export default FavoritesButton;
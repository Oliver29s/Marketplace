import React, { useState } from 'react';
import { createReview } from '../../services/api';
import useAuthStore from '../../store/authStore';

const ReviewForm = ({ productId, onReviewSubmitted }) => {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const token = useAuthStore((state) => state.token);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!token) {
            setError("Debes iniciar sesión para dejar una reseña.");
            return;
        }
        if (rating === 0) {
            setError("Por favor, selecciona una calificación de estrellas.");
            return;
        }
        setIsLoading(true);
        setError('');
        setSuccess('');
        try {
            await createReview(productId, { rating, comment }, token);
            setSuccess("¡Gracias por tu reseña!");
            setRating(0);
            setComment('');
            if (onReviewSubmitted) {
                onReviewSubmitted();
            }
        } catch (err) {
            setError(err.message || "Error al enviar la reseña.");
            console.error("Error al enviar reseña:", err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="mt-3 mb-5 p-3 border border-gray-300 rounded-lg bg-white">
            <h3 className="text-lg font-semibold mb-2">Deja tu reseña</h3>
            {error && <div className="my-2 p-2 text-sm text-red-700 bg-red-100 rounded-lg">{error}</div>}
            {success && <div className="my-2 p-2 text-sm text-green-700 bg-green-100 rounded-lg">{success}</div>}
            
            <div className="my-2 flex items-center gap-2">
                <p>Tu calificación:</p>
                <div className="flex">
                    {[...Array(5)].map((_, i) => (
                        <svg key={i} className={`w-6 h-6 cursor-pointer ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20" onClick={() => !isLoading && setRating(i + 1)}>
                            <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                        </svg>
                    ))}
                </div>
            </div>

            <textarea
                placeholder="Tu comentario (opcional)"
                rows={4}
                className="w-full p-2 border border-gray-300 rounded-lg"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                disabled={isLoading}
            />
            <button type="submit" className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg disabled:bg-gray-400" disabled={isLoading}>
                {isLoading ? 'Enviando...' : 'Enviar Reseña'}
            </button>
        </form>
    );
};

export default ReviewForm;

import React from 'react';

const ReviewList = ({ reviews }) => {
    return (
        <div>
            <h3 className="text-lg font-bold text-[#181111] mb-2">Opiniones sobre el Vendedor</h3>
            {reviews.length === 0 ? (
                <p className="text-gray-500 my-2">Este vendedor aún no tiene reseñas. ¡Sé el primero en dejar una!</p>
            ) : (
                <ul className="w-full bg-white rounded-lg">
                    {reviews.map((review, index) => (
                        <li key={review.id}>
                            <div className="flex items-start py-4">
                                <div className="mr-4">
                                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-600">
                                        {review.reviewer_id.toString()[0]}
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center">
                                        <p className="font-bold">Usuario {review.reviewer_id}</p>
                                    </div>
                                    <div className="flex items-center my-1">
                                        {[...Array(5)].map((_, i) => (
                                            <svg key={i} className={`w-5 h-5 ${i < review.rating ? 'text-yellow-400' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                                            </svg>
                                        ))}
                                    </div>
                                    <p className="text-gray-700">{review.comment}</p>
                                </div>
                            </div>
                            {index < reviews.length - 1 && <hr className="border-gray-200" />}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default ReviewList;

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProduct, getUserReviews } from '../services/api';
import ReviewList from '../components/ReviewList/ReviewList';
import ReviewForm from '../components/ReviewForm/ReviewForm';

const ProductDetailPage = () => {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [sellerRating, setSellerRating] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchProductAndReviews = useCallback(async () => {
        setError(null);
        try {
            const productData = await getProduct(id);
            setProduct(productData);

            if (productData && productData.user_id) {
                const reviewsData = await getUserReviews(productData.user_id);
                setReviews(reviewsData);

                if (reviewsData.length > 0) {
                    const totalRating = reviewsData.reduce((sum, review) => sum + review.rating, 0);
                    setSellerRating(totalRating / reviewsData.length);
                } else {
                    setSellerRating(0);
                }
            }
        } catch (err) {
            setError("Error al cargar los detalles del producto. Por favor, vuelve a intentarlo.");
            console.error("Error fetching product or reviews:", err);
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        setIsLoading(true);
        fetchProductAndReviews();
    }, [fetchProductAndReviews]);

    const handleReviewSubmitted = () => {
        if(product && product.user_id) {
            getUserReviews(product.user_id).then(reviewsData => {
                setReviews(reviewsData);
                if (reviewsData.length > 0) {
                    const totalRating = reviewsData.reduce((sum, review) => sum + review.rating, 0);
                    setSellerRating(totalRating / reviewsData.length);
                } else {
                    setSellerRating(0);
                }
            });
        }
    }

    if (isLoading) {
        return <div className="flex justify-center items-center h-screen"><p>Loading...</p></div>;
    }

    if (error) {
        return <div className="container mx-auto mt-4"><p className="text-red-500">{error}</p></div>;
    }

    if (!product) {
        return <div className="container mx-auto mt-4"><p>No se encontró el producto.</p></div>;
    }

    return (
        <div style={{fontFamily: '"Plus Jakarta Sans", "Noto Sans", sans-serif'}}>
            <div className="flex flex-wrap gap-2 p-4">
                <a className="text-[#886364] text-base font-medium leading-normal" href="#">{product.category}</a>
                <span className="text-[#886364] text-base font-medium leading-normal">/</span>
                <span className="text-[#181111] text-base font-medium leading-normal">{product.title}</span>
            </div>
            <div className="flex w-full grow bg-white @container p-4">
                <div className="w-full gap-1 overflow-hidden bg-white @[480px]:gap-2 aspect-[3/2] rounded-xl flex">
                    <div
                        className="w-full bg-center bg-no-repeat bg-cover aspect-auto rounded-none flex-1"
                        style={{ backgroundImage: `url(${product.image_url || 'https://via.placeholder.com/600x400.png?text=No+Image'})` }}
                    ></div>
                </div>
            </div>
            <h1 className="text-[#181111] text-[22px] font-bold leading-tight tracking-[-0.015em] px-4 text-left pb-3 pt-5">{product.title}</h1>
            <p className="text-[#181111] text-base font-normal leading-normal pb-3 pt-1 px-4">
                {product.description}
            </p>
            <h3 className="text-[#181111] text-lg font-bold leading-tight tracking-[-0.015em] px-4 pb-2 pt-4">Seller Information</h3>
            <div className="flex items-center gap-4 bg-white px-4 min-h-[72px] py-2">
                <div
                    className="bg-center bg-no-repeat aspect-square bg-cover rounded-full h-14 w-fit"
                    style={{ backgroundImage: `url("https://i.pravatar.cc/150?u=${product.user_id}")` }}
                ></div>
                <div className="flex flex-col justify-center">
                    <p className="text-[#181111] text-base font-medium leading-normal line-clamp-1">Usuario {product.user_id}</p>
                </div>
            </div>
            <div className="flex justify-stretch">
              <div className="flex flex-1 gap-3 flex-wrap px-4 py-3 justify-between">
                <Link to={`/chat?receiverId=${product.user_id}`} className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-10 px-4 bg-[#f4f0f0] text-[#181111] text-sm font-bold leading-normal tracking-[0.015em]">
                  <span className="truncate">Chat with Seller</span>
                </Link>
              </div>
            </div>
            <div className="mt-5">
                <ReviewList reviews={reviews} />
                <ReviewForm productId={id} onReviewSubmitted={handleReviewSubmitted} />
            </div>
        </div>
    );
};

export default ProductDetailPage;

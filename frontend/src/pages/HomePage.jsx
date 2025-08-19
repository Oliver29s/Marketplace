import React, { useState, useEffect, useCallback } from 'react';
import SearchBar from '../components/SearchBar/SearchBar';
import ProductList from '../components/ProductList/ProductList';
import { getProducts } from '../services/api';

const HomePage = () => {
    const [products, setProducts] = useState([]);
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [searchParams, setSearchParams] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchProducts = useCallback(async (params) => {
        setIsLoading(true);
        setError(null);
        try {
            const cleanParams = {};
            for (const key in params) {
                if (params[key] !== '' && params[key] !== null && params[key] !== undefined) {
                    cleanParams[key] = params[key];
                }
            }
            const data = await getProducts(cleanParams);
            setProducts(data);

            const featured = data.slice(0, 3);
            setFeaturedProducts(featured);

        } catch (err) {
            setError('No se pudieron cargar los productos. Por favor, inténtalo de nuevo más tarde.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProducts(searchParams);
    }, [fetchProducts, searchParams]);

    const handleSearch = (params) => {
        setSearchParams(params);
    };

    return (
        <div className="pb-3">
            <div className="flex border-b border-[#dbe2e6] px-4 gap-8">
                <a className="flex flex-col items-center justify-center border-b-[3px] border-b-[#111518] text-[#111518] gap-1 pb-[7px] pt-2.5" href="#">
                    <div className="text-[#111518]" data-icon="Car" data-size="24px" data-weight="fill">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24px" height="24px" fill="currentColor" viewBox="0 0 256 256">
                            <path d="M240,112H229.2L201.42,49.5A16,16,0,0,0,186.8,40H69.2a16,16,0,0,0-14.62,9.5L26.8,112H16a8,8,0,0,0,0,16h8v80a16,16,0,0,0,16,16H64a16,16,0,0,0,16-16V192h96v16a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V128h8a8,8,0,0,0,0-16ZM80,160H64a8,8,0,0,1,0-16H80a8,8,0,0,1,0,16Zm96,0a8,8,0,0,1,0-16h16a8,8,0,0,1,0,16Z"></path>
                        </svg>
                    </div>
                    <p className="text-[#111518] text-sm font-bold leading-normal tracking-[0.015em]">Vehicles</p>
                </a>
            </div>
            <h2 className="text-[#111518] text-[22px] font-bold leading-tight tracking-[-0.015em] px-4 pb-3 pt-5">Near You</h2>
            <div className="flex overflow-y-auto [-ms-scrollbar-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {isLoading ? (
                    <div className="flex justify-center w-full">
                        <p>Loading...</p>
                    </div>
                ) : error ? (
                    <div className="flex justify-center w-full">
                        <p>{error}</p>
                    </div>
                ) : (
                    <ProductList products={featuredProducts} />
                )}
            </div>
            <h2 className="text-[#111518] text-[22px] font-bold leading-tight tracking-[-0.015em] px-4 pb-3 pt-5">Discoveries for You</h2>
            <SearchBar onSearch={handleSearch} isLoading={isLoading} />
            {isLoading ? (
                <div className="flex justify-center w-full">
                    <p>Loading...</p>
                </div>
            ) : error ? (
                <div className="flex justify-center w-full">
                    <p>{error}</p>
                </div>
            ) : (
                <ProductList products={products} />
            )}
        </div>
    );
};

export default HomePage;

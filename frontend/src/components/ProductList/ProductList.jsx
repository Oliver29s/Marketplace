import React from 'react';
import { Link } from 'react-router-dom';

const ProductList = ({ products, showActions, onEdit, onDelete }) => {
    if (!products || products.length === 0) {
        return (
            <div className="text-center mt-5 py-5">
                <h6 className="text-lg">No se encontraron productos.</h6>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(158px,1fr))] gap-3 p-4">
            {products.map((product) => (
                <div key={product.id} className="flex flex-col gap-3 pb-3">
                    <Link to={`/products/${product.id}`}>
                        <div
                            className="w-full bg-center bg-no-repeat aspect-square bg-cover rounded-lg"
                            style={{ backgroundImage: `url(${product.image_url || 'https://via.placeholder.com/300x140.png?text=No+Image'})` }}
                        ></div>
                    </Link>
                    <div>
                        <p className="text-[#111518] text-base font-medium leading-normal">{product.title}</p>
                        <p className="text-[#5f7a8c] text-sm font-normal leading-normal">${product.price}</p>
                    </div>
                    {showActions && (
                        <div className="flex gap-2">
                            <button onClick={() => onEdit(product)} className="text-sm font-medium text-blue-600 hover:underline">Edit</button>
                            <button onClick={() => onDelete(product.id)} className="text-sm font-medium text-red-600 hover:underline">Delete</button>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default ProductList;

import React, { useEffect, useState, useCallback } from 'react';
import { getDashboard, createProduct, updateProduct, deleteProduct } from '../services/api';
import useAuthStore from '../store/authStore';
import ProductList from '../components/ProductList/ProductList';
import ProductForm from '../components/ProductForm/ProductForm';
import { useNavigate } from 'react-router-dom';

const DashboardPage = () => {
    const [dashboardData, setDashboardData] = useState({ products: [], favorites: [] });
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [tabValue, setTabValue] = useState(0);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const token = useAuthStore((state) => state.token);
    const navigate = useNavigate();

    const fetchDashboardData = useCallback(async () => {
        if (!token) {
            navigate('/auth');
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            const data = await getDashboard(token);
            setDashboardData(data);
        } catch (err) {
            setError("No se pudo cargar la información del panel. Por favor, inténtalo de nuevo.");
            console.error("Error fetching dashboard data:", err);
        } finally {
            setIsLoading(false);
        }
    }, [token, navigate]);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const handleOpenForm = (product = null) => {
        setEditingProduct(product);
        setIsFormOpen(true);
    };

    const handleCloseForm = () => {
        setEditingProduct(null);
        setIsFormOpen(false);
    };

    const handleSubmitForm = async (formData) => {
        try {
            if (editingProduct) {
                await updateProduct(editingProduct.id, formData, token);
            } else {
                await createProduct(formData, token);
            }
            fetchDashboardData();
            handleCloseForm();
        } catch (error) {
            console.error("Error submitting product form:", error);
            setError("Error al guardar el producto.");
        }
    };

    const handleDeleteProduct = async (productId) => {
        try {
            await deleteProduct(productId, token);
            fetchDashboardData();
        } catch (error) {
            console.error("Error deleting product:", error);
            setError("Error al eliminar el producto.");
        }
    };

    if (isLoading) {
        return <div className="flex justify-center items-center h-screen"><p>Loading...</p></div>;
    }

    if (error) {
        return <div className="container mx-auto mt-4"><p className="text-red-500">{error}</p></div>;
    }

    return (
        <div className="container mx-auto mt-4 mb-4">
            <div className="flex justify-between items-center mb-2">
                <h1 className="text-2xl font-bold">Mi Panel de Control</h1>
                <button onClick={() => handleOpenForm()} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Crear Producto</button>
            </div>
            
            <ProductForm 
                open={isFormOpen} 
                onClose={handleCloseForm} 
                onSubmit={handleSubmitForm} 
                product={editingProduct} 
            />

            <div className="w-full">
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        <button onClick={() => setTabValue(0)} className={`${tabValue === 0 ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                            Mis Productos (${dashboardData.products.length})
                        </button>
                        <button onClick={() => setTabValue(1)} className={`${tabValue === 1 ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                            Mis Favoritos (${dashboardData.favorites.length})
                        </button>
                    </nav>
                </div>
                <div className="pt-3">
                    {tabValue === 0 && (
                        <ProductList 
                            products={dashboardData.products} 
                            showActions={true}
                            onEdit={handleOpenForm}
                            onDelete={handleDeleteProduct}
                        />
                    )}
                    {tabValue === 1 && (
                        <ProductList products={dashboardData.favorites} />
                    )}
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;

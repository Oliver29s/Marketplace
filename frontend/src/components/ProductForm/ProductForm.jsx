import React, { useState, useEffect } from 'react';
import { Box, Button, TextField, Typography, Modal, Paper } from '@mui/material';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
};

const ProductForm = ({ open, onClose, onSubmit, product }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    image_url: ''
  });

  useEffect(() => {
    if (product) {
      setFormData(product);
    } else {
      setFormData({
        title: '',
        description: '',
        price: '',
        category: '',
        image_url: ''
      });
    }
  }, [product]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby="product-form-title"
    >
      <Paper sx={style}>
        <Typography id="product-form-title" variant="h6" component="h2">
          {product ? 'Editar Producto' : 'Crear Producto'}
        </Typography>
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
          <TextField
            fullWidth
            margin="normal"
            name="title"
            label="Título"
            value={formData.title}
            onChange={handleChange}
            required
          />
          <TextField
            fullWidth
            margin="normal"
            name="description"
            label="Descripción"
            value={formData.description}
            onChange={handleChange}
            multiline
            rows={4}
            required
          />
          <TextField
            fullWidth
            margin="normal"
            name="price"
            label="Precio"
            type="number"
            value={formData.price}
            onChange={handleChange}
            required
          />
          <TextField
            fullWidth
            margin="normal"
            name="category"
            label="Categoría"
            value={formData.category}
            onChange={handleChange}
            required
          />
          <TextField
            fullWidth
            margin="normal"
            name="image_url"
            label="URL de la Imagen"
            value={formData.image_url}
            onChange={handleChange}
          />
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
            <Button onClick={onClose} sx={{ mr: 1 }}>Cancelar</Button>
            <Button type="submit" variant="contained">{product ? 'Guardar Cambios' : 'Crear'}</Button>
          </Box>
        </Box>
      </Paper>
    </Modal>
  );
};

export default ProductForm;

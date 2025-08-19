import React, { useState, useEffect } from 'react';
import { Container, Box, Typography, CircularProgress, Alert } from '@mui/material';
import Chat from '../components/Chat';
import { useLocation } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const ChatPage = () => {
    const { token, user } = useAuthStore();
    const [receiverId, setReceiverId] = useState(null);
    const location = useLocation();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const rId = params.get('receiverId');
        if (rId) {
            setReceiverId(parseInt(rId));
        }
    }, [location]);

    if (!token || !user || !user.id) {
        return (
            <Container sx={{ mt: 4 }}>
                <Alert severity="warning">Debes iniciar sesión para poder chatear.</Alert>
            </Container>
        );
    }

    if (!receiverId) {
        return (
            <Container sx={{ mt: 4 }}>
                <Alert severity="info">Selecciona un usuario para comenzar a chatear.</Alert>
            </Container>
        );
    }

    return (
        <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom>
                Chat con Usuario {receiverId}
            </Typography>
            <Chat userId={user.id} receiverId={receiverId} token={token} />
        </Container>
    );
};

export default ChatPage;

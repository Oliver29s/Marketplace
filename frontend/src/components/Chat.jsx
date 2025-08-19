import React, { useState, useEffect, useRef } from 'react';
import { Box, TextField, Button, Paper, Typography, List, ListItem, ListItemText, Avatar } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import chatService from '../services/ChatService';

const Chat = ({ userId, receiverId, token }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages]);

    useEffect(() => {
        if (token) {
            chatService.connect(
                token,
                (message) => {
                    setMessages((prevMessages) => [...prevMessages, message]);
                },
                () => console.log('Chat disconnected'),
                (error) => console.error('Chat error:', error)
            );
        }

        return () => {
            chatService.disconnect();
        };
    }, [token]);

    const handleSendMessage = () => {
        if (newMessage.trim() && receiverId) {
            chatService.sendMessage(newMessage, receiverId);
            setNewMessage('');
        }
    };

    return (
        <Paper elevation={3} sx={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
                <List>
                    {messages.map((msg, index) => (
                        <ListItem key={index} sx={{ display: 'flex', justifyContent: msg.sender_id === userId ? 'flex-end' : 'flex-start' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                {msg.sender_id !== userId && <Avatar sx={{ mr: 1 }}>R</Avatar>}
                                <Paper elevation={1} sx={{ p: 1.5, bgcolor: msg.sender_id === userId ? 'primary.main' : 'grey.300', color: msg.sender_id === userId ? 'white' : 'black' }}>
                                    <ListItemText primary={msg.content} />
                                </Paper>
                                {msg.sender_id === userId && <Avatar sx={{ ml: 1 }}>U</Avatar>}
                            </Box>
                        </ListItem>
                    ))}
                </List>
                <div ref={messagesEndRef} />
            </Box>
            <Box sx={{ p: 2, display: 'flex', alignItems: 'center' }}>
                <TextField
                    fullWidth
                    variant="outlined"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Escribe tu mensaje..."
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSendMessage}
                    sx={{ ml: 2 }}
                    endIcon={<SendIcon />}
                >
                    Enviar
                </Button>
            </Box>
        </Paper>
    );
};

export default Chat; 
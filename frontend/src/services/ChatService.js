// frontend/src/services/ChatService.js
class ChatService {
    constructor() {
        this.socket = null;
        this.onMessageCallback = null;
        this.onCloseCallback = null;
        this.onErrorCallback = null;
    }

    connect(token, onMessage, onClose, onError) {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            return; // Already connected
        }

        this.onMessageCallback = onMessage;
        this.onCloseCallback = onClose;
        this.onErrorCallback = onError;

        // Use the service name 'backend' as defined in docker-compose for inter-container communication
        // When running locally outside of docker-compose, use 'localhost'
        const wsUrl = `ws://${window.location.hostname === 'localhost' ? 'localhost' : 'backend'}:8000/chat/ws?token=${token}`;
        this.socket = new WebSocket(wsUrl);

        this.socket.onopen = () => {
            console.log('WebSocket connected');
        };

        this.socket.onmessage = (event) => {
            if (this.onMessageCallback) {
                this.onMessageCallback(JSON.parse(event.data));
            }
        };

        this.socket.onclose = (event) => {
            console.log('WebSocket disconnected', event);
            if (this.onCloseCallback) {
                this.onCloseCallback(event);
            }
        };

        this.socket.onerror = (error) => {
            console.error('WebSocket error:', error);
            if (this.onErrorCallback) {
                this.onErrorCallback(error);
            }
        };
    }

    sendMessage(message, receiverId) {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            const messageData = {
                content: message,
                receiver_id: receiverId // Ensure this is sent
            };
            this.socket.send(JSON.stringify(messageData));
        } else {
            console.error('WebSocket is not connected.');
        }
    }

    disconnect() {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.close();
            this.socket = null;
        }
    }
}

const chatService = new ChatService();
export default chatService; 
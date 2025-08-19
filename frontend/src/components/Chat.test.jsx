// frontend/src/components/Chat.test.jsx
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Chat from './Chat';
import chatService from '../services/ChatService';

// Mock the chatService
vi.mock('../services/ChatService', () => ({
  default: {
    connect: vi.fn(),
    sendMessage: vi.fn(),
    disconnect: vi.fn(),
  },
}));

describe('Chat Component', () => {
  const mockUserId = 1;
  const mockReceiverId = 2;
  const mockToken = 'mock-jwt-token';

  it('renders without crashing', () => {
    render(<Chat userId={mockUserId} receiverId={mockReceiverId} token={mockToken} />);
    expect(screen.getByPlaceholderText('Type your message...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument();
  });

  it('calls chatService.connect on mount', () => {
    render(<Chat userId={mockUserId} receiverId={mockReceiverId} token={mockToken} />);
    expect(chatService.connect).toHaveBeenCalledTimes(1);
    expect(chatService.connect).toHaveBeenCalledWith(
      mockToken,
      expect.any(Function),
      expect.any(Function),
      expect.any(Function)
    );
  });

  it('calls chatService.disconnect on unmount', () => {
    const { unmount } = render(<Chat userId={mockUserId} receiverId={mockReceiverId} token={mockToken} />);
    unmount();
    expect(chatService.disconnect).toHaveBeenCalledTimes(1);
  });

  it('sends a message when the send button is clicked', () => {
    render(<Chat userId={mockUserId} receiverId={mockReceiverId} token={mockToken} />);
    const input = screen.getByPlaceholderText('Type your message...');
    const sendButton = screen.getByRole('button', { name: /send/i });

    fireEvent.change(input, { target: { value: 'Hello, Vitest!' } });
    fireEvent.click(sendButton);

    expect(chatService.sendMessage).toHaveBeenCalledTimes(1);
    expect(chatService.sendMessage).toHaveBeenCalledWith('Hello, Vitest!', mockReceiverId);
    expect(input.value).toBe(''); // Input should be cleared
  });

  // This test demonstrates how to simulate an incoming message from the WebSocket
  it('displays incoming messages', () => {
    render(<Chat userId={mockUserId} receiverId={mockReceiverId} token={mockToken} />);

    // Get the onMessage callback passed to chatService.connect
    const onMessageCallback = chatService.connect.mock.calls[0][1];

    const incomingMessage = {
      sender_id: mockReceiverId,
      content: 'Hi there!',
      receiver_id: mockUserId,
    };
    onMessageCallback(incomingMessage);

    expect(screen.getByText(/Hi there!/i)).toBeInTheDocument();
    expect(screen.getByText(`User ${mockReceiverId}:`)).toBeInTheDocument();
  });
}); 
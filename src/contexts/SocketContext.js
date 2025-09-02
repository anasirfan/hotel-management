'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [updates, setUpdates] = useState({
    orders: [],
    roomService: [],
    reception: [],
    lights: []
  });
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      // Initialize socket connection when user is authenticated
      const newSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'ws://localhost:3001', {
        auth: {
          token: user.id,
          role: user.role
        }
      });

      newSocket.on('connect', () => {
        setConnected(true);
        console.log('Connected to hotel automation backend');
      });

      newSocket.on('disconnect', () => {
        setConnected(false);
        console.log('Disconnected from backend');
      });

      // Listen for different types of updates
      newSocket.on('order_update', (data) => {
        setUpdates(prev => ({
          ...prev,
          orders: [data, ...prev.orders.slice(0, 49)] // Keep last 50 orders
        }));
      });

      newSocket.on('cleaning_update', (data) => {
        setUpdates(prev => ({
          ...prev,
          roomService: [data, ...prev.roomService.slice(0, 49)]
        }));
      });

      newSocket.on('reception_update', (data) => {
        setUpdates(prev => ({
          ...prev,
          reception: [data, ...prev.reception.slice(0, 49)]
        }));
      });

      newSocket.on('lights_update', (data) => {
        setUpdates(prev => ({
          ...prev,
          lights: [data, ...prev.lights.slice(0, 49)]
        }));
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, [user]);

  const emitUpdate = (eventType, data) => {
    if (socket && connected) {
      socket.emit(eventType, data);
    }
  };

  const value = {
    socket,
    connected,
    updates,
    emitUpdate
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

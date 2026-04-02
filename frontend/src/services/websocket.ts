import io, { Socket } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000';

let socket: Socket | null = null;

export const initWebSocket = (token: string): Socket => {
  if (socket?.connected) return socket;

  socket = io(WS_URL, {
    auth: {
      token,
    },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
    transports: ['websocket'],
  });

  socket.on('connect', () => {
    console.log('WebSocket connected');
  });

  socket.on('disconnect', () => {
    console.log('WebSocket disconnected');
  });

  socket.on('error', (error) => {
    console.error('WebSocket error:', error);
  });

  return socket;
};

export const getSocket = (): Socket | null => socket;

export const disconnectWebSocket = () => {
  if (socket?.connected) {
    socket.disconnect();
    socket = null;
  }
};

export const subscribeToIncidentUpdates = (
  incidentId: string,
  callback: (data: any) => void
) => {
  if (!socket) return;
  socket.on(`incident:${incidentId}:update`, callback);
  return () => {
    socket?.off(`incident:${incidentId}:update`, callback);
  };
};

export const subscribeToAlerts = (callback: (data: any) => void) => {
  if (!socket) return;
  socket.on('alert:new', callback);
  return () => {
    socket?.off('alert:new', callback);
  };
};

export const subscribeToLocationUpdates = (callback: (data: any) => void) => {
  if (!socket) return;
  socket.on('location:update', callback);
  return () => {
    socket?.off('location:update', callback);
  };
};

export const subscribeToDispatchUpdates = (callback: (data: any) => void) => {
  if (!socket) return;
  socket.on('dispatch:update', callback);
  return () => {
    socket?.off('dispatch:update', callback);
  };
};

export const emitUpdateLocation = (latitude: number, longitude: number) => {
  if (socket?.connected) {
    socket.emit('location:update', { latitude, longitude });
  }
};

export const emitAcceptDispatch = (dispatchId: string) => {
  if (socket?.connected) {
    socket.emit('dispatch:accept', { dispatchId });
  }
};

export const emitUpdateDispatchStatus = (dispatchId: string, status: string) => {
  if (socket?.connected) {
    socket.emit('dispatch:status', { dispatchId, status });
  }
};

export const emitResponderStatusChange = (status: string) => {
  if (socket?.connected) {
    socket.emit('responder:status', { status });
  }
};

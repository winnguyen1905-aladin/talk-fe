import { useEffect, useCallback, useRef } from 'react';
import socketService from '../socket/Socket';

export type SocketEventHandler = (...args: any[]) => void;

interface SocketEvents {
  [eventName: string]: SocketEventHandler;
}

export const useSocket = () => {
  const listenersRef = useRef<Map<string, SocketEventHandler>>(new Map());

  const listen = useCallback((event: string, handler: SocketEventHandler) => {
    // Remove existing listener if any
    if (listenersRef.current.has(event)) {
      socketService.offListener(event, listenersRef.current.get(event)!);
    }
    
    // Add new listener
    listenersRef.current.set(event, handler);
    socketService.listen(event, handler);
  }, []);

  const emit = useCallback((event: string, data?: any) => {
    socketService.emit(event, data);
  }, []);

  const removeListener = useCallback((event: string) => {
    const handler = listenersRef.current.get(event);
    if (handler) {
      socketService.offListener(event, handler);
      listenersRef.current.delete(event);
    }
  }, []);

  const setupListeners = useCallback((events: SocketEvents) => {
    Object.entries(events).forEach(([event, handler]) => {
      listen(event, handler);
    });
  }, [listen]);

  // Cleanup all listeners on unmount
  useEffect(() => {
    return () => {
      listenersRef.current.forEach((handler, event) => {
        socketService.offListener(event, handler);
      });
      listenersRef.current.clear();
    };
  }, []);

  return {
    listen,
    emit,
    removeListener,
    setupListeners,
  };
};

export default useSocket; 

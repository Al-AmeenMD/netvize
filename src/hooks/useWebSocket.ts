import { useState, useEffect, useRef } from 'react';

interface UseWebSocketProps {
  url: string;
  onMessage?: (data: any) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

export const useWebSocket = ({ url, onMessage, onConnect, onDisconnect }: UseWebSocketProps) => {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = () => {
    let ws: WebSocket | null = null;
    try {
      ws = new window.WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setError(null);
        onConnect?.();
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onMessage?.(data);
        } catch (err) {
          // Ignore parse errors
        }
      };

      ws.onerror = (err) => {
        setError('WebSocket error');
      };

      ws.onclose = () => {
        setIsConnected(false);
        onDisconnect?.();
      };

      return () => {
        ws?.close();
        setIsConnected(false);
        onDisconnect?.();
      };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
      setIsConnected(false);
    }
  };

  const disconnect = () => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    setIsConnected(false);
    onDisconnect?.();
  };

  const sendMessage = (message: any) => {
    // In a real implementation, you would send via WebSocket
    console.log('Sending message:', message);
  };

  useEffect(() => {
    const cleanup = connect();
    
    return () => {
      cleanup?.();
      disconnect();
    };
  }, [url]);

  return {
    isConnected,
    error,
    sendMessage,
    connect,
    disconnect
  };
};
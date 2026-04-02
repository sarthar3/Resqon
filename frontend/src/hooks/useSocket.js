import React from "react";

export default function useSocket(onMessage) {
  const socketRef = React.useRef(null);

  React.useEffect(() => {
    const ws = new WebSocket("ws://127.0.0.1:8000/ws");
    socketRef.current = ws;

    ws.onopen = () => {
      console.log("🟢 WebSocket connected");
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (onMessage) onMessage(data);
      } catch (e) {
        console.error("Socket parse error", e);
      }
    };

    ws.onerror = (e) => {
      console.error("WebSocket error", e);
    };

    ws.onclose = () => {
      console.log("🔴 WebSocket disconnected");
    };

    return () => {
      ws.close();
    };
  }, [onMessage]);

  return socketRef.current;
}
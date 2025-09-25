import React, { useEffect, useRef, useState } from "react";
import { WebSocketContext } from "./WebSocketContext";
import { WS_URL } from "../config/wsConfig";

export default function WebSocketProvider({ children }) {
  const socketRef = useRef(null);
  const [sessionId, setSessionId] = useState(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const ws = new WebSocket(WS_URL);
    socketRef.current = ws;

    ws.addEventListener("open", () => {
      console.log("[WS] connected:", WS_URL);
      setConnected(true);
    });

    ws.addEventListener("message", (ev) => {
      try {
        const msg = JSON.parse(ev.data);

        if (msg?.type === "session" && msg?.sessionId) {
          setSessionId(msg.sessionId);
        }

        if (msg?.type === "chat") {
          setMessages((prev) => [...prev, msg]);
        }
      } catch (e) {
        console.error("WS parse error:", e);
      }
    });

    ws.addEventListener("close", () => {
      console.log("[WS] closed");
      setConnected(false);
      setSessionId(null);
    });

    return () => {
      ws.close();
      socketRef.current = null;
    };
  }, []);

  const sendMessage = (roomId, content, sender = "User") => {
    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN)
      return;

    const payload = {
      type: "chat",
      roomId,
      from: sender,
      message: content,
      timestamp: new Date().toISOString(),
    };
    socketRef.current.send(JSON.stringify(payload));
  };

  const send = (payload) => {
    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN)
      return;
    socketRef.current.send(JSON.stringify(payload));
  };

  return (
    <WebSocketContext.Provider
      value={{
        ws: socketRef.current,
        connected,
        sessionId,
        messages,
        send,
        sendMessage,
      }}
    >
      {children}
    </WebSocketContext.Provider>
  );
}

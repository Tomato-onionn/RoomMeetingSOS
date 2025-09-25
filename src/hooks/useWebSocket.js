import { useContext } from "react";
import { WebSocketContext } from "../contexts/WebSocketContext";

export default function useWebSocket() {
  const ctx = useContext(WebSocketContext);

  if (!ctx) {
    throw new Error("useWebSocket must be used inside WebSocketProvider");
  }

  return {
    send: ctx.send,
    addListener: ctx.addListener,
    sessionId: ctx.sessionId,
    connected: ctx.connected,
  };
}

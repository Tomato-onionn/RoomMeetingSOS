import { useState, useEffect } from "react";
import useWebSocket from "./useWebSocket";

export default function useMeeting() {
  const { send, addListener, sessionId } = useWebSocket();

  const [roomId, setRoomId] = useState(null);

  // Chat
  const [chatMessages, setChatMessages] = useState([]);

  // Signaling (cho call / share màn hình)
  const [peers, setPeers] = useState({});

  useEffect(() => {
    const unsub = addListener(null, (msg) => {
      switch (msg.type) {
        case "chat":
          setChatMessages((prev) => [
            ...prev,
            {
              from: msg.from,
              message: msg.message,
              timestamp: msg.timestamp,
            },
          ]);
          break;

        case "user-joined-room":
          console.log("[MEETING] User joined:", msg.sid);
          break;

        case "user-left":
          console.log("[MEETING] User left:", msg.sid);
          break;

        case "user-joined":
        case "return-signal":
        case "ice-candidate":
          setPeers((prev) => ({ ...prev, lastSignal: msg }));
          break;

        default:
          break;
      }
    });
    return unsub;
  }, [addListener]);

  // Gửi tin nhắn chat
  const sendMessage = (roomId, text, from) => {
    if (!text) return;
    send({
      type: "chat",
      roomId,
      message: text,
      from,
    });
  };

  // Join phòng
  const joinRoom = (id) => {
    setRoomId(id);
    send({ type: "join-room", roomId: id });
  };

  return {
    roomId,
    joinRoom,
    chatMessages,
    sendMessage,
    sessionId,
    peers,
  };
}

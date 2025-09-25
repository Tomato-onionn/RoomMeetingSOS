import React, { useEffect, useState } from "react";
import axios from "axios";
import useMeeting from "../../../hooks/useMeeting";

export default function ChatBox() {
  const { roomId, chatMessages, sendMessage, sessionId } = useMeeting();
  const [allMessages, setAllMessages] = useState([]);
  const [input, setInput] = useState("");

  // Load message history khi join phòng
  useEffect(() => {
    if (!roomId) return;
    axios
      .get(`http://localhost:8080/api/chat/${roomId}`)
      .then((res) => setAllMessages(res.data))
      .catch((err) => console.error("Load messages error:", err));
  }, [roomId]);

  // Merge realtime messages vào allMessages
  useEffect(() => {
    if (chatMessages && chatMessages.length > 0) {
      setAllMessages((prev) => [...prev, ...chatMessages]);
    }
  }, [chatMessages]);

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(roomId, input, sessionId || "Me");
    setInput("");
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 flex flex-col h-80">
      <div className="flex-1 overflow-y-auto space-y-2">
        {allMessages.map((m, i) => (
          <div key={i} className="text-sm">
            <b>{m.from || m.sender}:</b> {m.message || m.content}
          </div>
        ))}
      </div>
      <div className="flex gap-2 mt-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 border rounded px-2 py-1"
          placeholder="Nhập tin nhắn..."
        />
        <button
          onClick={handleSend}
          className="px-4 py-1 bg-orange-500 text-white rounded"
        >
          Gửi
        </button>
      </div>
    </div>
  );
}

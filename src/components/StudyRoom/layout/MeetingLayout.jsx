// src/components/StudyRoom/layout/MeetingLayout.jsx
import React from "react";
import { useParams } from "react-router-dom";
import WebSocketProvider from "../../../contexts/WebSocketProvider";
import WebRTCProvider from "../../../contexts/WebRTCProvider";
import VideoArea from "./VideoArea";
import Controls from "./Controls";
import SidebarParticipants from "./SidebarParticipants";
import ChatBox from "./ChatBox";

export default function MeetingLayout({ displayName = "Guest" }) {
  const { roomId } = useParams(); // lấy roomId từ URL

  if (!roomId) {
    return (
      <div className="flex items-center justify-center h-screen text-red-500">
        ⚠️ Không tìm thấy roomId trong URL
      </div>
    );
  }

  return (
    <WebSocketProvider>
      <WebRTCProvider roomId={roomId} displayName={displayName}>
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-[1200px] mx-auto grid grid-cols-3 gap-6">
            <div className="col-span-2 flex flex-col gap-4">
              <VideoArea />
              <Controls />
            </div>
            <div className="flex flex-col gap-4">
              <SidebarParticipants />
              <ChatBox />
            </div>
          </div>
        </div>
      </WebRTCProvider>
    </WebSocketProvider>
  );
}

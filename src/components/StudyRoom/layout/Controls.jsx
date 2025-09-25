// src/components/StudyRoom/layout/Controls.jsx
import React, { useState } from "react";
import useRTC from "../../../hooks/useRTC";

export default function Controls() {
  const {
    micOn,
    camOn,
    toggleMic,
    toggleCam,
    screenSharing,
    toggleScreenShare,
    leaveRoom,
  } = useRTC();

  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 flex justify-center gap-4">
      <button
        onClick={toggleMic}
        className="px-4 py-2 rounded-full bg-white shadow"
      >
        {micOn ? "Mute" : "Unmute"}
      </button>

      <button
        onClick={toggleCam}
        className="px-4 py-2 rounded-full bg-white shadow"
      >
        {camOn ? "Camera Off" : "Camera On"}
      </button>

      <button
        onClick={toggleScreenShare}
        className="px-4 py-2 rounded-full bg-white shadow"
      >
        {screenSharing ? "Stop Share" : "Share Screen"}
      </button>

      <button
        onClick={handleCopyLink}
        className="px-4 py-2 rounded-full bg-blue-600 text-white shadow"
      >
        {copied ? "Copied!" : "Copy Link"}
      </button>

      <button
        onClick={leaveRoom}
        className="px-4 py-2 rounded-full bg-red-600 text-white shadow"
      >
        Leave
      </button>
    </div>
  );
}

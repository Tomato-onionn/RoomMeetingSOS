import React, { useEffect, useRef, useState } from "react";
import { WebRTCContext } from "./WebRTCContext";
import useWebSocket from "../hooks/useWebSocket";
import { RTC_CONFIG } from "../config/wsConfig";

export default function WebRTCProvider({
  children,
  roomId,
  displayName = "Guest",
}) {
  const { send, sessionId } = useWebSocket();

  const localStreamRef = useRef(null);
  const peersRef = useRef({});
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState({});
  const [participants, setParticipants] = useState([]);
  const [chat, setChat] = useState([]);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);

  // init local media
  useEffect(() => {
    let active = true;
    async function initMedia() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        localStreamRef.current = stream;
        setLocalStream(stream);
      } catch (e) {
        console.error("getUserMedia error:", e);
      }
    }
    initMedia();
    return () => {
      active = false;
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // auto join
  useEffect(() => {
    if (!send || !sessionId || !roomId) return;
    send({ type: "join-room", roomId });
  }, [send, sessionId, roomId]);

  function sendChat(message) {
    if (!message) return;
    send({ type: "chat", roomId, message, from: displayName });
    setChat((prev) => [
      ...prev,
      { from: displayName, text: message, ts: Date.now() },
    ]);
  }

  function toggleMic() {
    const s = localStreamRef.current;
    if (!s) return;
    s.getAudioTracks().forEach((t) => (t.enabled = !t.enabled));
    setMicOn((prev) => !prev);
  }

  function toggleCam() {
    const s = localStreamRef.current;
    if (!s) return;
    s.getVideoTracks().forEach((t) => (t.enabled = !t.enabled));
    setCamOn((prev) => !prev);
  }

  return (
    <WebRTCContext.Provider
      value={{
        localStream,
        remoteStreams,
        participants,
        chat,
        sendChat,
        micOn,
        camOn,
        toggleMic,
        toggleCam,
      }}
    >
      {children}
    </WebRTCContext.Provider>
  );
}

// src/components/StudyRoom/layout/VideoArea.jsx
import React, { useEffect, useRef } from "react";
import useRTC from "../../../hooks/useRTC";

export default function VideoArea() {
  const { localStream, remoteStreams } = useRTC();
  const localVideoRef = useRef(null);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  return (
    <div className="bg-white rounded-lg shadow p-3">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h2 className="text-lg font-semibold">Meeting</h2>
          <div className="text-sm text-gray-500">Realtime video + chat</div>
        </div>
      </div>

      <div
        className="relative rounded overflow-hidden bg-gray-200"
        style={{ height: 480 }}
      >
        <video
          ref={localVideoRef}
          playsInline
          autoPlay
          muted
          className="w-full h-full object-cover bg-black"
        />

        {/* remote thumbnails on the right */}
        <div className="absolute top-3 right-3 flex flex-col gap-3 max-h-[85%] overflow-auto">
          {Object.entries(remoteStreams).map(([sid, stream]) => (
            <RemoteThumb key={sid} sid={sid} stream={stream} />
          ))}
        </div>
      </div>
    </div>
  );
}

function RemoteThumb({ sid, stream }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current && stream) {
      ref.current.srcObject = stream;
    }
  }, [stream]);
  return (
    <video
      ref={ref}
      playsInline
      autoPlay
      className="w-40 h-28 rounded-md shadow-lg object-cover bg-black"
    />
  );
}

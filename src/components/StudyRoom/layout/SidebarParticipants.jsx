// src/components/StudyRoom/layout/SidebarParticipants.jsx
import React from "react";
import useRTC from "../../../hooks/useRTC";

export default function SidebarParticipants() {
  const { participants, sessionId } = useRTC();

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h3 className="font-semibold mb-3">Participants</h3>
      <div className="flex flex-col gap-3">
        {participants.map((p) => (
          <div key={p} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-sm uppercase">
                {p?.slice?.(0, 2) ?? "U"}
              </div>
              <div>
                <div className="font-medium">
                  {p === sessionId ? "You" : `User ${p.slice(0, 4)}`}
                </div>
                <div className="text-xs text-gray-500">
                  {p === sessionId ? "Me" : "Joined"}
                </div>
              </div>
            </div>
            <div className="text-sm text-gray-400">●</div>
          </div>
        ))}
        {participants.length === 0 && (
          <div className="text-sm text-gray-500">No participants yet</div>
        )}
      </div>
    </div>
  );
}

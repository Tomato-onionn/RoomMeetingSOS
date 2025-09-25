// src/config/wsConfig.js
export const WS_URL = (typeof window !== 'undefined' && window.location ? (window.location.protocol === 'https:' ? 'wss://' : 'ws://') + window.location.host + '/ws/signaling' : 'ws://localhost:8080/ws/signaling');

export const RTC_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    // thêm TURN server ở production nếu cần
  ],
};

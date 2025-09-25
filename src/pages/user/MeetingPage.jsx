// client/src/pages/MeetingRoom.jsx
import React, { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import Peer from "simple-peer";

const SERVER_URL = import.meta.env.VITE_SERVER_URL || "http://localhost:5000";

export default function MeetingRoom({ roomId = "my-room", name = "Guest" }) {
  const [peers, setPeers] = useState([]); // [{peerID, stream}]
  const [messages, setMessages] = useState([]);
  const localVideoRef = useRef();
  const socketRef = useRef();
  const peersRef = useRef([]); // [{ peerID, peer }]
  const localStreamRef = useRef();

  useEffect(() => {
    socketRef.current = io(SERVER_URL, {
      transports: ["websocket"], // ép dùng websocket, tránh polling lỗi
    });

    // thử lấy mic + cam, nếu không có thì vẫn chạy mic
    Promise.allSettled([
      navigator.mediaDevices.getUserMedia({ audio: true }),
      navigator.mediaDevices.getUserMedia({ video: true }),
    ])
      .then((results) => {
        let combinedStream = new MediaStream();

        results.forEach((res) => {
          if (res.status === "fulfilled" && res.value) {
            res.value.getTracks().forEach((track) => {
              combinedStream.addTrack(track);
            });
          }
        });

        if (combinedStream.getTracks().length === 0) {
          alert("Không tìm thấy mic/camera. Hãy kiểm tra lại thiết bị.");
          return;
        }

        // lưu stream và hiển thị local video
        localStreamRef.current = combinedStream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = combinedStream;
        }

        // join room
        socketRef.current.emit("join-room", { roomId, name });

        // nhận danh sách users trong phòng
        socketRef.current.on("all-users", (users) => {
          const peersInit = users.map((userId) => {
            const peer = createPeer(
              userId,
              socketRef.current.id,
              combinedStream
            );
            peersRef.current.push({ peerID: userId, peer });
            return { peerID: userId, stream: null };
          });
          setPeers(peersInit);
        });

        // khi có user mới join
        socketRef.current.on("user-joined", (userId) => {
          const peer = addPeer(userId, combinedStream);
          peersRef.current.push({ peerID: userId, peer });
          setPeers((prev) => [...prev, { peerID: userId, stream: null }]);
        });

        // nhận signal từ server
        socketRef.current.on("signal", ({ from, signal }) => {
          const item = peersRef.current.find((p) => p.peerID === from);
          if (item) {
            item.peer.signal(signal);
          } else {
            const peer = addPeer(from, combinedStream);
            peersRef.current.push({ peerID: from, peer });
            setPeers((prev) => [...prev, { peerID: from, stream: null }]);
            peer.signal(signal);
          }
        });

        // khi user rời phòng
        socketRef.current.on("user-left", (userId) => {
          const item = peersRef.current.find((p) => p.peerID === userId);
          if (item) item.peer.destroy();
          peersRef.current = peersRef.current.filter(
            (p) => p.peerID !== userId
          );
          setPeers((prev) => prev.filter((p) => p.peerID !== userId));
        });

        // nhận chat
        socketRef.current.on("chat-message", (msg) => {
          setMessages((m) => [...m, msg]);
        });
      })
      .catch((err) => {
        console.error("getUserMedia error", err);
        alert("Không thể truy cập mic/camera. Hãy kiểm tra quyền.");
      });

    return () => {
      socketRef.current.disconnect();
      peersRef.current.forEach((p) => p.peer.destroy());
    };
  }, [roomId, name]);

  // Tạo peer với vai trò initiator (newcomer gọi user cũ)
  function createPeer(userId, callerId, stream) {
    const peer = new Peer({
      initiator: true,
      trickle: false,
      stream,
      config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] },
    });
    peer.on("signal", (signal) => {
      socketRef.current.emit("signal", { to: userId, from: callerId, signal });
    });
    peer.on("stream", (remoteStream) => {
      setPeers((prev) =>
        prev.map((p) =>
          p.peerID === userId ? { ...p, stream: remoteStream } : p
        )
      );
    });
    return peer;
  }

  // Tạo peer với vai trò non-initiator (user cũ nhận call từ newcomer)
  function addPeer(peerId, stream) {
    const peer = new Peer({
      initiator: false,
      trickle: false,
      stream,
      config: { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] },
    });
    peer.on("signal", (signal) => {
      socketRef.current.emit("signal", {
        to: peerId,
        from: socketRef.current.id,
        signal,
      });
    });
    peer.on("stream", (remoteStream) => {
      setPeers((prev) =>
        prev.map((p) =>
          p.peerID === peerId ? { ...p, stream: remoteStream } : p
        )
      );
    });
    return peer;
  }

  // gửi chat
  function sendChat(text) {
    if (!text) return;
    const payload = { roomId, message: text, name };
    socketRef.current.emit("chat-message", payload);
    setMessages((m) => [...m, { ...payload, from: "me", time: Date.now() }]);
  }

  // bật chia sẻ màn hình
  async function startScreenShare() {
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });
      const screenTrack = displayStream.getVideoTracks()[0];

      localVideoRef.current.srcObject = displayStream;

      peersRef.current.forEach(({ peer }) => {
        const pc = peer._pc;
        if (!pc) return;
        const sender = pc.getSenders().find((s) => s.track?.kind === "video");
        if (sender) sender.replaceTrack(screenTrack);
      });

      screenTrack.onended = () => {
        const camTrack = localStreamRef.current
          ?.getVideoTracks()
          .find((t) => t.readyState === "live");
        peersRef.current.forEach(({ peer }) => {
          const pc = peer._pc;
          if (!pc) return;
          const sender = pc.getSenders().find((s) => s.track?.kind === "video");
          if (sender && camTrack) sender.replaceTrack(camTrack);
        });
        localVideoRef.current.srcObject = localStreamRef.current;
      };
    } catch (err) {
      console.error("screen share failed", err);
    }
  }

  // mute/unmute
  function toggleAudio() {
    const tracks = localStreamRef.current?.getAudioTracks();
    if (tracks?.length) tracks.forEach((t) => (t.enabled = !t.enabled));
  }
  function toggleVideo() {
    const tracks = localStreamRef.current?.getVideoTracks();
    if (tracks?.length) tracks.forEach((t) => (t.enabled = !t.enabled));
  }

  return (
    <div style={{ display: "flex", gap: 12 }}>
      <div style={{ flex: 3 }}>
        <div>
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            style={{ width: 240, border: "1px solid #ccc" }}
          />
          <div>
            <button onClick={toggleAudio}>Mute/Unmute</button>
            <button onClick={toggleVideo}>Video On/Off</button>
            <button onClick={startScreenShare}>Share Screen</button>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 8,
            marginTop: 12,
          }}
        >
          {peers.map((p) => (
            <RemoteVideo key={p.peerID} stream={p.stream} peerID={p.peerID} />
          ))}
        </div>
      </div>

      <div style={{ flex: 1, borderLeft: "1px solid #ddd", paddingLeft: 12 }}>
        <Chat messages={messages} onSend={sendChat} />
      </div>
    </div>
  );
}

// component hiển thị video remote
function RemoteVideo({ stream }) {
  const ref = useRef();
  useEffect(() => {
    if (stream && ref.current) ref.current.srcObject = stream;
  }, [stream]);
  return <video ref={ref} autoPlay playsInline style={{ width: "100%" }} />;
}

// component chat
function Chat({ messages, onSend }) {
  const [text, setText] = useState("");
  return (
    <div>
      <div
        style={{
          height: 400,
          overflowY: "auto",
          border: "1px solid #eee",
          padding: 8,
        }}
      >
        {messages.map((m, i) => (
          <div key={i}>
            <b>{m.name || m.from}:</b> {m.message}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 8 }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Nhập tin nhắn..."
        />
        <button
          onClick={() => {
            onSend(text);
            setText("");
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

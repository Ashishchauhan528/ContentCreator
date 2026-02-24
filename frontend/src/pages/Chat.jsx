import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io(import.meta.env.VITE_SERVER_URL, {
  withCredentials: true
});

export default function Chat() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [receiverId, setReceiverId] = useState("");

  useEffect(() => {
    socket.on("connect", () => {
      console.log("Connected to socket:", socket.id);
    });

    socket.on("receiveMessage", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    socket.on("connect_error", (err) => {
      console.log("Socket auth error:", err.message);
    });

    return () => {
      socket.off("receiveMessage");
      socket.off("connect");
      socket.off("connect_error");
    };
  }, []);

  const sendMessage = () => {
    if (!receiverId || !message) return;

    socket.emit("privateMessage", {
      to: receiverId,
      message
    });

    setMessages((prev) => [
      ...prev,
      { from: "Me", message }
    ]);

    setMessage("");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Private Chat</h2>

      <input
        placeholder="Receiver User ID"
        value={receiverId}
        onChange={(e) => setReceiverId(e.target.value)}
        style={{ marginBottom: "10px", width: "300px" }}
      />

      <div
        style={{
          border: "1px solid gray",
          height: "300px",
          overflowY: "auto",
          marginBottom: "10px",
          padding: "10px"
        }}
      >
        {messages.map((msg, i) => (
          <div key={i}>
            <strong>{msg.from}:</strong> {msg.message}
          </div>
        ))}
      </div>

      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type a message"
        style={{ width: "250px", marginRight: "10px" }}
      />

      <button onClick={sendMessage}>Send</button>
    </div>
  );
}
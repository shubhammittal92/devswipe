import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { createSocketConnection } from "../utils/socket";
import { useSelector } from "react-redux";
import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { format } from "date-fns";
import { INTENT_LABELS } from "./UserCard";

const RoomChat = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const user = useSelector((store) => store.user);
  const userId = user?._id;

  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [error, setError] = useState("");
  const messagesEndRef = useRef(null);

  const fetchRoomMessages = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/rooms/${roomId}/messages`, {
        withCredentials: true,
      });
      setRoom({ name: res.data.name, topic: res.data.topic });
      setMessages(
        (res.data.messages || []).map((m) => ({
          _id: m._id,
          senderId: m.senderId?._id || m.senderId,
          firstName: m.senderId?.firstName,
          lastName: m.senderId?.lastName,
          photoUrl: m.senderId?.photoUrl,
          text: m.text,
          createdAt: m.createdAt,
        }))
      );
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRoomMessages();
  }, [roomId]);

  useEffect(() => {
    if (!userId) return;
    const socket = createSocketConnection();
    socket.emit("register", { userId });
    socket.emit("room:join", { roomId });

    const onMessage = (msg) => {
      if (msg.roomId !== roomId) return;
      setMessages((prev) => [...prev, msg]);
    };
    const onError = ({ message }) => setError(message);

    socket.on("room:messageReceived", onMessage);
    socket.on("room:error", onError);

    return () => {
      socket.emit("room:leave", { roomId });
      socket.off("room:messageReceived", onMessage);
      socket.off("room:error", onError);
    };
  }, [userId, roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = () => {
    if (!newMessage.trim()) return;
    const socket = createSocketConnection();
    socket.emit("room:sendMessage", {
      roomId,
      userId,
      firstName: user.firstName,
      lastName: user.lastName,
      photoUrl: user.photoUrl,
      text: newMessage,
    });
    setNewMessage("");
    setError("");
  };

  const intentMeta = room?.topic && INTENT_LABELS[room.topic];

  return (
    <div className="w-full max-w-2xl mx-auto border border-base-300 my-5 h-[72vh] flex flex-col rounded-xl shadow-lg bg-base-100 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-base-300 bg-base-200">
        <div>
          <button
            onClick={() => navigate("/rooms")}
            className="text-xs text-base-content/50 hover:text-base-content/80 mb-1"
          >
            ← All rooms
          </button>
          <h1 className="text-base font-semibold leading-tight">
            {room?.name || "Loading…"}
          </h1>
          {intentMeta && (
            <span className="badge badge-outline badge-xs mt-1">
              {intentMeta.emoji} {intentMeta.label}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-5 space-y-3">
        {messages.length === 0 && (
          <p className="text-center text-base-content/40 mt-10 text-sm">
            No messages yet. Be the first to say something 👋
          </p>
        )}
        {messages.map((msg, index) => {
          const isMine = msg.senderId === userId;
          return (
            <div
              key={msg._id || index}
              className={"chat " + (isMine ? "chat-end" : "chat-start")}
            >
              {!isMine && (
                <div className="chat-image avatar">
                  <div className="w-8 rounded-full">
                    <img src={msg.photoUrl} alt={msg.firstName} />
                  </div>
                </div>
              )}
              <div className="chat-header flex items-center gap-2 text-xs opacity-70">
                <span>{isMine ? "You" : msg.firstName}</span>
                {msg.createdAt && (
                  <time className="opacity-60">
                    {format(new Date(msg.createdAt), "p")}
                  </time>
                )}
              </div>
              <div
                className={"chat-bubble " + (isMine ? "chat-bubble-primary" : "")}
              >
                {msg.text}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {error && (
        <p className="text-xs text-error px-4 pb-1">{error}</p>
      )}

      <div className="p-3 border-t border-base-300 flex items-center gap-3 bg-base-200">
        <input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          className="input input-bordered flex-1"
          placeholder="Post in this room…"
        />
        <button onClick={sendMessage} className="btn btn-primary">
          Send
        </button>
      </div>
    </div>
  );
};

export default RoomChat;

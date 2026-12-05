import { useEffect, useRef, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { createSocketConnection } from "../utils/socket";
import { useSelector } from "react-redux";
import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { format } from "date-fns";

const Chat = () => {
  const { targetUserId } = useParams();
  const location = useLocation();
  const targetName = location.state?.name || "Developer";
  const targetPhoto =
    location.state?.photoUrl ||
    "https://geographyandyou.com/images/user-profile.png";

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [presence, setPresence] = useState({ online: false, lastSeen: null });

  const user = useSelector((store) => store.user);
  const userId = user?._id;
  const messagesEndRef = useRef(null);
  const typingTimeout = useRef(null);

  const fetchChatMessages = async () => {
    try {
      const chat = await axios.get(BASE_URL + "/chat/" + targetUserId, {
        withCredentials: true,
      });
      const chatMessages = (chat?.data?.messages || []).map((msg) => ({
        _id: msg._id,
        senderId: msg.senderId?._id || msg.senderId,
        firstName: msg.senderId?.firstName,
        lastName: msg.senderId?.lastName,
        text: msg.text,
        seen: msg.seen,
        createdAt: msg.createdAt,
      }));
      setMessages(chatMessages);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (userId) fetchChatMessages();
  }, [userId, targetUserId]);

  useEffect(() => {
    if (!userId) return;
    const socket = createSocketConnection();

    socket.emit("register", { userId });
    socket.emit("joinChat", { firstName: user.firstName, userId, targetUserId });
    socket.emit("markSeen", { userId, targetUserId });
    socket.emit("presence:get", { targetUserId }, (res) => {
      if (res) setPresence(res);
    });

    const onMessage = (msg) => {
      setMessages((prev) => [...prev, msg]);
      if (msg.senderId === targetUserId) {
        socket.emit("markSeen", { userId, targetUserId });
      }
    };
    const onTyping = ({ userId: uid }) => {
      if (uid === targetUserId) setIsTyping(true);
    };
    const onStopTyping = ({ userId: uid }) => {
      if (uid === targetUserId) setIsTyping(false);
    };
    const onSeen = ({ by }) => {
      if (by === targetUserId) {
        setMessages((prev) =>
          prev.map((m) => (m.senderId === userId ? { ...m, seen: true } : m))
        );
      }
    };
    const onPresence = ({ userId: uid, online, lastSeen }) => {
      if (uid === targetUserId)
        setPresence({ online, lastSeen: lastSeen || null });
    };

    socket.on("messageReceived", onMessage);
    socket.on("typing", onTyping);
    socket.on("stopTyping", onStopTyping);
    socket.on("messagesSeen", onSeen);
    socket.on("presence:update", onPresence);

    return () => {
      socket.off("messageReceived", onMessage);
      socket.off("typing", onTyping);
      socket.off("stopTyping", onStopTyping);
      socket.off("messagesSeen", onSeen);
      socket.off("presence:update", onPresence);
    };
  }, [userId, targetUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleInput = (e) => {
    setNewMessage(e.target.value);
    const socket = createSocketConnection();
    socket.emit("typing", { userId, targetUserId, firstName: user.firstName });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit("stopTyping", { userId, targetUserId });
    }, 1200);
  };

  const sendMessage = () => {
    if (!newMessage.trim()) return;
    const socket = createSocketConnection();
    socket.emit("sendMessage", {
      firstName: user.firstName,
      lastName: user.lastName,
      userId,
      targetUserId,
      text: newMessage,
    });
    socket.emit("stopTyping", { userId, targetUserId });
    setNewMessage("");
  };

  // Index of my most recent message, for showing the Seen/Sent receipt once.
  let lastSentIndex = -1;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].senderId === userId) {
      lastSentIndex = i;
      break;
    }
  }

  const statusText = presence.online
    ? "Online"
    : presence.lastSeen
    ? `Last seen ${format(new Date(presence.lastSeen), "p")}`
    : "Offline";

  return (
    <div className="w-full max-w-2xl mx-auto border border-base-300 my-5 h-[72vh] flex flex-col rounded-xl shadow-lg bg-base-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-base-300 bg-base-200">
        <div className="relative">
          <img
            src={targetPhoto}
            alt={targetName}
            className="w-10 h-10 rounded-full object-cover"
          />
          <span
            className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-base-200 ${
              presence.online ? "bg-green-500" : "bg-gray-400"
            }`}
          />
        </div>
        <div>
          <h1 className="text-base font-semibold leading-tight">{targetName}</h1>
          <p className="text-xs text-base-content/60">
            {isTyping ? "typing…" : statusText}
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-auto p-5 space-y-1">
        {messages.length === 0 && (
          <p className="text-center text-base-content/40 mt-10 text-sm">
            No messages yet. Say hi 👋
          </p>
        )}
        {messages.map((msg, index) => {
          const isSentByUser = msg.senderId === userId;
          return (
            <div
              key={msg._id || index}
              className={"chat " + (isSentByUser ? "chat-end" : "chat-start")}
            >
              <div className="chat-header flex items-center gap-2 text-xs opacity-70">
                <span>{isSentByUser ? "You" : msg.firstName}</span>
                {msg.createdAt && (
                  <time className="opacity-60">
                    {format(new Date(msg.createdAt), "p")}
                  </time>
                )}
              </div>
              <div
                className={
                  "chat-bubble " +
                  (isSentByUser ? "chat-bubble-primary" : "")
                }
              >
                {msg.text}
              </div>
              {isSentByUser && index === lastSentIndex && (
                <div className="chat-footer opacity-60 text-xs">
                  {msg.seen ? "Seen" : "Sent"}
                </div>
              )}
            </div>
          );
        })}
        {isTyping && (
          <div className="chat chat-start">
            <div className="chat-bubble flex gap-1 items-center">
              <span className="w-2 h-2 bg-base-content/50 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-2 h-2 bg-base-content/50 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-2 h-2 bg-base-content/50 rounded-full animate-bounce" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-base-300 flex items-center gap-3 bg-base-200">
        <input
          value={newMessage}
          onChange={handleInput}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          className="input input-bordered flex-1"
          placeholder="Type a message…"
        />
        <button onClick={sendMessage} className="btn btn-primary">
          Send
        </button>
      </div>
    </div>
  );
};

export default Chat;

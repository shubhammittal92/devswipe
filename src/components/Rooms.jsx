import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../utils/constants";
import { INTENT_LABELS } from "./UserCard";

// Topic Rooms: group chat scoped by intent, joinable without a 1:1 match.
// Lower friction than swiping -- post in a channel instead of needing a
// mutual match first, the way a Discord/Slack community works.
const Rooms = () => {
  const [rooms, setRooms] = useState(null);
  const [joiningId, setJoiningId] = useState(null);
  const navigate = useNavigate();

  const fetchRooms = async () => {
    try {
      const res = await axios.get(BASE_URL + "/rooms", {
        withCredentials: true,
      });
      setRooms(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const joinAndOpen = async (room) => {
    if (room.joined) {
      navigate(`/rooms/${room._id}`);
      return;
    }
    setJoiningId(room._id);
    try {
      await axios.post(
        `${BASE_URL}/rooms/${room._id}/join`,
        {},
        { withCredentials: true }
      );
      navigate(`/rooms/${room._id}`);
    } catch (err) {
      console.error(err);
    } finally {
      setJoiningId(null);
    }
  };

  if (!rooms) return null;

  return (
    <div className="max-w-2xl mx-auto my-8 px-4">
      <h1 className="text-2xl font-bold mb-1">Topic Rooms</h1>
      <p className="text-sm text-base-content/60 mb-6">
        Group chats by topic — jump in and post, no match needed.
      </p>

      <div className="space-y-3">
        {rooms.map((room) => {
          const intentMeta = INTENT_LABELS[room.topic];
          return (
            <div
              key={room._id}
              className="card bg-base-200 border border-base-300"
            >
              <div className="card-body py-4 flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">{room.emoji}</div>
                  <div>
                    <h2 className="font-semibold">{room.name}</h2>
                    <p className="text-xs text-base-content/60">
                      {room.description}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      {intentMeta && (
                        <span className="badge badge-outline badge-xs">
                          {intentMeta.emoji} {intentMeta.label}
                        </span>
                      )}
                      <span className="text-xs text-base-content/50">
                        {room.memberCount} member
                        {room.memberCount !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => joinAndOpen(room)}
                  className={`btn btn-sm ${
                    room.joined ? "btn-outline" : "btn-primary"
                  }`}
                  disabled={joiningId === room._id}
                >
                  {room.joined ? "Open" : "Join"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Rooms;

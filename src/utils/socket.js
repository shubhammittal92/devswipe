import io from "socket.io-client";
import { BASE_URL } from "./constants";

// Single shared socket for the whole app so presence (online/offline) and chat
// use the same connection. Components attach/detach their own listeners with
// socket.off(...) and must NOT disconnect this shared instance on unmount.
let socket = null;

export const createSocketConnection = () => {
  if (!socket || socket.disconnected) {
    socket = io(BASE_URL, {
      path: "/api/socket.io",
      transports: ["websocket"],
      withCredentials: true,
    });
  }
  return socket;
};

export const getSocket = () => socket;

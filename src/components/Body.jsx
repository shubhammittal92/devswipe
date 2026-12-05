import { Outlet, useNavigate } from "react-router-dom";
import NavBar from "./NavBar";
import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { createSocketConnection } from "../utils/socket";
import { useDispatch, useSelector } from "react-redux";
import { addUser } from "../utils/userSlice";
import { useEffect } from "react";

const Body = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const userData = useSelector((store) => store.user);

  const fetchUser = async () => {
    if (userData) return;
    try {
      const res = await axios.get(BASE_URL + "/profile/view", {
        withCredentials: true,
      });
      dispatch(addUser(res.data));
    } catch (err) {
      if (err.status === 401 || err.response?.status === 401) {
        navigate("/login");
      }
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  // Announce presence once we know who the user is, so they appear online to
  // their connections across the whole app (not just inside a chat).
  useEffect(() => {
    if (!userData?._id) return;
    const socket = createSocketConnection();
    const register = () => socket.emit("register", { userId: userData._id });
    register();
    socket.on("connect", register);
    return () => {
      socket.off("connect", register);
    };
  }, [userData?._id]);

  return (
    <div className="min-h-screen bg-base-200">
      <NavBar />
      <Outlet />
    </div>
  );
};
export default Body;

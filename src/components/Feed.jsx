import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { addFeed, appendFeed, removeUserFromFeed } from "../utils/feedSlice";
import { useEffect, useRef, useState } from "react";
import UserCard from "./UserCard";
import { BASE_URL } from "../utils/constants";

const CardSkeleton = () => (
  <div className="w-80 sm:w-96 mx-auto rounded-2xl overflow-hidden shadow-2xl bg-base-100 border border-base-300">
    <div className="h-80 bg-base-300 animate-pulse" />
    <div className="p-4 space-y-3">
      <div className="h-4 bg-base-300 rounded animate-pulse w-3/4" />
      <div className="h-4 bg-base-300 rounded animate-pulse w-1/2" />
      <div className="flex gap-2 mt-4">
        <div className="h-6 w-16 bg-base-300 rounded-full animate-pulse" />
        <div className="h-6 w-16 bg-base-300 rounded-full animate-pulse" />
        <div className="h-6 w-16 bg-base-300 rounded-full animate-pulse" />
      </div>
    </div>
  </div>
);

const Feed = () => {
  const feed = useSelector((store) => store.feed);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const pageRef = useRef(1);
  const exhaustedRef = useRef(false);
  const fetchingRef = useRef(false);

  const fetchFeed = async (page, append) => {
    if (fetchingRef.current || exhaustedRef.current) return;
    fetchingRef.current = true;
    if (!append) setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/feed?page=${page}&limit=10`, {
        withCredentials: true,
      });
      const users = res?.data?.data || [];
      if (users.length === 0) exhaustedRef.current = true;
      dispatch(append ? appendFeed(users) : addFeed(users));
    } catch (err) {
      console.error(err);
      if (!append) dispatch(addFeed([]));
    } finally {
      fetchingRef.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!feed) fetchFeed(1, false);
  }, []);

  // Prefetch the next page as the deck runs low so swiping never stalls.
  useEffect(() => {
    if (feed && feed.length > 0 && feed.length <= 3 && !exhaustedRef.current) {
      pageRef.current += 1;
      fetchFeed(pageRef.current, true);
    }
  }, [feed]);

  const handleDecision = async (status, userId) => {
    dispatch(removeUserFromFeed(userId)); // optimistic
    try {
      await axios.post(
        `${BASE_URL}/request/send/${status}/${userId}`,
        {},
        { withCredentials: true }
      );
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !feed) {
    return (
      <div className="flex justify-center my-10">
        <CardSkeleton />
      </div>
    );
  }

  if (feed && feed.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center my-20 text-center px-4">
        <div className="text-6xl mb-4">🎉</div>
        <h1 className="text-2xl font-bold">You&apos;re all caught up!</h1>
        <p className="text-base-content/60 mt-2 max-w-sm">
          No new developers to show right now. Check back later or review your
          connection requests.
        </p>
      </div>
    );
  }

  if (!feed) return null;

  const deck = feed.slice(0, 3);

  return (
    <div className="flex flex-col items-center my-8 px-4">
      <div className="relative w-80 sm:w-96 mx-auto" style={{ height: "34rem" }}>
        {deck
          .map((user, i) => {
            const isTop = i === 0;
            return (
              <div
                key={user._id}
                className="absolute inset-0"
                style={{
                  zIndex: deck.length - i,
                  transform: isTop
                    ? "none"
                    : `translateY(${i * 14}px) scale(${1 - i * 0.045})`,
                  pointerEvents: isTop ? "auto" : "none",
                  transition: "transform 0.3s ease",
                }}
              >
                <UserCard
                  user={user}
                  preview={!isTop}
                  onDecision={isTop ? handleDecision : undefined}
                />
              </div>
            );
          })
          .reverse()}
      </div>
      <p className="text-base-content/50 text-sm mt-4">
        Swipe or tap — ♥ to connect, ✕ to pass
      </p>
    </div>
  );
};

export default Feed;

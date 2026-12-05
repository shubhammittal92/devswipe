import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { INTENT_LABELS } from "./UserCard";

// Full-screen "It's a Match!" celebration, shown when a swipe produces a
// mutual match (both users were interested in each other).
const MatchModal = ({ me, match, onClose }) => {
  if (!match) return null;
  const intentMeta = match.intent && INTENT_LABELS[match.intent];

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="bg-base-100 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          onClick={(e) => e.stopPropagation()}
        >
          <motion.h2
            className="text-3xl font-extrabold bg-gradient-to-r from-pink-500 to-violet-500 bg-clip-text text-transparent mb-4"
            initial={{ y: -10 }}
            animate={{ y: 0 }}
          >
            It&apos;s a Match! 🎉
          </motion.h2>

          <div className="flex items-center justify-center -space-x-4 mb-4">
            <motion.img
              src={me?.photoUrl}
              alt={me?.firstName}
              className="w-20 h-20 rounded-full border-4 border-base-100 shadow-lg object-cover"
              initial={{ x: -30, rotate: -10 }}
              animate={{ x: 0, rotate: 0 }}
            />
            <motion.img
              src={match.photoUrl}
              alt={match.firstName}
              className="w-20 h-20 rounded-full border-4 border-base-100 shadow-lg object-cover z-10"
              initial={{ x: 30, rotate: 10 }}
              animate={{ x: 0, rotate: 0 }}
            />
          </div>

          <p className="text-base-content/80 mb-1">
            You and <span className="font-semibold">{match.firstName}</span>{" "}
            are both interested!
          </p>
          {intentMeta && (
            <p className="text-sm text-base-content/50 mb-2">
              {intentMeta.emoji} {intentMeta.label}
            </p>
          )}
          {match.matchReason && (
            <p className="text-sm text-success bg-success/10 rounded-lg px-3 py-2 mb-2 leading-snug">
              💡 {match.matchReason}
            </p>
          )}

          <div className="flex gap-3 justify-center mt-4">
            <button className="btn btn-ghost" onClick={onClose}>
              Keep swiping
            </button>
            <Link
              to={`/chat/${match._id}`}
              state={{
                name: `${match.firstName} ${match.lastName || ""}`,
                photoUrl: match.photoUrl,
              }}
              className="btn btn-primary"
            >
              Say hi 👋
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default MatchModal;

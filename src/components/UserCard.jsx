import { motion, useMotionValue, useTransform, animate } from "framer-motion";

// A swipeable developer card.
//  - preview=true  : static card (used in the profile editor preview, behind-deck cards)
//  - onDecision     : called with ("interested" | "ignored", userId) on swipe/button
const UserCard = ({ user, onDecision, preview = false }) => {
  const { _id, firstName, lastName, photoUrl, age, gender, about, skills } =
    user || {};

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 0, 200], [-18, 0, 18]);
  const likeOpacity = useTransform(x, [20, 120], [0, 1]);
  const nopeOpacity = useTransform(x, [-120, -20], [1, 0]);

  const interactive = !preview && typeof onDecision === "function";

  const flyOut = (status) => {
    const dir = status === "interested" ? 1 : -1;
    animate(x, dir * 600, { duration: 0.35 });
    setTimeout(() => onDecision(status, _id), 220);
  };

  const handleDragEnd = (_e, info) => {
    if (info.offset.x > 120) flyOut("interested");
    else if (info.offset.x < -120) flyOut("ignored");
    else animate(x, 0, { type: "spring", stiffness: 300, damping: 25 });
  };

  return (
    <motion.div
      className="relative w-full rounded-2xl overflow-hidden shadow-2xl bg-base-100 border border-base-300 select-none"
      style={interactive ? { x, rotate } : {}}
      drag={interactive ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.6}
      onDragEnd={interactive ? handleDragEnd : undefined}
      whileTap={interactive ? { cursor: "grabbing" } : {}}
    >
      {interactive && (
        <>
          <motion.div
            style={{ opacity: likeOpacity }}
            className="absolute top-6 left-6 z-20 -rotate-12 border-4 border-green-400 text-green-400 text-3xl font-extrabold px-3 py-1 rounded-lg pointer-events-none"
          >
            LIKE
          </motion.div>
          <motion.div
            style={{ opacity: nopeOpacity }}
            className="absolute top-6 right-6 z-20 rotate-12 border-4 border-red-400 text-red-400 text-3xl font-extrabold px-3 py-1 rounded-lg pointer-events-none"
          >
            NOPE
          </motion.div>
        </>
      )}

      <div className="relative h-80 bg-base-300">
        <img
          src={photoUrl}
          alt={firstName}
          draggable={false}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <h2 className="text-2xl font-bold drop-shadow-md">
            {firstName} {lastName}
            {age ? `, ${age}` : ""}
          </h2>
          {gender && <p className="text-sm opacity-90">{gender}</p>}
        </div>
      </div>

      <div className="p-4">
        <p className="text-sm text-base-content/80 line-clamp-3 min-h-[3.5rem]">
          {about}
        </p>

        {skills && skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {skills.slice(0, 8).map((skill, index) => (
              <span
                key={index}
                className="badge badge-primary badge-outline rounded-full py-2"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        {interactive && (
          <div className="flex justify-center gap-6 mt-5">
            <button
              onClick={() => flyOut("ignored")}
              className="btn btn-circle btn-lg btn-outline btn-error text-2xl"
              aria-label="Ignore"
            >
              ✕
            </button>
            <button
              onClick={() => flyOut("interested")}
              className="btn btn-circle btn-lg btn-outline btn-success text-2xl"
              aria-label="Interested"
            >
              ♥
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default UserCard;

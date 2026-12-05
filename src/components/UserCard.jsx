import { motion, useMotionValue, useTransform, animate } from "framer-motion";

export const INTENT_LABELS = {
  hackathon: { label: "Hackathon teammate", emoji: "⚡" },
  oss: { label: "Open-source collaborator", emoji: "🛠️" },
  mentor: { label: "Open to mentoring", emoji: "🎓" },
  mentee: { label: "Looking for a mentor", emoji: "🌱" },
  cofounder: { label: "Co-founder search", emoji: "🚀" },
  "pair-programming": { label: "Pair-programming buddy", emoji: "👯" },
  networking: { label: "Networking", emoji: "🤝" },
};

const MatchBadge = ({ score }) => {
  if (score === undefined || score === null) return null;
  const tone =
    score >= 60
      ? "badge-success"
      : score >= 30
      ? "badge-warning"
      : "badge-ghost";
  return (
    <span className={`badge ${tone} gap-1 font-semibold`}>
      ⚡ {score}% match
    </span>
  );
};

// A swipeable developer card with LinkedIn-flavor professional info layered
// on top of the Tinder-style swipe mechanic.
//  - preview=true  : static card (used in the profile editor preview, behind-deck cards)
//  - onDecision     : called with ("interested" | "ignored", userId) on swipe/button
const UserCard = ({ user, onDecision, preview = false }) => {
  const {
    _id,
    firstName,
    lastName,
    photoUrl,
    age,
    gender,
    about,
    skills,
    headline,
    company,
    role,
    experienceYears,
    education,
    intent,
    matchScore,
    sharedSkills,
    sharedLanguages,
    sharedTopics,
    codeDnaMatch,
    github,
  } = user || {};

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 0, 200], [-18, 0, 18]);
  const likeOpacity = useTransform(x, [20, 120], [0, 1]);
  const nopeOpacity = useTransform(x, [-120, -20], [1, 0]);

  const interactive = !preview && typeof onDecision === "function";
  const intentMeta = intent && INTENT_LABELS[intent];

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

      <div className="relative h-72 bg-base-300">
        <img
          src={photoUrl}
          alt={firstName}
          draggable={false}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />

        {matchScore !== undefined && (
          <div className="absolute top-3 right-3">
            <MatchBadge score={matchScore} />
          </div>
        )}

        <div className="absolute bottom-3 left-4 right-4 text-white">
          <h2 className="text-2xl font-bold drop-shadow-md">
            {firstName} {lastName}
            {age ? `, ${age}` : ""}
          </h2>
          {headline && (
            <p className="text-sm font-medium opacity-95 drop-shadow">
              {headline}
            </p>
          )}
          {!headline && gender && <p className="text-sm opacity-90">{gender}</p>}
        </div>
      </div>

      <div className="p-4">
        {/* LinkedIn-flavor professional strip */}
        {(company || role || education || experienceYears !== undefined) && (
          <div className="text-xs text-base-content/70 mb-2 space-y-0.5">
            {role && company && (
              <p>
                💼 {role} · {company}
              </p>
            )}
            {experienceYears !== undefined && experienceYears !== null && (
              <p>
                📈 {experienceYears === 0 ? "New grad" : `${experienceYears} yr${experienceYears > 1 ? "s" : ""} experience`}
              </p>
            )}
            {education && <p>🎓 {education}</p>}
          </div>
        )}

        {intentMeta && (
          <span className="badge badge-outline badge-sm mb-2">
            {intentMeta.emoji} {intentMeta.label}
          </span>
        )}

        {github?.verified && (
          <div className="mb-2">
            <span className="badge badge-neutral badge-sm gap-1">
              ✅ GitHub verified
            </span>
            {codeDnaMatch && (sharedLanguages?.length > 0 || sharedTopics?.length > 0) && (
              <p className="text-xs text-success mt-1">
                🧬 Code DNA match:{" "}
                {[...(sharedLanguages || []), ...(sharedTopics || [])]
                  .slice(0, 3)
                  .join(", ")}
              </p>
            )}
          </div>
        )}

        <p className="text-sm text-base-content/80 line-clamp-2 min-h-[2.5rem]">
          {about}
        </p>

        {skills && skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {skills.slice(0, 8).map((skill, index) => {
              const isShared = sharedSkills?.includes(skill);
              return (
                <span
                  key={index}
                  className={`badge rounded-full py-2 ${
                    isShared
                      ? "badge-success"
                      : "badge-primary badge-outline"
                  }`}
                >
                  {isShared && "⚡ "}
                  {skill}
                </span>
              );
            })}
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

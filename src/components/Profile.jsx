import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import EditProfile from "./EditProfile";
import { BASE_URL } from "../utils/constants";
import { addUser } from "../utils/userSlice";

// "Code DNA" card: lets a user link their GitHub account so matching can use
// real, verified signal (languages actually coded, repo topics, active
// repos) instead of a self-typed skill list. The OAuth flow is a full-page
// redirect to GitHub and back (not a popup) -- simplest to reason about and
// most reliable across browsers.
const GithubCard = ({ user }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    const status = searchParams.get("github");
    if (status === "connected") {
      setBanner({ type: "success", text: "GitHub connected! Your Code DNA is synced." });
      // The OAuth callback updated the user server-side -- refetch so the
      // new github.* fields show up without a manual page reload.
      axios
        .get(BASE_URL + "/profile/view", { withCredentials: true })
        .then((res) => dispatch(addUser(res.data)))
        .catch(() => {});
    } else if (status === "error") {
      setBanner({ type: "error", text: "Couldn't connect GitHub. Please try again." });
    }
    if (status) {
      searchParams.delete("github");
      setSearchParams(searchParams, { replace: true });
    }
  }, []);

  const connectGithub = () => {
    window.location.href = `${BASE_URL}/auth/github/connect`;
  };

  const gh = user?.github;
  const isConnected = gh?.verified;

  return (
    <div className="card bg-base-300 w-96 shadow-xl mb-6">
      <div className="card-body">
        <h2 className="card-title">
          🧬 Code DNA
          {isConnected && (
            <span className="badge badge-success badge-sm">verified</span>
          )}
        </h2>

        {banner && (
          <div
            className={`alert ${
              banner.type === "success" ? "alert-success" : "alert-error"
            } text-sm py-2`}
          >
            {banner.text}
          </div>
        )}

        {!isConnected ? (
          <>
            <p className="text-sm text-base-content/70">
              Connect GitHub so matches are based on languages and projects
              you&apos;ve actually shipped — not just a typed skill list.
            </p>
            <button
              onClick={connectGithub}
              className="btn btn-neutral gap-2 mt-2"
            >
              <svg
                viewBox="0 0 16 16"
                width="18"
                height="18"
                fill="currentColor"
              >
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
              </svg>
              Connect GitHub
            </button>
          </>
        ) : (
          <div className="space-y-2 mt-1">
            <p className="text-sm">
              Linked as{" "}
              <a
                href={`https://github.com/${gh.username}`}
                target="_blank"
                rel="noreferrer"
                className="link link-primary"
              >
                @{gh.username}
              </a>{" "}
              · {gh.publicRepos} public repos · {gh.followers} followers
            </p>

            {gh.topLanguages?.length > 0 && (
              <div>
                <p className="text-xs text-base-content/60 mb-1">
                  Top languages (by bytes shipped):
                </p>
                <div className="flex flex-wrap gap-2">
                  {gh.topLanguages.map((lang) => (
                    <span key={lang} className="badge badge-info badge-sm">
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {gh.topics?.length > 0 && (
              <div>
                <p className="text-xs text-base-content/60 mb-1">
                  Repo topics:
                </p>
                <div className="flex flex-wrap gap-2">
                  {gh.topics.slice(0, 6).map((topic) => (
                    <span key={topic} className="badge badge-outline badge-sm">
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs text-base-content/50">
              {gh.activeRepoCount} repos pushed in the last 90 days
            </p>

            <button onClick={connectGithub} className="btn btn-ghost btn-xs">
              Re-sync
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const Profile = () => {
  const user = useSelector((store) => store.user);
  return (
    user && (
      <div className="flex flex-col items-center">
        <GithubCard user={user} />
        <EditProfile user={user} />
      </div>
    )
  );
};
export default Profile;

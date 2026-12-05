import { useState } from "react";
import UserCard, { INTENT_LABELS } from "./UserCard";
import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useDispatch } from "react-redux";
import { addUser } from "../utils/userSlice";

const EditProfile = ({ user }) => {
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [photoUrl, setPhotoUrl] = useState(user.photoUrl);
  const [age, setAge] = useState(user.age || "");
  const [gender, setGender] = useState(user.gender || "");
  const [about, setAbout] = useState(user.about || "");
  const [skills, setSkills] = useState(user.skills || []);
  const [newSkill, setNewSkill] = useState("");
  // LinkedIn-flavor professional fields
  const [headline, setHeadline] = useState(user.headline || "");
  const [company, setCompany] = useState(user.company || "");
  const [role, setRole] = useState(user.role || "");
  const [experienceYears, setExperienceYears] = useState(
    user.experienceYears ?? ""
  );
  const [education, setEducation] = useState(user.education || "");
  const [intent, setIntent] = useState(user.intent || "networking");
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const [showToast, setShowToast] = useState(false);

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter((skill) => skill !== skillToRemove));
  };

  const saveProfile = async () => {
    setError("");
    try {
      const res = await axios.patch(
        BASE_URL + "/profile/edit",
        {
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
          experienceYears:
            experienceYears === "" ? undefined : Number(experienceYears),
          education,
          intent,
        },
        { withCredentials: true }
      );
      dispatch(addUser(res?.data?.data));
      setShowToast(true);
      setTimeout(() => {
        setShowToast(false);
      }, 3000);
    } catch (err) {
      setError(err.response.data);
    }
  };

  return (
    <>
      <div className="flex flex-col lg:flex-row justify-center gap-8 my-10 px-4">
        <div className="flex justify-center">
          <div className="card bg-base-300 w-96 shadow-xl">
            <div className="card-body">
              <h2 className="card-title justify-center">Edit Profile</h2>

              <div className="divider my-0 text-xs opacity-60">Basics</div>
              <label className="form-control w-full max-w-xs my-2">
                <div className="label">
                  <span className="label-text">First Name:</span>
                </div>
                <input
                  type="text"
                  value={firstName}
                  className="input input-bordered w-full max-w-xs"
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </label>
              <label className="form-control w-full max-w-xs my-2">
                <div className="label">
                  <span className="label-text">Last Name:</span>
                </div>
                <input
                  type="text"
                  value={lastName}
                  className="input input-bordered w-full max-w-xs"
                  onChange={(e) => setLastName(e.target.value)}
                />
              </label>
              <label className="form-control w-full max-w-xs my-2">
                <div className="label">
                  <span className="label-text">Photo URL :</span>
                </div>
                <input
                  type="text"
                  value={photoUrl}
                  className="input input-bordered w-full max-w-xs"
                  onChange={(e) => setPhotoUrl(e.target.value)}
                />
              </label>
              <label className="form-control w-full max-w-xs my-2">
                <div className="label">
                  <span className="label-text">Age:</span>
                </div>
                <input
                  type="text"
                  value={age}
                  className="input input-bordered w-full max-w-xs"
                  onChange={(e) => setAge(e.target.value)}
                />
              </label>
              <label className="form-control w-full max-w-xs my-2">
                <div className="label">
                  <span className="label-text">Gender:</span>
                </div>
                <select
                  value={gender}
                  className="select select-bordered w-full max-w-xs"
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </label>
              <label className="form-control w-full max-w-xs my-2">
                <div className="label">
                  <span className="label-text">About:</span>
                </div>
                <textarea
                  value={about}
                  className="textarea textarea-bordered w-full max-w-xs"
                  onChange={(e) => setAbout(e.target.value)}
                  rows={4}
                  placeholder="Tell us about yourself..."
                />
              </label>

              <div className="divider my-0 text-xs opacity-60">
                Professional (LinkedIn-style)
              </div>
              <label className="form-control w-full max-w-xs my-2">
                <div className="label">
                  <span className="label-text">Headline:</span>
                </div>
                <input
                  type="text"
                  value={headline}
                  className="input input-bordered w-full max-w-xs"
                  placeholder="e.g. Backend Engineer @ Acme"
                  onChange={(e) => setHeadline(e.target.value)}
                />
              </label>
              <label className="form-control w-full max-w-xs my-2">
                <div className="label">
                  <span className="label-text">Current role:</span>
                </div>
                <input
                  type="text"
                  value={role}
                  className="input input-bordered w-full max-w-xs"
                  placeholder="e.g. SDE-1"
                  onChange={(e) => setRole(e.target.value)}
                />
              </label>
              <label className="form-control w-full max-w-xs my-2">
                <div className="label">
                  <span className="label-text">Company:</span>
                </div>
                <input
                  type="text"
                  value={company}
                  className="input input-bordered w-full max-w-xs"
                  onChange={(e) => setCompany(e.target.value)}
                />
              </label>
              <label className="form-control w-full max-w-xs my-2">
                <div className="label">
                  <span className="label-text">Years of experience:</span>
                </div>
                <input
                  type="number"
                  min="0"
                  max="60"
                  value={experienceYears}
                  className="input input-bordered w-full max-w-xs"
                  onChange={(e) => setExperienceYears(e.target.value)}
                />
              </label>
              <label className="form-control w-full max-w-xs my-2">
                <div className="label">
                  <span className="label-text">Education:</span>
                </div>
                <input
                  type="text"
                  value={education}
                  className="input input-bordered w-full max-w-xs"
                  placeholder="e.g. BTech CS, XYZ University"
                  onChange={(e) => setEducation(e.target.value)}
                />
              </label>

              <div className="divider my-0 text-xs opacity-60">
                What are you looking for?
              </div>
              <label className="form-control w-full max-w-xs my-2">
                <select
                  value={intent}
                  className="select select-bordered w-full max-w-xs"
                  onChange={(e) => setIntent(e.target.value)}
                >
                  {Object.entries(INTENT_LABELS).map(
                    ([key, { label, emoji }]) => (
                      <option key={key} value={key}>
                        {emoji} {label}
                      </option>
                    )
                  )}
                </select>
              </label>

              {/* Skills Section */}
              <div className="divider my-0 text-xs opacity-60">Skills</div>
              <label className="form-control w-full max-w-xs my-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSkill}
                    className="input input-bordered flex-1"
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Add a skill"
                    onKeyPress={(e) => e.key === "Enter" && addSkill()}
                  />
                  <button className="btn btn-primary" onClick={addSkill}>
                    Add
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 mt-2">
                  {skills.map((skill, index) => (
                    <div
                      key={index}
                      className="badge badge-outline p-3 flex items-center gap-1"
                    >
                      {skill}
                      <button
                        onClick={() => removeSkill(skill)}
                        className="text-xs opacity-70 hover:opacity-100"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </label>

              <p className="text-red-500">{error}</p>
              <div className="card-actions justify-center m-2">
                <button className="btn btn-primary" onClick={saveProfile}>
                  Save Profile
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="w-80 sm:w-96">
          <UserCard
            user={{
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
              experienceYears:
                experienceYears === "" ? undefined : Number(experienceYears),
              education,
              intent,
            }}
            preview
          />
        </div>
      </div>
      {showToast && (
        <div className="toast toast-top toast-center">
          <div className="alert alert-success">
            <span>Profile saved successfully.</span>
          </div>
        </div>
      )}
    </>
  );
};

export default EditProfile;


import { useEffect, useState, type FormEvent } from "react";

import {
  UserRound,
  Pencil,
  Save,
  X,
  BriefcaseBusiness,
  MapPin,
  GraduationCap,
  FileText,
  Code,
  Link as LinkIcon,
  Upload,
  Sparkles,
} from "lucide-react";

import {
  getMyProfile,
  updateMyProfile,
  getMyCandidateProfile,
  updateMyCandidateProfile,
  getMyResume,
  uploadMyResume,
  removeMyResume,
  analyzeMyResume,
  type BackendProfile,
  type CandidateProfile,
  type ResumeResponse,
  type ResumeAnalysisResponse,
} from "../../services/api";

export default function CandidateProfilePage() {
  const [profile, setProfile] = useState<BackendProfile | null>(null);

  const [candidateProfile, setCandidateProfile] =
    useState<CandidateProfile | null>(null);

  // Resume information
  const [resume, setResume] = useState<ResumeResponse | null>(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);

  // AI resume analysis information
  const [analysis, setAnalysis] =
    useState<ResumeAnalysisResponse | null>(null);

  const [analyzing, setAnalyzing] = useState(false);

  // Personal information
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  // Professional information
  const [headline, setHeadline] = useState("");
  const [location, setLocation] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [education, setEducation] = useState("");
  const [skills, setSkills] = useState("");
  const [summary, setSummary] = useState("");

  // Page states
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load personal, professional and resume information.
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [userData, candidateData] = await Promise.all([
          getMyProfile(),
          getMyCandidateProfile(),
        ]);

        setProfile(userData);
        setCandidateProfile(candidateData);

        setFullName(userData.full_name || "");
        setPhone(userData.phone || "");

        setHeadline(candidateData.headline || "");
        setLocation(candidateData.location || "");

        setExperienceYears(
          candidateData.experience_years !== null
            ? String(candidateData.experience_years)
            : ""
        );

        setEducation(candidateData.education || "");
        setSkills(candidateData.skills || "");
        setSummary(candidateData.summary || "");

        // Load the candidate's existing resume.
        try {
          const resumeData = await getMyResume();
          setResume(resumeData);
        } catch {
          // A candidate may not have uploaded a resume yet.
          setResume(null);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your profile."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  // Save personal and professional profile information.
  const handleProfileUpdate = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const [updatedProfile, updatedCandidateProfile] =
        await Promise.all([
          updateMyProfile({
            full_name: fullName.trim() || null,
            phone: phone.trim() || null,
          }),

          updateMyCandidateProfile({
            headline: headline.trim() || null,
            location: location.trim() || null,
            experience_years:
              experienceYears.trim() === ""
                ? null
                : Number(experienceYears),
            education: education.trim() || null,
            skills: skills.trim() || null,
            summary: summary.trim() || null,
          }),
        ]);

      setProfile(updatedProfile);
      setCandidateProfile(updatedCandidateProfile);

      setFullName(updatedProfile.full_name || "");
      setPhone(updatedProfile.phone || "");

      setHeadline(updatedCandidateProfile.headline || "");
      setLocation(updatedCandidateProfile.location || "");

      setExperienceYears(
        updatedCandidateProfile.experience_years !== null
          ? String(updatedCandidateProfile.experience_years)
          : ""
      );

      setEducation(updatedCandidateProfile.education || "");
      setSkills(updatedCandidateProfile.skills || "");
      setSummary(updatedCandidateProfile.summary || "");

      setEditing(false);
      setMessage("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // Restore the original values when editing is cancelled.
  const handleCancel = () => {
    if (!profile || !candidateProfile) return;

    setFullName(profile.full_name || "");
    setPhone(profile.phone || "");

    setHeadline(candidateProfile.headline || "");
    setLocation(candidateProfile.location || "");

    setExperienceYears(
      candidateProfile.experience_years !== null
        ? String(candidateProfile.experience_years)
        : ""
    );

    setEducation(candidateProfile.education || "");
    setSkills(candidateProfile.skills || "");
    setSummary(candidateProfile.summary || "");

    setEditing(false);
    setError("");
    setMessage("");
  };

  // Upload a new resume or replace the existing resume.
  const handleResumeUpload = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Resume file size must not exceed 5 MB.");
      return;
    }

    setUploading(true);
    setMessage("");
    setError("");

    try {
      const uploadedResume = await uploadMyResume(file);

      setResume(uploadedResume);
      setAnalysis(null);

      setCandidateProfile((previous) =>
        previous
          ? {
              ...previous,
              resume_url: uploadedResume.file_url,
            }
          : previous
      );

      setMessage(
        resume
          ? "Your resume has been replaced successfully."
          : "Your resume has been uploaded successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload your resume."
      );
    } finally {
      setUploading(false);
    }
  };

  // Remove the candidate's uploaded resume.
  const handleResumeRemove = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to remove your uploaded resume?"
    );

    if (!confirmed) {
      return;
    }

    setRemoving(true);
    setError("");
    setMessage("");

    try {
      await removeMyResume();

      setResume(null);
      setAnalysis(null);

      setCandidateProfile((previous) =>
        previous
          ? {
              ...previous,
              resume_url: null,
            }
          : previous
      );

      setMessage("Your resume has been removed successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to remove your resume."
      );
    } finally {
      setRemoving(false);
    }
  };

  // Analyze the uploaded resume using Gemini AI.
  const handleResumeAnalyze = async () => {
    if (!resume) {
      setError("Please upload your resume before analyzing it.");
      return;
    }

    setAnalyzing(true);
    setError("");
    setMessage("");

    try {
      const result = await analyzeMyResume();

      setAnalysis(result);
      setMessage("Your resume has been analyzed successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to analyze your resume."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-500";

  const labelClass =
    "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div>
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            My Profile
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage your personal information and professional profile.
          </p>
        </div>

        {!editing && profile && candidateProfile && (
          <button
            type="button"
            onClick={() => {
              setMessage("");
              setError("");
              setEditing(true);
            }}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Pencil size={17} />
            Edit Profile
          </button>
        )}
      </div>

      {/* Profile content */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
        {loading ? (
          <p className="text-sm text-slate-500">
            Loading your profile...
          </p>
        ) : error && (!profile || !candidateProfile) ? (
          <div>
            <p className="text-sm text-red-600">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Try Again
            </button>
          </div>
        ) : profile && candidateProfile ? (
          <form
            onSubmit={handleProfileUpdate}
            className="space-y-8"
          >
            {/* Profile header */}
            <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
              <div className="rounded-full bg-indigo-50 p-4 text-indigo-600">
                <UserRound size={30} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  {fullName || "Candidate"}
                </h2>

                <p className="text-sm capitalize text-slate-500">
                  {profile.role}
                </p>

                {headline && (
                  <p className="mt-1 text-sm text-indigo-600">
                    {headline}
                  </p>
                )}
              </div>
            </div>

            {/* Personal information */}
            <section>
              <div className="mb-5 flex items-center gap-2">
                <UserRound size={20} className="text-indigo-600" />

                <h2 className="text-lg font-bold text-slate-900">
                  Personal Information
                </h2>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Full Name
                  </label>

                  <input
                    type="text"
                    value={fullName}
                    onChange={(event) =>
                      setFullName(event.target.value)
                    }
                    disabled={!editing || saving}
                    className={inputClass}
                    placeholder="Enter your full name"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Email Address
                  </label>

                  <input
                    type="email"
                    value={profile.email}
                    disabled
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    value={phone}
                    onChange={(event) =>
                      setPhone(event.target.value)
                    }
                    disabled={!editing || saving}
                    className={inputClass}
                    placeholder="Enter your phone number"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Account Role
                  </label>

                  <input
                    type="text"
                    value={profile.role}
                    disabled
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-slate-100" />

            {/* Professional information */}
            <section>
              <div className="mb-5 flex items-center gap-2">
                <BriefcaseBusiness
                  size={20}
                  className="text-indigo-600"
                />

                <h2 className="text-lg font-bold text-slate-900">
                  Professional Information
                </h2>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                {/* Professional headline */}
                <div className="md:col-span-2">
                  <label className={labelClass}>
                    Professional Headline
                  </label>

                  <input
                    type="text"
                    value={headline}
                    onChange={(event) =>
                      setHeadline(event.target.value)
                    }
                    disabled={!editing || saving}
                    maxLength={200}
                    className={inputClass}
                    placeholder="Example: Computer Science Student | AI & ML Enthusiast"
                  />
                </div>

                {/* Location */}
                <div>
                  <label className={labelClass}>
                    <span className="inline-flex items-center gap-2">
                      <MapPin size={15} />
                      Location
                    </span>
                  </label>

                  <input
                    type="text"
                    value={location}
                    onChange={(event) =>
                      setLocation(event.target.value)
                    }
                    disabled={!editing || saving}
                    className={inputClass}
                    placeholder="Example: Bangalore, India"
                  />
                </div>

                {/* Experience */}
                <div>
                  <label className={labelClass}>
                    Years of Experience
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={experienceYears}
                    onChange={(event) =>
                      setExperienceYears(event.target.value)
                    }
                    disabled={!editing || saving}
                    className={inputClass}
                    placeholder="Example: 0"
                  />
                </div>

                {/* Education */}
                <div className="md:col-span-2">
                  <label className={labelClass}>
                    <span className="inline-flex items-center gap-2">
                      <GraduationCap size={16} />
                      Education
                    </span>
                  </label>

                  <textarea
                    value={education}
                    onChange={(event) =>
                      setEducation(event.target.value)
                    }
                    disabled={!editing || saving}
                    rows={3}
                    className={inputClass}
                    placeholder="Enter your degree, college, graduation year, etc."
                  />
                </div>

                {/* Skills */}
                <div className="md:col-span-2">
                  <label className={labelClass}>
                    <span className="inline-flex items-center gap-2">
                      <Code size={16} />
                      Technical Skills
                    </span>
                  </label>

                  <textarea
                    value={skills}
                    onChange={(event) =>
                      setSkills(event.target.value)
                    }
                    disabled={!editing || saving}
                    rows={3}
                    className={inputClass}
                    placeholder="Example: Python, Java, React, SQL, Machine Learning"
                  />
                </div>

                {/* Professional summary */}
                <div className="md:col-span-2">
                  <label className={labelClass}>
                    <span className="inline-flex items-center gap-2">
                      <FileText size={16} />
                      Professional Summary
                    </span>
                  </label>

                  <textarea
                    value={summary}
                    onChange={(event) =>
                      setSummary(event.target.value)
                    }
                    disabled={!editing || saving}
                    rows={5}
                    className={inputClass}
                    placeholder="Write a short introduction about your background, interests, strengths and career goals."
                  />
                </div>
              </div>
            </section>

            {/* Resume information and AI analysis */}
            <div className="border-t border-slate-100 pt-6">
              <div className="flex items-center gap-2">
                <LinkIcon size={20} className="text-indigo-600" />

                <h2 className="text-lg font-bold text-slate-900">
                  Resume
                </h2>
              </div>

              {/* Hidden PDF file input */}
              <input
                id="resume-upload"
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                disabled={uploading || removing || analyzing}
                onChange={(event) => {
                  const file = event.target.files?.[0];

                  if (file) {
                    void handleResumeUpload(file);
                  }

                  // Allow selecting the same file again.
                  event.target.value = "";
                }}
              />

              {resume ? (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
                  {/* Uploaded resume details */}
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-indigo-100 p-3 text-indigo-600">
                      <FileText size={24} />
                    </div>

                    <div className="min-w-0">
                      <p className="break-all text-sm font-semibold text-slate-800">
                        {resume.file_name}
                      </p>

                      <p className="mt-1 text-xs text-green-600">
                        Resume uploaded successfully
                      </p>
                    </div>
                  </div>

                  {/* Resume actions */}
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        document
                          .getElementById("resume-upload")
                          ?.click()
                      }
                      disabled={uploading || removing || analyzing}
                      className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Upload size={17} />

                      {uploading
                        ? "Replacing Resume..."
                        : "Replace Resume"}
                    </button>

                    <button
                      type="button"
                      onClick={handleResumeRemove}
                      disabled={removing || uploading || analyzing}
                      className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {removing
                        ? "Removing..."
                        : "Remove Resume"}
                    </button>

                    {/* AI Resume Analysis button */}
                    <button
                      type="button"
                      onClick={handleResumeAnalyze}
                      disabled={analyzing || uploading || removing}
                      className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Sparkles size={17} />

                      {analyzing
                        ? "Analyzing Resume..."
                        : "Analyze Resume with AI"}
                    </button>
                  </div>

                  {/* AI analysis loading information */}
                  {analyzing && (
                    <div className="mt-5 rounded-xl border border-purple-200 bg-purple-50 p-4">
                      <div className="flex items-center gap-3">
                        <Sparkles
                          className="animate-pulse text-purple-600"
                          size={22}
                        />

                        <div>
                          <p className="text-sm font-semibold text-purple-800">
                            Gemini AI is analyzing your resume
                          </p>

                          <p className="mt-1 text-xs text-purple-600">
                            Extracting your professional summary, skills,
                            education, work experience and projects.
                            This may take a little time.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* AI analysis results */}
                  {analysis && (
                    <div className="mt-6 space-y-5 rounded-xl border border-purple-200 bg-white p-5">
                      <div className="flex items-center gap-2">
                        <Sparkles
                          size={21}
                          className="text-purple-600"
                        />

                        <h3 className="text-lg font-bold text-slate-900">
                          AI Resume Analysis
                        </h3>
                      </div>

                      {/* Professional summary */}
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">
                          Professional Summary
                        </h4>

                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          {analysis.summary ||
                            "No summary found in the resume."}
                        </p>
                      </div>

                      {/* Extracted skills */}
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">
                          Extracted Skills
                        </h4>

                        {analysis.skills.length > 0 ? (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {analysis.skills.map((skill, index) => (
                              <span
                                key={`${skill}-${index}`}
                                className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-2 text-sm text-slate-500">
                            No skills identified.
                          </p>
                        )}
                      </div>

                      {/* Education */}
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">
                          Education
                        </h4>

                        {analysis.education.length > 0 ? (
                          <div className="mt-3 space-y-3">
                            {analysis.education.map((item, index) => (
                              <div
                                key={index}
                                className="rounded-lg bg-slate-50 p-4"
                              >
                                <p className="text-sm font-semibold text-slate-800">
                                  {item.qualification}
                                </p>

                                <p className="mt-1 text-sm text-slate-600">
                                  {item.institution}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                  {item.year}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-2 text-sm text-slate-500">
                            No education details identified.
                          </p>
                        )}
                      </div>

                      {/* Work experience */}
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">
                          Work Experience
                        </h4>

                        {analysis.experience.length > 0 ? (
                          <div className="mt-3 space-y-3">
                            {analysis.experience.map((item, index) => (
                              <div
                                key={index}
                                className="rounded-lg bg-slate-50 p-4"
                              >
                                <p className="text-sm font-semibold text-slate-800">
                                  {item.role}
                                </p>

                                <p className="mt-1 text-sm text-slate-600">
                                  {item.company}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                  {item.duration}
                                </p>

                                <p className="mt-3 text-sm leading-6 text-slate-600">
                                  {item.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-2 text-sm text-slate-500">
                            No work experience details identified.
                          </p>
                        )}
                      </div>

                      {/* Projects - separate from work experience */}
                      <div>
                        <h4 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                          <Code size={17} className="text-indigo-600" />
                          Projects
                        </h4>

                        {analysis.projects.length > 0 ? (
                          <div className="mt-3 space-y-3">
                            {analysis.projects.map((item, index) => (
                              <div
                                key={`${item.name}-${index}`}
                                className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-4"
                              >
                                <p className="text-sm font-semibold text-slate-800">
                                  {item.name}
                                </p>

                                <p className="mt-1 text-sm text-indigo-600">
                                  {item.role}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                  {item.duration}
                                </p>

                                <p className="mt-3 text-sm leading-6 text-slate-600">
                                  {item.description}
                                </p>

                                {item.technologies.length > 0 && (
                                  <div className="mt-3">
                                    <p className="mb-2 text-xs font-semibold text-slate-700">
                                      Technologies
                                    </p>

                                    <div className="flex flex-wrap gap-2">
                                      {item.technologies.map(
                                        (technology, techIndex) => (
                                          <span
                                            key={`${technology}-${techIndex}`}
                                            className="rounded-full bg-white px-3 py-1 text-xs font-medium text-indigo-700"
                                          >
                                            {technology}
                                          </span>
                                        )
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-2 text-sm text-slate-500">
                            No projects identified in the resume.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6">
                  <div className="text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                      <Upload size={25} />
                    </div>

                    <h3 className="mt-3 text-sm font-semibold text-slate-800">
                      Upload Your Resume
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Upload your latest resume in PDF format.
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        document
                          .getElementById("resume-upload")
                          ?.click()
                      }
                      disabled={uploading || removing || analyzing}
                      className="mx-auto mt-4 flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Upload size={17} />

                      {uploading
                        ? "Uploading Resume..."
                        : "Upload Resume"}
                    </button>

                    <p className="mt-3 text-xs text-slate-500">
                      Accepted format: PDF. Maximum file size: 5 MB.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Success and error messages */}
            {message && (
              <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
                {message}
              </p>
            )}

            {error && (
              <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Edit actions */}
            {editing && (
              <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-6">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={handleCancel}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
                >
                  <X size={17} />
                  Cancel
                </button>
              </div>
            )}
          </form>
        ) : null}
      </div>
    </div>
  );
}

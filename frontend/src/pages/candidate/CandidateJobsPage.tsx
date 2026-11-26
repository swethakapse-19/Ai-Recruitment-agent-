
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  BriefcaseBusiness,
  Search,
  MapPin,
  Clock,
  Loader2,
  AlertCircle,
  RefreshCw,
  X,
  Send,
  CheckCircle2,
  FileText,
  Download,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import {
  getPublishedJobs,
  submitApplication,
  getMyResume,
  downloadMyResume,
  getMatchedJobs,
} from "../../services/api";

import type {
  Job,
  ResumeResponse,
  MatchedJob,
} from "../../services/api";

export default function CandidateJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [matchedJobs, setMatchedJobs] = useState<MatchedJob[]>([]);

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // AI matching states
  const [matchingLoading, setMatchingLoading] = useState(true);
  const [matchingError, setMatchingError] = useState("");

  // Application modal states
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");
  const [appliedJobIds, setAppliedJobIds] = useState<number[]>([]);

  // Candidate resume states
  const [resume, setResume] = useState<ResumeResponse | null>(null);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeError, setResumeError] = useState("");
  const [downloadingResume, setDownloadingResume] = useState(false);

  // Fetch published jobs
  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const publishedJobs = await getPublishedJobs();
      setJobs(publishedJobs);
    } catch (err: any) {
      console.error("Failed to fetch jobs:", err);

      setError(
        err.response?.data?.detail ||
          err.message ||
          "Unable to load jobs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch AI-powered job recommendations
  const fetchMatchedJobs = async () => {
    try {
      setMatchingLoading(true);
      setMatchingError("");

      const response = await getMatchedJobs();
      setMatchedJobs(response.matches);
    } catch (err: any) {
      console.error("AI job matching failed:", err);

      setMatchedJobs([]);
      setMatchingError(
        err.message || "Unable to load AI job recommendations."
      );
    } finally {
      setMatchingLoading(false);
    }
  };

  // Load jobs and AI recommendations when the page opens
  useEffect(() => {
    fetchJobs();
    fetchMatchedJobs();
  }, []);

  // Search published jobs
  const filteredJobs = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return jobs;

    return jobs.filter((job) =>
      [
        job.title,
        job.description,
        job.location,
        job.skills_required,
        job.employment_type,
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query))
    );
  }, [jobs, search]);

  // Find AI match information for a particular job
  const getJobMatch = (jobId: number) =>
    matchedJobs.find((match) => match.job_id === jobId);

  const formatEmploymentType = (type: string) =>
    type.replace("_", " ").replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );

  // Open the job details and application popup
  const openApplicationModal = async (job: Job) => {
    setSelectedJob(job);
    setCoverLetter("");
    setApplicationMessage("");
    setApplicationError("");

    setResume(null);
    setResumeError("");
    setResumeLoading(true);

    try {
      const resumeData = await getMyResume();
      setResume(resumeData);
    } catch (err: any) {
      console.error("Failed to load candidate resume:", err);

      setResumeError(
        err.message || "Unable to load your resume."
      );
    } finally {
      setResumeLoading(false);
    }
  };

  // Securely download the candidate's resume
  const handleResumeDownload = async () => {
    try {
      setDownloadingResume(true);
      setResumeError("");

      const blob = await downloadMyResume();

      const fileUrl = URL.createObjectURL(blob);
      const downloadLink = document.createElement("a");

      downloadLink.href = fileUrl;
      downloadLink.download = resume?.file_name || "resume";

      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      window.setTimeout(() => {
        URL.revokeObjectURL(fileUrl);
      }, 1000);
    } catch (err: any) {
      console.error("Resume download failed:", err);

      setResumeError(
        err.message || "Unable to download your resume. Please try again."
      );
    } finally {
      setDownloadingResume(false);
    }
  };

  // Close the application popup
  const closeApplicationModal = () => {
    if (submitting) return;

    setSelectedJob(null);
    setCoverLetter("");
    setApplicationMessage("");
    setApplicationError("");
    setResume(null);
    setResumeError("");
  };

  // Submit application to the FastAPI backend
  const handleApplicationSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedJob) return;

    try {
      setSubmitting(true);
      setApplicationError("");
      setApplicationMessage("");

      await submitApplication({
        job_id: selectedJob.id,
        cover_letter: coverLetter.trim() || null,
      });

      setAppliedJobIds((previous) =>
        previous.includes(selectedJob.id)
          ? previous
          : [...previous, selectedJob.id]
      );

      setApplicationMessage(
        "Your application has been submitted successfully!"
      );
    } catch (err: any) {
      console.error("Application submission failed:", err);

      setApplicationError(
        err.message || "Unable to submit your application. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Find Jobs
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Discover job opportunities that match your skills and career goals.
        </p>
      </div>

      {/* Search section */}
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
            <Search size={19} className="text-slate-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search job titles, locations or skills"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setSearch("")}
            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Clear Search
          </button>
        </div>
      </div>

      {/* AI Job Matching section */}
      <div className="mt-8 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-indigo-600 p-2 text-white">
                <Sparkles size={20} />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                AI-Powered Job Recommendations
              </h2>
            </div>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Discover opportunities based on your resume, skills,
              experience and projects.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchMatchedJobs}
            disabled={matchingLoading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {matchingLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <RefreshCw size={16} />
            )}
            Refresh Matches
          </button>
        </div>

        {matchingLoading ? (
          <div className="mt-6 flex items-center gap-3 rounded-xl bg-white p-5">
            <Loader2
              size={22}
              className="animate-spin text-indigo-600"
            />

            <p className="text-sm text-slate-600">
              Analyzing your profile and finding suitable jobs...
            </p>
          </div>
        ) : matchingError ? (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0 text-amber-600"
              />

              <div>
                <p className="text-sm font-semibold text-amber-800">
                  AI recommendations are currently unavailable
                </p>

                <p className="mt-1 text-sm text-amber-700">
                  {matchingError}
                </p>

                <button
                  type="button"
                  onClick={fetchMatchedJobs}
                  className="mt-3 text-sm font-semibold text-amber-800 underline"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        ) : matchedJobs.length === 0 ? (
          <div className="mt-6 rounded-xl bg-white p-5">
            <p className="text-sm font-semibold text-slate-800">
              No AI job recommendations available yet.
            </p>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Upload and analyze your resume from your Candidate Profile,
              then try refreshing your recommendations. Published jobs
              are still available below.
            </p>
          </div>
        ) : (
          <div className="mt-6">
            <div className="mb-4 flex items-center gap-2">
              <TrendingUp size={18} className="text-indigo-600" />

              <p className="text-sm font-semibold text-slate-800">
                {matchedJobs.length} AI-matched opportunities found
              </p>
            </div>

            <div className="space-y-4">
              {matchedJobs
                .filter((match) =>
                  jobs.some((job) => job.id === match.job_id)
                )
                .filter((match) => {
                  const query = search.trim().toLowerCase();

                  if (!query) return true;

                  const job = jobs.find(
                    (item) => item.id === match.job_id
                  );

                  if (!job) return false;

                  return [
                    job.title,
                    job.description,
                    job.location,
                    job.skills_required,
                    job.employment_type,
                  ]
                    .filter(Boolean)
                    .some((value) =>
                      value!.toLowerCase().includes(query)
                    );
                })
                .map((match) => {
                  const job = jobs.find(
                    (item) => item.id === match.job_id
                  );

                  if (!job) return null;

                  return (
                    <div
                      key={match.job_id}
                      className="rounded-xl border border-indigo-100 bg-white p-5"
                    >
                      <div className="flex flex-col justify-between gap-4 sm:flex-row">
                        <div>
                          <h3 className="text-base font-bold text-slate-900">
                            {match.title}
                          </h3>

                          <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-500">
                            {match.location && (
                              <span className="flex items-center gap-1.5">
                                <MapPin size={15} />
                                {match.location}
                              </span>
                            )}

                            <span className="flex items-center gap-1.5">
                              <Clock size={15} />
                              {formatEmploymentType(match.employment_type)}
                            </span>
                          </div>
                        </div>

                        <div className="h-fit min-w-28 rounded-xl bg-indigo-50 px-4 py-3 text-center">
                          <p className="text-2xl font-extrabold text-indigo-700">
                            {Math.round(match.match_score)}%
                          </p>

                          <p className="text-xs font-semibold text-indigo-600">
                            Match Score
                          </p>
                        </div>
                      </div>

                      <p className="mt-4 text-sm leading-6 text-slate-600">
                        {match.reason}
                      </p>

                      {match.matched_skills.length > 0 && (
                        <div className="mt-4">
                          <p className="text-xs font-bold uppercase tracking-wide text-green-700">
                            Matched Skills
                          </p>

                          <div className="mt-2 flex flex-wrap gap-2">
                            {match.matched_skills.map((skill, index) => (
                              <span
                                key={`${skill}-${index}`}
                                className="rounded-lg bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700"
                              >
                                <CheckCircle2
                                  size={12}
                                  className="mr-1 inline"
                                />
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {match.missing_skills.length > 0 && (
                        <div className="mt-4">
                          <p className="text-xs font-bold uppercase tracking-wide text-amber-700">
                            Skills to Improve
                          </p>

                          <div className="mt-2 flex flex-wrap gap-2">
                            {match.missing_skills.map((skill, index) => (
                              <span
                                key={`${skill}-${index}`}
                                className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="mt-4 flex flex-col justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                        <span className="text-xs text-slate-500">
                          Experience fit: {match.experience_fit}
                        </span>

                        <button
                          type="button"
                          onClick={() => openApplicationModal(job)}
                          disabled={appliedJobIds.includes(job.id)}
                          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-green-600"
                        >
                          {appliedJobIds.includes(job.id)
                            ? "Application Submitted"
                            : "View Details & Apply"}
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
      </div>

      {/* Published job listings */}
      <div className="mt-8">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Loader2
              className="mx-auto animate-spin text-indigo-600"
              size={32}
            />

            <p className="mt-4 text-sm text-slate-500">
              Loading available jobs...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-white p-10 text-center">
            <AlertCircle className="mx-auto text-red-500" size={32} />

            <p className="mt-4 text-sm text-red-600">{error}</p>

            <button
              onClick={fetchJobs}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <div className="mx-auto inline-flex rounded-2xl bg-indigo-50 p-4 text-indigo-600">
              <BriefcaseBusiness size={36} />
            </div>

            <h2 className="mt-5 text-lg font-bold text-slate-900">
              {jobs.length === 0
                ? "No job listings available yet"
                : "No matching jobs found"}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {jobs.length === 0
                ? "Recruiters have not published any jobs yet. Please check again later."
                : "Try searching with a different job title, location or skill."}
            </p>
          </div>
        ) : (
          <div>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                Available Opportunities
              </h2>

              <span className="text-sm text-slate-500">
                {filteredJobs.length} jobs found
              </span>
            </div>

            <div className="space-y-5">
              {filteredJobs.map((job) => {
                const match = getJobMatch(job.id);

                return (
                  <div
                    key={job.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-indigo-200 hover:shadow-md"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-900">
                            {job.title}
                          </h3>

                          {match && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                              <Sparkles size={13} />
                              {Math.round(match.match_score)}% AI Match
                            </span>
                          )}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500">
                          {job.location && (
                            <span className="flex items-center gap-1.5">
                              <MapPin size={16} />
                              {job.location}
                            </span>
                          )}

                          <span className="flex items-center gap-1.5">
                            <Clock size={16} />
                            {formatEmploymentType(job.employment_type)}
                          </span>
                        </div>
                      </div>

                      <span className="h-fit w-fit rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        Published
                      </span>
                    </div>

                    <p className="mt-5 whitespace-pre-line text-sm leading-6 text-slate-600">
                      {job.description}
                    </p>

                    {job.requirements && (
                      <div className="mt-4">
                        <h4 className="text-sm font-semibold text-slate-800">
                          Requirements
                        </h4>

                        <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-500">
                          {job.requirements}
                        </p>
                      </div>
                    )}

                    {job.skills_required && (
                      <div className="mt-4">
                        <h4 className="text-sm font-semibold text-slate-800">
                          Required Skills
                        </h4>

                        <div className="mt-2 flex flex-wrap gap-2">
                          {job.skills_required.split(",").map((skill, index) => (
                            <span
                              key={index}
                              className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700"
                            >
                              {skill.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                      <span className="text-xs text-slate-400">
                        Posted on{" "}
                        {new Date(job.created_at).toLocaleDateString("en-IN")}
                      </span>

                      <button
                        type="button"
                        onClick={() => openApplicationModal(job)}
                        disabled={appliedJobIds.includes(job.id)}
                        className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-green-600"
                      >
                        {appliedJobIds.includes(job.id)
                          ? "Application Submitted"
                          : "View Details & Apply"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Application popup modal */}
      {selectedJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeApplicationModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-modal-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
          >
            {/* Modal header */}
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">
              <div>
                <h2
                  id="application-modal-title"
                  className="text-xl font-bold text-slate-900"
                >
                  Job Details & Application
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Review the opportunity before applying.
                </p>
              </div>

              <button
                type="button"
                onClick={closeApplicationModal}
                disabled={submitting}
                aria-label="Close application popup"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* Selected job details */}
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  {selectedJob.title}
                </h3>

                <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500">
                  {selectedJob.location && (
                    <span className="flex items-center gap-1.5">
                      <MapPin size={16} />
                      {selectedJob.location}
                    </span>
                  )}

                  <span className="flex items-center gap-1.5">
                    <Clock size={16} />
                    {formatEmploymentType(selectedJob.employment_type)}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-800">
                  Job Description
                </h4>

                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                  {selectedJob.description}
                </p>
              </div>

              {selectedJob.responsibilities && (
                <div>
                  <h4 className="font-semibold text-slate-800">
                    Responsibilities
                  </h4>

                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                    {selectedJob.responsibilities}
                  </p>
                </div>
              )}

              {selectedJob.requirements && (
                <div>
                  <h4 className="font-semibold text-slate-800">
                    Requirements
                  </h4>

                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                    {selectedJob.requirements}
                  </p>
                </div>
              )}

              {selectedJob.skills_required && (
                <div>
                  <h4 className="font-semibold text-slate-800">
                    Required Skills
                  </h4>

                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedJob.skills_required.split(",").map((skill, index) => (
                      <span
                        key={index}
                        className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700"
                      >
                        {skill.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Candidate resume section */}
              <div className="border-t border-slate-200 pt-5">
                <h3 className="text-lg font-bold text-slate-900">
                  Your Resume
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your uploaded profile resume will be associated with your application.
                </p>

                {resumeLoading ? (
                  <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <Loader2
                      size={20}
                      className="animate-spin text-indigo-600"
                    />

                    <p className="text-sm text-slate-600">
                      Loading your resume...
                    </p>
                  </div>
                ) : resume ? (
                  <div className="mt-4 flex flex-col justify-between gap-4 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="rounded-lg bg-white p-3 text-indigo-600">
                        <FileText size={24} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {resume.file_name}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Uploaded on{" "}
                          {new Date(resume.uploaded_at).toLocaleDateString("en-IN")}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleResumeDownload}
                      disabled={downloadingResume}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {downloadingResume ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          Downloading...
                        </>
                      ) : (
                        <>
                          <Download size={16} />
                          Download Resume
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle
                        size={20}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />

                      <div>
                        <p className="text-sm font-semibold text-amber-800">
                          No resume uploaded
                        </p>

                        <p className="mt-1 text-sm leading-5 text-amber-700">
                          {resumeError ||
                            "Upload a resume from your Candidate Profile to make it available to recruiters."}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {resumeError && resume && (
                  <p className="mt-3 text-sm text-red-600">
                    {resumeError}
                  </p>
                )}
              </div>

              {/* Application submission section */}
              <div className="border-t border-slate-200 pt-5">
                <h3 className="text-lg font-bold text-slate-900">
                  Submit Your Application
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Introduce yourself and explain why you are interested in this position.
                </p>

                {applicationMessage ? (
                  <div className="mt-5 rounded-xl border border-green-200 bg-green-50 p-5">
                    <CheckCircle2 className="text-green-600" size={30} />

                    <p className="mt-2 font-semibold text-green-800">
                      Application Submitted!
                    </p>

                    <p className="mt-1 text-sm text-green-700">
                      {applicationMessage}
                    </p>

                    <button
                      type="button"
                      onClick={closeApplicationModal}
                      className="mt-4 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
                    >
                      Close
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleApplicationSubmit}
                    className="mt-5"
                  >
                    <label
                      htmlFor="cover-letter"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Cover Letter
                    </label>

                    <textarea
                      id="cover-letter"
                      value={coverLetter}
                      onChange={(event) => setCoverLetter(event.target.value)}
                      placeholder="Write a short introduction about yourself and why you are suitable for this position..."
                      maxLength={5000}
                      rows={6}
                      className="w-full resize-y rounded-xl border border-slate-300 p-4 text-sm leading-6 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />

                    <p className="mt-1 text-right text-xs text-slate-400">
                      {coverLetter.length}/5000 characters
                    </p>

                    {applicationError && (
                      <div className="mt-4 flex gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        <AlertCircle
                          size={19}
                          className="shrink-0"
                        />

                        <p>{applicationError}</p>
                      </div>
                    )}

                    <div className="mt-5 flex flex-col-reverse justify-end gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={closeApplicationModal}
                        disabled={submitting}
                        className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submitting ? (
                          <>
                            <Loader2 size={17} className="animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <Send size={17} />
                            Submit Application
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

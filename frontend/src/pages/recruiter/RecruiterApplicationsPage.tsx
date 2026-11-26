
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  Filter,
  Loader2,
  AlertCircle,
  RefreshCw,
  MapPin,
  CalendarDays,
  FileText,
  CheckCircle2,
  Clock,
  GraduationCap,
  UserRound,
  BrainCircuit,
  Sparkles,
  X,
} from "lucide-react";

import {
  getRecruiterApplications,
  updateApplicationStatus,
  screenCandidateApplication,
} from "../../services/api";

import type {
  RecruiterApplicationResponse,
  ApplicationStatus,
  CandidateScreeningResponse,
} from "../../services/api";

export default function RecruiterApplicationsPage() {
  const [applications, setApplications] = useState<
    RecruiterApplicationResponse[]
  >([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const [selectedApplication, setSelectedApplication] =
    useState<RecruiterApplicationResponse | null>(null);

  const [screeningResult, setScreeningResult] =
    useState<CandidateScreeningResponse | null>(null);

  const [screeningLoading, setScreeningLoading] = useState(false);
  const [screeningError, setScreeningError] = useState("");

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getRecruiterApplications();
      setApplications(data);
    } catch (err) {
      console.error("Failed to load applications:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleStatusUpdate = async (
    applicationId: number,
    newStatus: ApplicationStatus
  ) => {
    try {
      setUpdatingId(applicationId);
      setError("");

      const updated = await updateApplicationStatus(
        applicationId,
        newStatus
      );

      setApplications((previous) =>
        previous.map((application) =>
          application.id === applicationId
            ? { ...application, ...updated }
            : application
        )
      );

      setSelectedApplication((previous) =>
        previous?.id === applicationId
          ? { ...previous, ...updated }
          : previous
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update application status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleScreenCandidate = async (
    application: RecruiterApplicationResponse
  ) => {
    try {
      setSelectedApplication(application);
      setScreeningResult(null);
      setScreeningError("");
      setScreeningLoading(true);

      const result = await screenCandidateApplication(application.id);

      setScreeningResult(result);
    } catch (err) {
      setScreeningError(
        err instanceof Error
          ? err.message
          : "Unable to screen this candidate."
      );
    } finally {
      setScreeningLoading(false);
    }
  };

  const closeCandidateDetails = () => {
    setSelectedApplication(null);
    setScreeningResult(null);
    setScreeningError("");
    setScreeningLoading(false);
  };

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();

    return applications.filter((application) => {
      const matchesSearch = [
        application.candidate.headline,
        application.candidate.location,
        application.candidate.skills,
        application.candidate.education,
        application.job.title,
        application.cover_letter,
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query));

      const matchesStatus =
        status === "all" ||
        application.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [applications, search, status]);

  const totalApplications = applications.length;

  const shortlistedCount = applications.filter(
    (application) => application.status === "shortlisted"
  ).length;

  const reviewingCount = applications.filter(
    (application) =>
      application.status === "submitted" ||
      application.status === "reviewing"
  ).length;

  const getStatusStyle = (applicationStatus: string) => {
    switch (applicationStatus) {
      case "shortlisted":
        return "bg-green-50 text-green-700";

      case "rejected":
        return "bg-red-50 text-red-700";

      case "interview":
        return "bg-purple-50 text-purple-700";

      case "hired":
        return "bg-indigo-50 text-indigo-700";

      case "reviewing":
        return "bg-amber-50 text-amber-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const formatStatus = (value: string) =>
    value.replace("_", " ").replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );

  const renderScreeningList = (
    title: string,
    items: string[],
    color: string
  ) => (
    <div>
      <h4 className="font-semibold text-slate-800">{title}</h4>

      {items.length > 0 ? (
        <ul className="mt-2 space-y-2">
          {items.map((item, index) => (
            <li
              key={`${title}-${index}`}
              className={`rounded-lg p-3 text-sm leading-6 ${color}`}
            >
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-slate-500">
          No information identified.
        </p>
      )}
    </div>
  );

  return (
    <div>
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Applications
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Review applications and manage your candidate pipeline.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchApplications}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Applications",
            value: totalApplications,
            icon: Users,
            color: "text-indigo-600 bg-indigo-50",
          },
          {
            label: "Shortlisted",
            value: shortlistedCount,
            icon: CheckCircle2,
            color: "text-green-600 bg-green-50",
          },
          {
            label: "Under Review",
            value: reviewingCount,
            icon: Clock,
            color: "text-amber-600 bg-amber-50",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {item.label}
                </p>

                <div className={`rounded-xl p-2 ${item.color}`}>
                  <Icon size={20} />
                </div>
              </div>

              <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                {item.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Search and filters */}
      <div className="mt-8 flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="relative min-w-52 flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search candidates, skills or jobs..."
            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div className="relative">
          <Filter
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-8 text-sm outline-none focus:border-indigo-500"
          >
            <option value="all">All statuses</option>
            <option value="submitted">Submitted</option>
            <option value="reviewing">Under Review</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="interview">Interview</option>
            <option value="rejected">Rejected</option>
            <option value="hired">Hired</option>
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Loading and applications */}
      {loading ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Loader2
            size={32}
            className="mx-auto animate-spin text-indigo-600"
          />

          <p className="mt-4 text-sm text-slate-500">
            Loading applications...
          </p>
        </div>
      ) : applications.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Users size={42} className="mx-auto text-slate-300" />

          <h2 className="mt-4 text-lg font-bold text-slate-800">
            No applications received yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Applications submitted by candidates for your company's
            published jobs will appear here.
          </p>
        </div>
      ) : filteredApplications.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Search size={38} className="mx-auto text-slate-300" />

          <h2 className="mt-4 font-bold text-slate-800">
            No matching applications
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Try a different search term or status filter.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Candidate Applications
            </h2>

            <span className="text-sm text-slate-500">
              {filteredApplications.length} results
            </span>
          </div>

          {filteredApplications.map((application) => (
            <div
              key={application.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:shadow-md"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <UserRound size={24} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      {application.candidate.headline ||
                        `Candidate #${application.candidate.id}`}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {application.job.title}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                      {application.candidate.location && (
                        <span className="flex items-center gap-1">
                          <MapPin size={14} />
                          {application.candidate.location}
                        </span>
                      )}

                      <span className="flex items-center gap-1">
                        <CalendarDays size={14} />
                        {new Date(
                          application.applied_at
                        ).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>

                <span
                  className={`h-fit w-fit rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(application.status)}`}
                >
                  {formatStatus(application.status)}
                </span>
              </div>

              {application.candidate.skills && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-slate-500">
                    Skills
                  </p>

                  <p className="mt-1 text-sm text-slate-700">
                    {application.candidate.skills}
                  </p>
                </div>
              )}

              {application.cover_letter && (
                <div className="mt-4 rounded-xl bg-slate-50 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <FileText size={16} />
                    Cover Letter
                  </p>

                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                    {application.cover_letter}
                  </p>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setScreeningResult(null);
                      setScreeningError("");
                      setSelectedApplication(application);
                    }}
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    View Candidate Details
                  </button>

                  <button
                    type="button"
                    onClick={() => handleScreenCandidate(application)}
                    disabled={screeningLoading}
                    className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    <Sparkles size={15} />
                    AI Screen Candidate
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={updatingId === application.id}
                    onClick={() =>
                      handleStatusUpdate(application.id, "shortlisted")
                    }
                    className="rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-100 disabled:opacity-50"
                  >
                    Shortlist
                  </button>

                  <button
                    type="button"
                    disabled={updatingId === application.id}
                    onClick={() =>
                      handleStatusUpdate(application.id, "interview")
                    }
                    className="rounded-lg bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-100 disabled:opacity-50"
                  >
                    Interview
                  </button>

                  <button
                    type="button"
                    disabled={updatingId === application.id}
                    onClick={() =>
                      handleStatusUpdate(application.id, "rejected")
                    }
                    className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >
                    Reject
                  </button>

                  <button
                    type="button"
                    disabled={updatingId === application.id}
                    onClick={() =>
                      handleStatusUpdate(application.id, "hired")
                    }
                    className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
                  >
                    Hire
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Candidate details and AI screening popup */}
      {selectedApplication && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeCandidateDetails();
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Candidate Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Application for {selectedApplication.job.title}
                </p>
              </div>

              <button
                type="button"
                onClick={closeCandidateDetails}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close candidate details"
              >
                <X size={20} />
              </button>
            </div>

            {/* Candidate information */}
            <div className="mt-6 space-y-5">
              <div>
                <h3 className="font-semibold text-slate-800">
                  Profile Summary
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {selectedApplication.candidate.summary ||
                    "No profile summary provided."}
                </p>
              </div>

              <div>
                <h3 className="flex items-center gap-2 font-semibold text-slate-800">
                  <GraduationCap size={18} />
                  Education
                </h3>

                <p className="mt-2 text-sm text-slate-600">
                  {selectedApplication.candidate.education ||
                    "Not provided"}
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  Experience
                </h3>

                <p className="mt-2 text-sm text-slate-600">
                  {selectedApplication.candidate.experience_years != null
                    ? `${selectedApplication.candidate.experience_years} years`
                    : "Not provided"}
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-slate-800">
                  Skills
                </h3>

                <p className="mt-2 text-sm text-slate-600">
                  {selectedApplication.candidate.skills || "Not provided"}
                </p>
              </div>

              {selectedApplication.candidate.resume_url && (
                <a
                  href={selectedApplication.candidate.resume_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  <FileText size={17} />
                  View Resume
                </a>
              )}

              <div>
                <h3 className="font-semibold text-slate-800">
                  Application Status
                </h3>

                <p className="mt-2 text-sm text-slate-600">
                  {formatStatus(selectedApplication.status)}
                </p>
              </div>
            </div>

            {/* AI screening */}
            <div className="mt-7 border-t border-slate-200 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                    <BrainCircuit className="text-indigo-600" size={22} />
                    AI Candidate Screening
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Resume analysis against this job's requirements.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleScreenCandidate(selectedApplication)
                  }
                  disabled={screeningLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {screeningLoading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Sparkles size={16} />
                  )}
                  {screeningLoading ? "Analyzing..." : "Run AI Screening"}
                </button>
              </div>

              {screeningLoading && (
                <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50 p-6 text-center">
                  <Loader2
                    size={30}
                    className="mx-auto animate-spin text-indigo-600"
                  />

                  <p className="mt-3 font-semibold text-indigo-900">
                    Analyzing candidate resume
                  </p>

                  <p className="mt-1 text-sm text-indigo-700">
                    Comparing resume evidence with the job requirements.
                    This may take a little time.
                  </p>
                </div>
              )}

              {screeningError && (
                <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={19} className="shrink-0" />
                  <p>{screeningError}</p>
                </div>
              )}

              {screeningResult &&
                screeningResult.application_id === selectedApplication.id && (
                  <div className="mt-6 space-y-5">
                    <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
                      <div className="flex items-center gap-2 font-semibold text-indigo-900">
                        <CheckCircle2 size={18} />
                        Screening analysis completed
                      </div>

                      <p className="mt-2 text-sm leading-6 text-indigo-800">
                        {screeningResult.screening.resume_summary}
                      </p>
                    </div>

                    {renderScreeningList(
                      "Matched Skills",
                      screeningResult.screening.matched_skills,
                      "bg-green-50 text-green-800"
                    )}

                    {renderScreeningList(
                      "Missing or Unverified Skills",
                      screeningResult.screening.missing_or_unverified_skills,
                      "bg-amber-50 text-amber-800"
                    )}

                    {renderScreeningList(
                      "Relevant Experience",
                      screeningResult.screening.relevant_experience,
                      "bg-slate-50 text-slate-700"
                    )}

                    {renderScreeningList(
                      "Relevant Projects",
                      screeningResult.screening.relevant_projects,
                      "bg-slate-50 text-slate-700"
                    )}

                    {renderScreeningList(
                      "Evidence-Based Observations",
                      screeningResult.screening.evidence_observations,
                      "bg-blue-50 text-blue-800"
                    )}

                    {renderScreeningList(
                      "Areas Requiring Human Verification",
                      screeningResult.screening.human_verification_areas,
                      "bg-amber-50 text-amber-800"
                    )}

                    <div>
                      <h4 className="font-semibold text-slate-800">
                        Limitations
                      </h4>

                      <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-600">
                        {screeningResult.screening.limitations}
                      </p>
                    </div>

                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                      <p className="text-sm font-semibold text-amber-900">
                        Important: Human decision required
                      </p>

                      <p className="mt-2 text-sm leading-6 text-amber-800">
                        {screeningResult.notice}
                      </p>
                    </div>
                  </div>
                )}

              {!screeningLoading &&
                !screeningError &&
                !screeningResult && (
                  <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-6 text-center">
                    <BrainCircuit
                      size={30}
                      className="mx-auto text-slate-400"
                    />

                    <p className="mt-3 text-sm font-semibold text-slate-700">
                      No AI screening performed yet
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Run AI screening to analyze the candidate's resume
                      against the job requirements.
                    </p>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

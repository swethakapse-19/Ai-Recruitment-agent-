
import { useCallback, useEffect, useState } from "react";
import {
  FileText,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import {
  getMyApplications,
  type CandidateApplicationResponse,
} from "../../services/api";

const statusStyles: Record<
  string,
  { label: string; className: string }
> = {
  submitted: {
    label: "Submitted",
    className: "bg-blue-50 text-blue-700",
  },
  reviewing: {
    label: "Reviewing",
    className: "bg-amber-50 text-amber-700",
  },
  shortlisted: {
    label: "Shortlisted",
    className: "bg-green-50 text-green-700",
  },
  interview: {
    label: "Interview",
    className: "bg-purple-50 text-purple-700",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-700",
  },
  hired: {
    label: "Hired",
    className: "bg-emerald-50 text-emerald-700",
  },
};

function formatDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function CandidateApplicationsPage() {
  const [applications, setApplications] = useState<
    CandidateApplicationResponse[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyApplications();

      setApplications(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your applications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  const totalApplications = applications.length;

  const inProgressApplications = applications.filter((application) => {
    const status = application.status.toLowerCase();

    return status !== "rejected" && status !== "hired";
  }).length;

  const shortlistedApplications = applications.filter(
    (application) =>
      application.status.toLowerCase() === "shortlisted"
  ).length;

  return (
    <div>
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            My Applications
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Track the jobs you have applied for and monitor their progress.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadApplications()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Application summary */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <FileText size={23} />
          </div>

          <p className="mt-5 text-sm text-slate-500">
            Total Applications
          </p>

          <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
            {loading ? "..." : totalApplications}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="inline-flex rounded-xl bg-amber-50 p-3 text-amber-600">
            <BriefcaseBusiness size={23} />
          </div>

          <p className="mt-5 text-sm text-slate-500">
            In Progress
          </p>

          <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
            {loading ? "..." : inProgressApplications}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="inline-flex rounded-xl bg-green-50 p-3 text-green-600">
            <CheckCircle2 size={23} />
          </div>

          <p className="mt-5 text-sm text-slate-500">
            Shortlisted
          </p>

          <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
            {loading ? "..." : shortlistedApplications}
          </h2>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <RefreshCw
            size={30}
            className="mx-auto animate-spin text-indigo-600"
          />

          <p className="mt-4 text-sm text-slate-500">
            Loading your applications...
          </p>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle
              size={22}
              className="mt-0.5 shrink-0 text-red-600"
            />

            <div>
              <h2 className="font-bold text-red-800">
                Unable to load applications
              </h2>

              <p className="mt-2 text-sm text-red-700">
                {error}
              </p>

              <button
                type="button"
                onClick={() => void loadApplications()}
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && applications.length === 0 && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <FileText
            size={40}
            className="mx-auto text-slate-300"
          />

          <h2 className="mt-5 text-lg font-bold text-slate-900">
            No applications yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            You haven't applied for any jobs yet. Your applications and
            their status updates will appear here.
          </p>
        </div>
      )}

      {/* Application list */}
      {!loading && !error && applications.length > 0 && (
        <div className="mt-8 space-y-5">
          {applications.map((application) => {
            const currentStatus = application.status.toLowerCase();

            const status =
              statusStyles[currentStatus] ?? {
                label: application.status,
                className: "bg-slate-100 text-slate-700",
              };

            return (
              <div
                key={application.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {application.job.title}
                    </h2>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                      {application.job.location && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={15} />
                          {application.job.location}
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1.5">
                        <BriefcaseBusiness size={15} />
                        {application.job.employment_type.replace(
                          /_/g,
                          " "
                        )}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-bold ${status.className}`}
                  >
                    {status.label}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <CalendarDays size={17} />
                    <span>
                      Applied on: {formatDate(application.applied_at)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Clock size={17} />
                    <span>
                      Last updated: {formatDate(application.updated_at)}
                    </span>
                  </div>
                </div>

                {currentStatus === "shortlisted" && (
                  <div className="mt-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
                    <CheckCircle2
                      size={20}
                      className="mt-0.5 shrink-0 text-green-600"
                    />

                    <div>
                      <p className="font-bold text-green-800">
                        Congratulations! You have been shortlisted.
                      </p>

                      <p className="mt-1 text-sm text-green-700">
                        The recruiter has shortlisted your application.
                        Check your email for any further communication.
                      </p>
                    </div>
                  </div>
                )}

                {currentStatus === "rejected" && (
                  <div className="mt-5 flex items-start gap-3 rounded-xl bg-red-50 p-4">
                    <XCircle
                      size={20}
                      className="mt-0.5 shrink-0 text-red-600"
                    />

                    <p className="text-sm text-red-700">
                      Your application was not selected for this position.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

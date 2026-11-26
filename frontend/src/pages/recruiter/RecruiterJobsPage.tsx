
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import {
  BriefcaseBusiness,
  Plus,
  Search,
  MapPin,
  Clock,
  X,
  Loader2,
  AlertCircle,
  RefreshCw,
  Send,
  Trash2,
  Sparkles,
} from "lucide-react";

import {
  getMyJobs,
  createJob,
  updateJob,
  closeJob,
  generateJobDescription,
} from "../../services/api";

import type {
  Job,
  JobInput,
  EmploymentType,
} from "../../services/api";

const initialForm: JobInput = {
  title: "",
  description: "",
  requirements: "",
  responsibilities: "",
  location: "",
  employment_type: "full_time",
  experience_min: null,
  experience_max: null,
  salary_min: null,
  salary_max: null,
  skills_required: "",
};

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [generatingDescription, setGeneratingDescription] = useState(false);
  const [actionJobId, setActionJobId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [additionalContext, setAdditionalContext] = useState("");
  const [formData, setFormData] = useState<JobInput>(initialForm);

  const fetchJobs = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getMyJobs();
      setJobs(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchJobs();
  }, []);

  const filteredJobs = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return jobs;
    }

    return jobs.filter(
      (job) =>
        job.title.toLowerCase().includes(term) ||
        (job.location || "").toLowerCase().includes(term)
    );
  }, [jobs, search]);

  const publishedCount = jobs.filter(
    (job) => job.status === "published"
  ).length;

  const draftCount = jobs.filter(
    (job) => job.status === "draft"
  ).length;

  const handleInputChange = (
    field:
      | "title"
      | "description"
      | "requirements"
      | "responsibilities"
      | "location"
      | "skills_required",
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleEmploymentChange = (value: string) => {
    const employmentType = value as EmploymentType;

    setFormData((previous) => ({
      ...previous,
      employment_type: employmentType,
    }));
  };

  const handleNumberChange = (
    field:
      | "experience_min"
      | "experience_max"
      | "salary_min"
      | "salary_max",
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value === "" ? null : Number(value),
    }));
  };

  // Generate job description using AI
  const handleGenerateDescription = async () => {
    if (formData.title.trim().length < 2) {
      setError("Enter a valid job title before generating the description.");
      return;
    }

   if (
  formData.experience_min != null &&
  formData.experience_max != null &&
  formData.experience_min > formData.experience_max
) {
      setError(
        "Minimum experience cannot be greater than maximum experience."
      );
      return;
    }

    setGeneratingDescription(true);
    setError("");
    setSuccess("");

    try {
      const result = await generateJobDescription({
        title: formData.title.trim(),
        employment_type: formData.employment_type,
        location: formData.location?.trim() || null,
        experience_min: formData.experience_min,
        experience_max: formData.experience_max,
        skills_required: formData.skills_required?.trim() || null,
        additional_context: additionalContext.trim() || null,
      });

      setFormData((previous) => ({
        ...previous,
        description: result.description,
        requirements: result.requirements,
        responsibilities: result.responsibilities,
        skills_required: result.skills_required,
      }));

      setSuccess(
        "Job description generated successfully. Review and edit the content before creating the job."
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setGeneratingDescription(false);
    }
  };

  const handleCreateJob = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await createJob({
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        requirements: formData.requirements?.trim() || null,
        responsibilities: formData.responsibilities?.trim() || null,
        location: formData.location?.trim() || null,
        skills_required: formData.skills_required?.trim() || null,
      });

      setFormData({ ...initialForm });
      setAdditionalContext("");
      setShowForm(false);
      setSuccess("Job created successfully as a draft.");

      await fetchJobs();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublish = async (job: Job) => {
    setActionJobId(job.id);
    setError("");
    setSuccess("");

    try {
      await updateJob(job.id, { status: "published" });

      setSuccess(`"${job.title}" has been published.`);
      await fetchJobs();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionJobId(null);
    }
  };

  const handleCloseJob = async (job: Job) => {
    const confirmed = window.confirm(
      `Are you sure you want to close "${job.title}"?`
    );

    if (!confirmed) {
      return;
    }

    setActionJobId(job.id);
    setError("");
    setSuccess("");

    try {
      await closeJob(job.id);

      setSuccess(`"${job.title}" has been closed.`);
      await fetchJobs();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionJobId(null);
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setFormData({ ...initialForm });
    setAdditionalContext("");
  };

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Manage Jobs
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Create, publish, and manage your organization's job openings.
          </p>
        </div>

        <button
          onClick={() => {
            setError("");
            setSuccess("");
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          Post a Job
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Job creation form */}
      {showForm && (
        <form
          onSubmit={handleCreateJob}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Create a New Job
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Enter the details of your job opening or generate them using AI.
              </p>
            </div>

            <button
              type="button"
              onClick={closeForm}
              disabled={submitting || generatingDescription}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {/* Job title */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Job Title *
              </label>

              <input
                required
                minLength={2}
                maxLength={200}
                value={formData.title}
                onChange={(e) =>
                  handleInputChange("title", e.target.value)
                }
                placeholder="e.g. Software Development Engineer"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* Employment type */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Employment Type *
              </label>

              <select
                required
                value={formData.employment_type}
                onChange={(e) =>
                  handleEmploymentChange(e.target.value)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
              >
                <option value="full_time">Full Time</option>
                <option value="part_time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
                <option value="remote">Remote</option>
              </select>
            </div>

            {/* Location */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Location
              </label>

              <input
                value={formData.location || ""}
                onChange={(e) =>
                  handleInputChange("location", e.target.value)
                }
                placeholder="e.g. Bangalore / Remote"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* Experience */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Minimum Experience (Years)
              </label>

              <input
                type="number"
                min="0"
                value={formData.experience_min ?? ""}
                onChange={(e) =>
                  handleNumberChange("experience_min", e.target.value)
                }
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Maximum Experience (Years)
              </label>

              <input
                type="number"
                min="0"
                value={formData.experience_max ?? ""}
                onChange={(e) =>
                  handleNumberChange("experience_max", e.target.value)
                }
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* Skills */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Required Skills
              </label>

              <input
                value={formData.skills_required || ""}
                onChange={(e) =>
                  handleInputChange("skills_required", e.target.value)
                }
                placeholder="Python, React, SQL, Machine Learning..."
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* Additional AI context */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Additional Information for AI (Optional)
              </label>

              <textarea
                rows={3}
                value={additionalContext}
                onChange={(e) => setAdditionalContext(e.target.value)}
                maxLength={3000}
                placeholder="Describe the team, project, domain, tools, or any other details that should be considered when writing this job description..."
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />

              <p className="mt-1 text-xs text-slate-400">
                This information helps AI generate a more relevant job description.
              </p>
            </div>

            {/* AI generation button */}
            <div className="md:col-span-2">
              <button
                type="button"
                onClick={() => void handleGenerateDescription()}
                disabled={generatingDescription || submitting}
                className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {generatingDescription ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Sparkles size={17} />
                )}

                {generatingDescription
                  ? "Generating with AI..."
                  : "Generate with AI"}
              </button>

              <p className="mt-2 text-xs text-slate-500">
                AI will generate the description, requirements, responsibilities,
                and skills. You can edit the generated content before saving.
              </p>
            </div>

            {/* Description */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Job Description *
              </label>

              <textarea
                required
                minLength={20}
                rows={5}
                value={formData.description}
                onChange={(e) =>
                  handleInputChange("description", e.target.value)
                }
                placeholder="Describe the role and what the candidate will do..."
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* Requirements */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Requirements
              </label>

              <textarea
                rows={3}
                value={formData.requirements || ""}
                onChange={(e) =>
                  handleInputChange("requirements", e.target.value)
                }
                placeholder="Education, qualifications, and experience requirements..."
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* Responsibilities */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Responsibilities
              </label>

              <textarea
                rows={3}
                value={formData.responsibilities || ""}
                onChange={(e) =>
                  handleInputChange("responsibilities", e.target.value)
                }
                placeholder="List the main responsibilities..."
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {/* Salary */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Minimum Salary
              </label>

              <input
                type="number"
                min="0"
                value={formData.salary_min ?? ""}
                onChange={(e) =>
                  handleNumberChange("salary_min", e.target.value)
                }
                placeholder="e.g. 300000"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Maximum Salary
              </label>

              <input
                type="number"
                min="0"
                value={formData.salary_max ?? ""}
                onChange={(e) =>
                  handleNumberChange("salary_max", e.target.value)
                }
                placeholder="e.g. 600000"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Form actions */}
          <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={submitting || generatingDescription}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Plus size={17} />
              )}

              {submitting ? "Creating..." : "Create Job"}
            </button>

            <button
              type="button"
              onClick={closeForm}
              disabled={submitting || generatingDescription}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Job statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Jobs", value: jobs.length },
          { label: "Published", value: publishedCount },
          { label: "Drafts", value: draftCount },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <p className="text-sm text-slate-500">{item.label}</p>

            <h3 className="mt-2 text-2xl font-extrabold text-slate-900">
              {item.value}
            </h3>
          </div>
        ))}
      </div>

      {/* Search and refresh */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search job openings by title or location..."
            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <button
          onClick={() => void fetchJobs()}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Jobs list */}
      <div className="space-y-4">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <Loader2
              size={30}
              className="mx-auto animate-spin text-indigo-600"
            />

            <p className="mt-4 text-sm text-slate-500">
              Loading your job openings...
            </p>
          </div>
        ) : filteredJobs.length > 0 ? (
          filteredJobs.map((job) => (
            <div
              key={job.id}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-bold text-slate-900">
                    {job.title}
                  </h2>

                  <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <MapPin size={15} />
                      {job.location || "Location not specified"}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <Clock size={15} />
                      {job.employment_type.replace("_", " ")}
                    </span>
                  </div>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    job.status === "published"
                      ? "bg-green-100 text-green-700"
                      : job.status === "closed"
                        ? "bg-slate-100 text-slate-600"
                        : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {job.status.toUpperCase()}
                </span>
              </div>

              <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
                {job.description}
              </p>

              {job.skills_required && (
                <p className="mt-3 text-sm text-slate-500">
                  <span className="font-semibold text-slate-700">
                    Skills:{" "}
                  </span>
                  {job.skills_required}
                </p>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-400">
                  Created: {new Date(job.created_at).toLocaleDateString()}
                </p>

                <div className="flex flex-wrap gap-2">
                  {job.status === "draft" && (
                    <button
                      onClick={() => void handlePublish(job)}
                      disabled={actionJobId === job.id}
                      className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {actionJobId === job.id ? (
                        <Loader2
                          size={14}
                          className="animate-spin"
                        />
                      ) : (
                        <Send size={14} />
                      )}
                      Publish
                    </button>
                  )}

                  {job.status !== "closed" && (
                    <button
                      onClick={() => void handleCloseJob(job)}
                      disabled={actionJobId === job.id}
                      className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                    >
                      <Trash2 size={14} />
                      Close Job
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <BriefcaseBusiness
              size={42}
              className="mx-auto text-slate-300"
            />

            <h2 className="mt-4 text-lg font-bold text-slate-800">
              {search ? "No matching jobs found" : "No jobs created yet"}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {search
                ? "Try another job title or location."
                : "Start by posting your first job opening."}
            </p>

            {!search && (
              <button
                onClick={() => setShowForm(true)}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Plus size={18} />
                Create your first job
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

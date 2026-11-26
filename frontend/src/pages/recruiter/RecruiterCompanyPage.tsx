
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  Building2,
  Globe,
  MapPin,
  BriefcaseBusiness,
  Save,
  Loader2,
} from "lucide-react";

import {
  getMyCompany,
  updateMyCompany,
} from "../../services/api";

export default function RecruiterCompanyPage() {
  const [company, setCompany] = useState({
    name: "",
    website: "",
    industry: "",
    location: "",
    description: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadCompany = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getMyCompany();

        if (!isMounted) return;

        setCompany({
          name: data.name ?? "",
          website: data.website ?? "",
          industry: data.industry ?? "",
          location: data.location ?? "",
          description: data.description ?? "",
        });
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load company profile."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCompany();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setCompany((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccess("");
    setError("");
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!company.name.trim()) {
      setError("Company name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const updatedCompany = await updateMyCompany({
        name: company.name.trim(),
        website: company.website.trim() || null,
        industry: company.industry.trim() || null,
        location: company.location.trim() || null,
        description: company.description.trim() || null,
      });

      setCompany({
        name: updatedCompany.name ?? "",
        website: updatedCompany.website ?? "",
        industry: updatedCompany.industry ?? "",
        location: updatedCompany.location ?? "",
        description: updatedCompany.description ?? "",
      });

      setSuccess("Company profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update company profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center gap-3 text-slate-500">
        <Loader2 size={22} className="animate-spin" />
        <span className="text-sm font-medium">
          Loading company profile...
        </span>
      </div>
    );
  }

  return (
    <div>
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Company Profile
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Manage your organization information and company details.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="mt-8 max-w-4xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 md:p-8"
      >
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <div className="rounded-2xl bg-indigo-50 p-4 text-indigo-600">
            <Building2 size={32} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Organization Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Add information about your company.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            {success}
          </div>
        )}

        <div>
          <label
            htmlFor="company-name"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Company Name
          </label>

          <input
            id="company-name"
            name="name"
            value={company.name}
            onChange={handleChange}
            placeholder="Enter company name"
            required
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label
              htmlFor="company-website"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Website
            </label>

            <div className="relative">
              <Globe
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="company-website"
                name="website"
                type="url"
                value={company.website}
                onChange={handleChange}
                placeholder="https://example.com"
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="company-industry"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Industry
            </label>

            <div className="relative">
              <BriefcaseBusiness
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="company-industry"
                name="industry"
                value={company.industry}
                onChange={handleChange}
                placeholder="e.g. Information Technology"
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="company-location"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Company Location
          </label>

          <div className="relative">
            <MapPin
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              id="company-location"
              name="location"
              value={company.location}
              onChange={handleChange}
              placeholder="City, State, Country"
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="company-description"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Company Description
          </label>

          <textarea
            id="company-description"
            name="description"
            value={company.description}
            onChange={handleChange}
            rows={5}
            placeholder="Tell candidates about your organization..."
            className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-6">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Company Profile
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

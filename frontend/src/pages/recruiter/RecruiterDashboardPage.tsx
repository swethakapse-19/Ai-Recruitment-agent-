
import {
  BriefcaseBusiness,
  FileText,
  Users,
  ArrowRight,
  Plus,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function RecruiterDashboardPage() {
  const statistics = [
    {
      title: "Active Jobs",
      value: "0",
      icon: BriefcaseBusiness,
    },
    {
      title: "Applications",
      value: "0",
      icon: FileText,
    },
    {
      title: "Candidates",
      value: "0",
      icon: Users,
    },
  ];

  return (
    <div className="space-y-9">
      <section className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-8 text-white">
        <p className="text-sm font-medium text-indigo-100">
          RECRUITER WORKSPACE
        </p>

        <h1 className="mt-3 text-3xl font-extrabold">
          Welcome to your hiring dashboard!
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-7 text-indigo-100">
          Publish opportunities, review applications, and find
          the right candidates for your organization.
        </p>

        <Link
          to="/recruiter/jobs"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-50"
        >
          Manage jobs
          <ArrowRight size={17} />
        </Link>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="inline-flex rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Icon size={23} />
              </div>

              <p className="mt-5 text-sm text-slate-500">
                {item.title}
              </p>

              <h3 className="mt-2 text-3xl font-extrabold text-slate-900">
                {item.value}
              </h3>
            </div>
          );
        })}
      </section>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Hiring Overview
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Manage your organization's job openings and applicants.
            </p>
          </div>

          <Link
            to="/recruiter/jobs"
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={18} />
            Post a Job
          </Link>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <BriefcaseBusiness
            size={38}
            className="mx-auto text-slate-300"
          />

          <h3 className="mt-4 font-bold text-slate-800">
            No jobs posted yet
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Your job openings will appear here once you create them.
          </p>
        </div>
      </section>
    </div>
  );
}

import {
  BriefcaseBusiness,
  FileText,
  Search,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function CandidateDashboardPage() {
  const statistics = [
    {
      title: "Applied Jobs",
      value: "0",
      icon: FileText,
    },
    {
      title: "Interviews",
      value: "0",
      icon: BriefcaseBusiness,
    },
    {
      title: "Saved Jobs",
      value: "0",
      icon: Search,
    },
  ];

  return (
    <div>
      <section className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-8 text-white">
        <p className="text-sm font-medium text-indigo-100">
          CANDIDATE WORKSPACE
        </p>

        <h1 className="mt-3 text-3xl font-extrabold">
          Welcome to your dashboard!
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-7 text-indigo-100">
          Discover opportunities, manage your applications,
          and take the next step in your career.
        </p>

        <Link
          to="/candidate/jobs"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-50"
        >
          Explore jobs
          <ArrowRight size={17} />
        </Link>
      </section>

      <section className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Job Opportunities
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Explore opportunities that match your interests.
            </p>
          </div>

          <Link
            to="/candidate/jobs"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all jobs →
          </Link>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <BriefcaseBusiness
            size={38}
            className="mx-auto text-slate-300"
          />

          <h3 className="mt-4 font-bold text-slate-800">
            No job listings available yet
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            New opportunities will appear here when recruiters publish jobs.
          </p>
        </div>
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-slate-900">
            Recent Applications
          </h2>

          <Link
            to="/candidate/applications"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all applications →
          </Link>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <FileText size={38} className="mx-auto text-slate-300" />

          <h3 className="mt-4 font-bold text-slate-800">
            No applications yet
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Your submitted job applications will appear here.
          </p>
        </div>
      </section>
    </div>
  );
}

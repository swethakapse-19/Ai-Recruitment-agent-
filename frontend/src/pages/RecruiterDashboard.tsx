
import {
  BrainCircuit,
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  FileText,
  Settings,
  LogOut,
  Bell,
  Plus,
  ArrowRight,
} from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

export default function RecruiterDashboard() {
  const handleLogout = async () => {
    await signOut(auth);
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-slate-200 bg-white p-6 md:block">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-3 text-white">
            <BrainCircuit size={24} />
          </div>
          <div>
            <h1 className="font-extrabold text-slate-900">
              AI Recruitment
            </h1>
            <p className="text-xs text-slate-400">RECRUITER PORTAL</p>
          </div>
        </div>

        <nav className="mt-12 space-y-3">
          <a href="/recruiter/dashboard" className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 font-semibold text-indigo-600">
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a href="#jobs" className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50">
            <BriefcaseBusiness size={19} />
            Manage Jobs
          </a>

          <a href="#applications" className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50">
            <Users size={19} />
            Applications
          </a>

          <a href="#settings" className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50">
            <Settings size={19} />
            Settings
          </a>
        </nav>

        <button
          onClick={handleLogout}
          className="absolute bottom-8 left-6 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-500 hover:bg-red-50"
        >
          <LogOut size={19} />
          Sign out
        </button>
      </aside>

      <main className="min-h-screen md:ml-64">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5 md:px-10">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Recruiter Dashboard
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your hiring activities and discover talent.
            </p>
          </div>

          <button className="rounded-xl border border-slate-200 p-3 text-slate-600">
            <Bell size={20} />
          </button>
        </header>

        <div className="p-6 md:p-10">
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

            <a
              href="#jobs"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-50"
            >
              Manage jobs
              <ArrowRight size={17} />
            </a>
          </section>

          <section className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Active Jobs", value: "0", icon: BriefcaseBusiness },
              { title: "Applications", value: "0", icon: FileText },
              { title: "Candidates", value: "0", icon: Users },
            ].map((item) => {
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

          <section id="jobs" className="mt-10">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Job Listings
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Create and manage your organization's job openings.
                </p>
              </div>

              <button
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                onClick={() => alert("Job creation will be implemented next.")}
              >
                <Plus size={18} />
                Post a Job
              </button>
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
                Your published job openings will appear here.
              </p>
            </div>
          </section>

          <section id="applications" className="mt-10">
            <h2 className="text-xl font-extrabold text-slate-900">
              Recent Applications
            </h2>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <Users size={38} className="mx-auto text-slate-300" />

              <h3 className="mt-4 font-bold text-slate-800">
                No applications received yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Applications from candidates will appear here.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

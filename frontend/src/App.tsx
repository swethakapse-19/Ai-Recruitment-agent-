
import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  BriefcaseBusiness,
  FileSearch,
  Users,
  ChartNoAxesCombined,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import AuthPage from "./pages/AuthPage";
import RecruiterLayout from "./layouts/RecruiterLayout";
import RecruiterDashboardPage from "./pages/recruiter/RecruiterDashboardPage";
import RecruiterJobsPage from "./pages/recruiter/RecruiterJobsPage";
import RecruiterApplicationsPage from "./pages/recruiter/RecruiterApplicationsPage";
import RecruiterCompanyPage from "./pages/recruiter/RecruiterCompanyPage";
import RecruiterSettingsPage from "./pages/recruiter/RecruiterSettingsPage";
import CandidateLayout from "./layouts/CandidateLayout";
import CandidateDashboardPage from "./pages/candidate/CandidateDashboardPage";
import CandidateJobsPage from "./pages/candidate/CandidateJobsPage";
import CandidateApplicationsPage from "./pages/candidate/CandidateApplicationsPage";
import CandidateProfilePage from "./pages/candidate/CandidateProfilePage";
import CandidateSettingsPage from "./pages/candidate/CandidateSettingsPage";

function LandingPage() {
  const features = [
    {
      icon: FileSearch,
      title: "AI Resume Screening",
      description:
        "Analyze resumes and identify relevant skills against job requirements.",
    },
    {
      icon: BrainCircuit,
      title: "Intelligent Candidate Matching",
      description:
        "Use AI-assisted matching to help recruiters evaluate candidate relevance.",
    },
    {
      icon: Users,
      title: "Candidate Management",
      description:
        "Organize applicants, manage candidate profiles, and track hiring progress.",
    },
    {
      icon: BriefcaseBusiness,
      title: "Job Management",
      description:
        "Create job openings, publish opportunities, and manage applications.",
    },
    {
      icon: ChartNoAxesCombined,
      title: "Recruitment Analytics",
      description:
        "Understand recruitment activity through organized reports and insights.",
    },
    {
      icon: ShieldCheck,
      title: "Secure Workspaces",
      description:
        "Keep company recruitment information organized with role-based access.",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <BrainCircuit size={25} />
            </div>

            <div>
              <h1 className="text-lg font-extrabold tracking-tight">
                AI Recruitment Agent
              </h1>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-slate-400">
                RECRUITMENT INTELLIGENCE
              </p>
            </div>
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <a
              href="#features"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              Features
            </a>

            <a
              href="#how-it-works"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              How it works
            </a>

            <a
              href="#for-everyone"
              className="text-sm font-medium text-slate-600 hover:text-indigo-600"
            >
              For everyone
            </a>

            <Link
              to="/login"
              className="text-sm font-semibold text-slate-700 hover:text-indigo-600"
            >
              Log in
            </Link>

            <Link
              to="/register"
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700"
            >
              Get started
              <ArrowRight size={17} />
            </Link>
          </div>

          <Link
            to="/register"
            className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white md:hidden"
          >
            Get started
          </Link>
        </nav>
      </header>

      {/* Hero section */}
      <main>
        <section className="relative overflow-hidden">
          <div className="absolute -right-40 -top-20 h-[500px] w-[500px] rounded-full bg-indigo-100/70 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full bg-violet-100/60 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 lg:grid-cols-2 lg:py-32">
            <div>
              <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
                <Sparkles size={16} />
                Smarter hiring starts here
              </div>

              <h2 className="text-5xl font-extrabold leading-[1.12] tracking-tight text-slate-950 md:text-6xl">
                Find the right people.
                <span className="mt-2 block text-indigo-600">
                  Build better teams.
                </span>
              </h2>

              <p className="mt-7 max-w-xl text-lg leading-8 text-slate-500">
                An intelligent recruitment platform that brings jobs,
                applications, resume screening, candidate management,
                and hiring insights together in one place.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  to="/register?role=recruiter"
                  className="flex items-center gap-3 rounded-xl bg-indigo-600 px-7 py-4 font-bold text-white shadow-xl shadow-indigo-200 transition hover:-translate-y-1 hover:bg-indigo-700"
                >
                  Start recruiting
                  <ArrowRight size={19} />
                </Link>

                <Link
                  to="/register?role=candidate"
                  className="rounded-xl border border-slate-200 bg-white px-7 py-4 font-bold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
                >
                  Explore as candidate
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap gap-6 text-sm text-slate-500">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-emerald-500" />
                  AI-assisted screening
                </span>

                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-emerald-500" />
                  Organized hiring
                </span>
              </div>
            </div>

            {/* Dashboard preview */}
            <div className="relative">
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl shadow-indigo-100 md:p-7">
                <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                      Recruitment workspace
                    </p>
                    <h3 className="mt-2 text-xl font-extrabold">
                      Hiring overview
                    </h3>
                  </div>

                  <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                    <ChartNoAxesCombined size={23} />
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-indigo-50 p-5">
                    <p className="text-sm text-slate-500">
                      Job openings
                    </p>
                    <p className="mt-3 text-3xl font-extrabold text-indigo-700">
                      12
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Sample dashboard data
                    </p>
                  </div>

                  <div className="rounded-2xl bg-violet-50 p-5">
                    <p className="text-sm text-slate-500">
                      Applications
                    </p>
                    <p className="mt-3 text-3xl font-extrabold text-violet-700">
                      248
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Sample dashboard data
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-slate-100 p-5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold">Candidate pipeline</h4>
                    <span className="text-xs text-slate-400">
                      Preview
                    </span>
                  </div>

                  {[
                    { label: "Applied", width: "90%", color: "bg-indigo-500" },
                    { label: "Screening", width: "70%", color: "bg-violet-500" },
                    { label: "Interview", width: "48%", color: "bg-blue-500" },
                    { label: "Selected", width: "30%", color: "bg-emerald-500" },
                  ].map((item) => (
                    <div key={item.label} className="mt-5">
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="font-medium text-slate-600">
                          {item.label}
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${item.color}`}
                          style={{ width: item.width }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <p className="mt-4 text-center text-xs text-slate-400">
                  Illustrative preview — not live recruitment data
                </p>
              </div>

              <div className="absolute -bottom-7 -left-5 hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-xl md:block">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                    <BrainCircuit size={23} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">AI-powered insights</p>
                    <p className="text-xs text-slate-400">
                      Recruiter decision support
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="bg-slate-50 py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                Platform features
              </p>

              <h2 className="mt-4 text-4xl font-extrabold tracking-tight">
                Everything you need to hire smarter
              </h2>

              <p className="mt-5 leading-7 text-slate-500">
                Manage the recruitment journey from job creation to
                candidate selection through one connected platform.
              </p>
            </div>

            <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-slate-100 bg-white p-7 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-100/50"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Icon size={24} />
                    </div>

                    <h3 className="mt-6 text-lg font-bold">
                      {feature.title}
                    </h3>

                    <p className="mt-3 text-sm leading-7 text-slate-500">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="text-center">
              <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                Simple workflow
              </p>

              <h2 className="mt-4 text-4xl font-extrabold">
                How the platform works
              </h2>
            </div>

            <div className="mt-16 grid gap-10 md:grid-cols-3">
              {[
                {
                  number: "01",
                  title: "Create a job",
                  description:
                    "Recruiters create job openings and publish application links.",
                },
                {
                  number: "02",
                  title: "Receive applications",
                  description:
                    "Candidates submit their details and resumes through the job portal.",
                },
                {
                  number: "03",
                  title: "Evaluate and hire",
                  description:
                    "Recruiters review AI-assisted insights, conduct interviews, and manage hiring decisions.",
                },
              ].map((step) => (
                <div key={step.number} className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-extrabold text-white shadow-lg shadow-indigo-200">
                    {step.number}
                  </div>

                  <h3 className="mt-6 text-xl font-bold">
                    {step.title}
                  </h3>

                  <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-slate-500">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Audience */}
        <section id="for-everyone" className="bg-slate-950 py-24 text-white">
          <div className="mx-auto max-w-7xl px-6 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-indigo-300">
              Built for everyone
            </p>

            <h2 className="mt-4 text-4xl font-extrabold">
              One platform. Different experiences.
            </h2>

            <div className="mt-14 grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-left">
                <BriefcaseBusiness size={30} className="text-indigo-400" />
                <h3 className="mt-5 text-xl font-bold">
                  For companies and recruiters
                </h3>
                <p className="mt-3 leading-7 text-slate-400">
                  Publish jobs, review applications, screen resumes,
                  manage interviews, and organize your hiring pipeline.
                </p>
                <Link
                  to="/register?role=recruiter"
                  className="mt-7 inline-flex items-center gap-2 font-semibold text-indigo-300 hover:text-white"
                >
                  Register as recruiter <ArrowRight size={17} />
                </Link>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-left">
                <Users size={30} className="text-indigo-400" />
                <h3 className="mt-5 text-xl font-bold">
                  For candidates
                </h3>
                <p className="mt-3 leading-7 text-slate-400">
                  Explore opportunities, submit applications, and
                  track your recruitment progress.
                </p>
                <Link
                  to="/register?role=candidate"
                  className="mt-7 inline-flex items-center gap-2 font-semibold text-indigo-300 hover:text-white"
                >
                  Register as candidate <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Call to action */}
        <section className="px-6 py-24">
          <div className="mx-auto max-w-5xl rounded-3xl bg-indigo-600 px-8 py-16 text-center text-white md:px-16">
            <h2 className="text-3xl font-extrabold md:text-4xl">
              Ready to make recruitment smarter?
            </h2>

            <p className="mx-auto mt-5 max-w-xl leading-7 text-indigo-100">
              Start organizing your recruitment journey with
              AI Recruitment Agent.
            </p>

            <Link
              to="/register"
              className="mt-8 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 font-bold text-indigo-700 transition hover:bg-indigo-50"
            >
              Get started today
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 md:flex-row">
          <div className="flex items-center gap-2">
            <BrainCircuit size={22} className="text-indigo-600" />
            <span className="font-bold">AI Recruitment Agent</span>
          </div>

          <p className="text-center text-xs text-slate-400">
            © {new Date().getFullYear()} AI Recruitment Agent. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing page */}
        <Route path="/" element={<LandingPage />} />

        {/* Authentication pages */}
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />

        {/* Candidate portal with shared sidebar layout */}
        <Route path="/candidate" element={<CandidateLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<CandidateDashboardPage />} />
          <Route path="jobs" element={<CandidateJobsPage />} />
          <Route path="applications" element={<CandidateApplicationsPage />} />
          <Route path="profile" element={<CandidateProfilePage />} />
          <Route path="settings" element={<CandidateSettingsPage />} />
        </Route>

        {/* Recruiter dashboard */}
        {/* Recruiter portal with shared sidebar layout */}
<Route path="/recruiter" element={<RecruiterLayout />}>
  <Route index element={<Navigate to="dashboard" replace />} />
  <Route path="dashboard" element={<RecruiterDashboardPage />} />
  <Route path="jobs" element={<RecruiterJobsPage />} />
  <Route path="applications" element={<RecruiterApplicationsPage />} />
  <Route path="company" element={<RecruiterCompanyPage />} />
  <Route path="settings" element={<RecruiterSettingsPage />} />
</Route>

        {/* Fallback route */}
        <Route path="*" element={<LandingPage />} />
      </Routes>
    </BrowserRouter>
  );
}


import { useEffect, useState, type FormEvent } from "react";
import {
  BrainCircuit,
  BriefcaseBusiness,
  FileText,
  LayoutDashboard,
  Search,
  UserRound,
  Bell,
  Settings,
  LogOut,
  ArrowRight,
  Pencil,
  Save,
  X,
} from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import {
  getMyProfile,
  updateMyProfile,
  type BackendProfile,
} from "../services/api";

export default function CandidateDashboard() {
  const [profile, setProfile] = useState<BackendProfile | null>(null);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getMyProfile();
        setProfile(data);
        setFullName(data.full_name || "");
        setPhone(data.phone || "");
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

  const handleLogout = async () => {
    await signOut(auth);
    window.location.href = "/login";
  };

  const handleProfileUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const updatedProfile = await updateMyProfile({
        full_name: fullName.trim() || null,
        phone: phone.trim() || null,
      });

      setProfile(updatedProfile);
      setFullName(updatedProfile.full_name || "");
      setPhone(updatedProfile.phone || "");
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
            <p className="text-xs text-slate-400">CANDIDATE PORTAL</p>
          </div>
        </div>

        <nav className="mt-12 space-y-3">
          <a href="/candidate/dashboard" className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 font-semibold text-indigo-600">
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a href="#jobs" className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50">
            <Search size={19} />
            Find Jobs
          </a>

          <a href="#applications" className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50">
            <FileText size={19} />
            My Applications
          </a>

          <a href="#profile" className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50">
            <UserRound size={19} />
            My Profile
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
              Candidate Dashboard
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your career journey in one place.
            </p>
          </div>

          <button className="rounded-xl border border-slate-200 p-3 text-slate-600">
            <Bell size={20} />
          </button>
        </header>

        <div className="p-6 md:p-10">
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

            <a
              href="#jobs"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-50"
            >
              Explore jobs
              <ArrowRight size={17} />
            </a>
          </section>

          <section className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Applied Jobs", value: "0", icon: FileText },
              { title: "Interviews", value: "0", icon: BriefcaseBusiness },
              { title: "Saved Jobs", value: "0", icon: Search },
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
            <h2 className="text-xl font-extrabold text-slate-900">
              Job Opportunities
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Explore opportunities that match your interests.
            </p>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <BriefcaseBusiness size={38} className="mx-auto text-slate-300" />
              <h3 className="mt-4 font-bold text-slate-800">
                No job listings available yet
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                New opportunities will appear here when recruiters publish jobs.
              </p>
            </div>
          </section>

          <section id="applications" className="mt-10">
            <h2 className="text-xl font-extrabold text-slate-900">
              Recent Applications
            </h2>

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

          <section id="profile" className="mt-10 scroll-mt-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  My Profile
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  View and manage your personal information.
                </p>
              </div>

              {!editing && profile && (
                <button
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

            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 md:p-8">
              {loading ? (
                <p className="text-sm text-slate-500">
                  Loading your profile...
                </p>
              ) : error && !profile ? (
                <p className="text-sm text-red-600">{error}</p>
              ) : profile ? (
                <form onSubmit={handleProfileUpdate} className="space-y-6">
                  <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
                    <div className="rounded-full bg-indigo-50 p-4 text-indigo-600">
                      <UserRound size={30} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">
                        {profile.full_name || "Candidate"}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {profile.role}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        disabled={!editing || saving}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 disabled:bg-slate-50"
                        placeholder="Enter your full name"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={profile.email}
                        disabled
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        disabled={!editing || saving}
                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 disabled:bg-slate-50"
                        placeholder="Enter your phone number"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Account Role
                      </label>
                      <input
                        type="text"
                        value={profile.role}
                        disabled
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-500"
                      />
                    </div>
                  </div>

                  {message && (
                    <p className="text-sm text-green-600">{message}</p>
                  )}

                  {error && (
                    <p className="text-sm text-red-600">{error}</p>
                  )}

                  {editing && (
                    <div className="flex flex-wrap gap-3">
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
                        onClick={() => {
                          setFullName(profile.full_name || "");
                          setPhone(profile.phone || "");
                          setEditing(false);
                          setError("");
                        }}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                      >
                        <X size={17} />
                        Cancel
                      </button>
                    </div>
                  )}
                </form>
              ) : null}
            </div>
          </section>

          <section id="settings" className="mt-10 scroll-mt-6">
            <h2 className="text-xl font-extrabold text-slate-900">
              Settings
            </h2>
            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6">
              <p className="text-sm text-slate-500">
                Account settings and preferences will be available here.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

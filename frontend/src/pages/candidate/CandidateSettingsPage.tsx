
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  signOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import {
  Settings,
  Bell,
  ShieldCheck,
  UserRound,
  LogOut,
  BriefcaseBusiness,
  FileText,
  Mail,
  ChevronRight,
  Loader2,
} from "lucide-react";

import { auth } from "../../firebase";

interface NotificationPreferences {
  jobAlerts: boolean;
  applicationUpdates: boolean;
  emailNotifications: boolean;
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  jobAlerts: true,
  applicationUpdates: true,
  emailNotifications: true,
};

export default function CandidateSettingsPage() {
  const navigate = useNavigate();

  const [preferences, setPreferences] =
    useState<NotificationPreferences>(DEFAULT_PREFERENCES);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);

      if (!user) {
        setPreferences(DEFAULT_PREFERENCES);
        return;
      }

      const storageKey = `candidate_notification_preferences_${user.uid}`;

      try {
        const savedPreferences = localStorage.getItem(storageKey);

        if (savedPreferences) {
          const parsed = JSON.parse(savedPreferences);

          setPreferences({
            jobAlerts:
              typeof parsed.jobAlerts === "boolean"
                ? parsed.jobAlerts
                : DEFAULT_PREFERENCES.jobAlerts,
            applicationUpdates:
              typeof parsed.applicationUpdates === "boolean"
                ? parsed.applicationUpdates
                : DEFAULT_PREFERENCES.applicationUpdates,
            emailNotifications:
              typeof parsed.emailNotifications === "boolean"
                ? parsed.emailNotifications
                : DEFAULT_PREFERENCES.emailNotifications,
          });
        } else {
          setPreferences(DEFAULT_PREFERENCES);
        }
      } catch (error) {
        console.error("Could not load notification preferences:", error);
        setPreferences(DEFAULT_PREFERENCES);
      }
    });

    return unsubscribe;
  }, []);

  const updatePreference = (
    key: keyof NotificationPreferences,
    checked: boolean
  ) => {
    if (!currentUser) return;

    const updated = {
      ...preferences,
      [key]: checked,
    };

    setPreferences(updated);

    try {
      const storageKey = `candidate_notification_preferences_${currentUser.uid}`;

      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch (error) {
      console.error("Could not save notification preferences:", error);
    }
  };

  const handleLogout = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to sign out?"
    );

    if (!confirmed) return;

    try {
      setLoggingOut(true);
      await signOut(auth);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      alert("Unable to sign out. Please try again.");
      setLoggingOut(false);
    }
  };

  const notificationItems = [
    {
      key: "jobAlerts" as const,
      title: "Job Alerts",
      description: "Receive updates about new job opportunities.",
      icon: BriefcaseBusiness,
    },
    {
      key: "applicationUpdates" as const,
      title: "Application Updates",
      description: "Get notified when your application status changes.",
      icon: FileText,
    },
    {
      key: "emailNotifications" as const,
      title: "Email Notifications",
      description: "Enable email notification preferences.",
      icon: Mail,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Settings
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Manage your account preferences, notifications and security.
        </p>
      </div>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <UserRound size={23} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="font-bold text-slate-900">
              Account Information
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View your signed-in account information.
            </p>

            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Email Address
              </p>
              <p className="mt-2 break-all text-sm font-medium text-slate-800">
                {currentUser?.email || "Email not available"}
              </p>

              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Account Status
              </p>
              <p className="mt-2 text-sm font-medium text-green-600">
                {currentUser ? "Signed in" : "Not signed in"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/candidate/profile")}
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Manage Profile
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <Bell size={23} />
          </div>

          <div className="flex-1">
            <h2 className="font-bold text-slate-900">
              Notifications
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose which notification preferences you want enabled.
            </p>
          </div>
        </div>

        <div className="mt-6 divide-y divide-slate-100">
          {notificationItems.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 py-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                    <Icon size={19} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {item.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences[item.key]}
                  aria-label={item.title}
                  disabled={!currentUser}
                  onClick={() =>
                    updatePreference(
                      item.key,
                      !preferences[item.key]
                    )
                  }
                  className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    preferences[item.key]
                      ? "bg-indigo-600"
                      : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${
                      preferences[item.key] ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        <p className="mt-2 text-xs text-slate-400">
          Your preferences are saved automatically in this browser for your account.
        </p>
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <ShieldCheck size={23} />
          </div>

          <div className="flex-1">
            <h2 className="font-bold text-slate-900">
              Privacy and Security
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Information about your account security.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Authentication
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Your account is authenticated using Firebase Authentication.
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Email Verification
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {currentUser?.emailVerified
                    ? "Your email address is verified."
                    : "Your email address is not verified yet."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <Settings size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              More Settings
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your account session.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut || !currentUser}
          className="mt-6 inline-flex items-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loggingOut ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <LogOut size={18} />
          )}
          {loggingOut ? "Signing out..." : "Sign Out"}
        </button>
      </section>
    </div>
  );
}

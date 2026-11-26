
import { useEffect, useState } from "react";
import {
  Settings,
  Bell,
  ShieldCheck,
  Mail,
  Lock,
  Save,
} from "lucide-react";
import { auth } from "../../firebase";

type NotificationPreferences = {
  newApplications: boolean;
  applicationUpdates: boolean;
  productUpdates: boolean;
};

const defaultNotifications: NotificationPreferences = {
  newApplications: true,
  applicationUpdates: true,
  productUpdates: false,
};

export default function RecruiterSettingsPage() {
  const [notifications, setNotifications] =
    useState<NotificationPreferences>(defaultNotifications);

  const [email, setEmail] = useState("");
  const [uid, setUid] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setEmail(user?.email ?? "");
      setUid(user?.uid ?? "");

      if (!user) {
        setNotifications(defaultNotifications);
        return;
      }

      const storageKey = `recruiter_notification_preferences_${user.uid}`;

      try {
        const stored = localStorage.getItem(storageKey);

        if (stored) {
          const parsed = JSON.parse(stored);

          setNotifications({
            newApplications:
              typeof parsed.newApplications === "boolean"
                ? parsed.newApplications
                : defaultNotifications.newApplications,
            applicationUpdates:
              typeof parsed.applicationUpdates === "boolean"
                ? parsed.applicationUpdates
                : defaultNotifications.applicationUpdates,
            productUpdates:
              typeof parsed.productUpdates === "boolean"
                ? parsed.productUpdates
                : defaultNotifications.productUpdates,
          });
        } else {
          setNotifications(defaultNotifications);
        }
      } catch {
        setNotifications(defaultNotifications);
      }

      setSaved(false);
    });

    return unsubscribe;
  }, []);

  const handleNotificationChange = (
    key: keyof NotificationPreferences,
    checked: boolean
  ) => {
    setNotifications((previous) => ({
      ...previous,
      [key]: checked,
    }));
    setSaved(false);
  };

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!uid) {
      alert("Please sign in again to save your settings.");
      return;
    }

    try {
      const storageKey = `recruiter_notification_preferences_${uid}`;

      localStorage.setItem(
        storageKey,
        JSON.stringify(notifications)
      );

      setSaved(true);
    } catch {
      alert("Unable to save settings in this browser.");
    }
  };

  const notificationOptions = [
    {
      key: "newApplications" as const,
      label: "New applications",
      description: "Receive updates when candidates apply.",
    },
    {
      key: "applicationUpdates" as const,
      label: "Application updates",
      description: "Receive updates about application activity.",
    },
    {
      key: "productUpdates" as const,
      label: "Product announcements",
      description: "Receive platform news and announcements.",
    },
  ];

  return (
    <div>
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Settings
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Manage your recruiter account and workspace preferences.
        </p>
      </div>

      <form onSubmit={handleSave} className="mt-8 max-w-4xl space-y-7">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
            <Settings className="text-indigo-600" size={23} />
            <div>
              <h2 className="font-bold text-slate-900">
                Account Preferences
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage your account information.
              </p>
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Contact Email
            </label>
            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="email"
                value={email}
                readOnly
                placeholder="No signed-in email found"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none"
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
            <Bell className="text-indigo-600" size={23} />
            <div>
              <h2 className="font-bold text-slate-900">
                Notifications
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Choose which notifications you want to receive.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-5">
            {notificationOptions.map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {item.label}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.description}
                  </p>
                </div>

                <input
                  type="checkbox"
                  checked={notifications[item.key]}
                  onChange={(event) =>
                    handleNotificationChange(
                      item.key,
                      event.target.checked
                    )
                  }
                  className="h-5 w-5 accent-indigo-600"
                />
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-indigo-600" size={23} />
            <div>
              <h2 className="font-bold text-slate-900">
                Security
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Protect your recruiter account.
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Password management
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Manage your password through your authentication provider.
              </p>
            </div>
            <Lock size={21} className="text-slate-400" />
          </div>
        </section>

        <div className="flex items-center justify-end gap-4">
          {saved && (
            <p className="text-sm font-medium text-green-600">
              Settings saved successfully.
            </p>
          )}

          <button
            type="submit"
            disabled={!uid}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={18} />
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}


import { useEffect, useState } from "react";
import {
  NavLink,
  Navigate,
  Outlet,
  useNavigate,
} from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  BrainCircuit,
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  Building2,
  Settings,
  LogOut,
  Bell,
} from "lucide-react";
import { auth } from "../firebase";

export default function RecruiterLayout() {
  const [authChecking, setAuthChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsAuthenticated(!!user);
      setAuthChecking(false);
    });

    return unsubscribe;
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const navigationItems = [
    {
      label: "Dashboard",
      path: "/recruiter/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Manage Jobs",
      path: "/recruiter/jobs",
      icon: BriefcaseBusiness,
    },
    {
      label: "Applications",
      path: "/recruiter/applications",
      icon: Users,
    },
    {
      label: "Company Profile",
      path: "/recruiter/company",
      icon: Building2,
    },
    {
      label: "Settings",
      path: "/recruiter/settings",
      icon: Settings,
    },
  ];

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-medium text-slate-500">
          Checking your session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed left-0 top-0 z-20 hidden h-screen w-64 border-r border-slate-200 bg-white p-6 md:block">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-3 text-white">
            <BrainCircuit size={24} />
          </div>

          <div>
            <h1 className="font-extrabold text-slate-900">
              AI Recruitment
            </h1>
            <p className="text-xs text-slate-400">
              RECRUITER PORTAL
            </p>
          </div>
        </div>

        <nav className="mt-12 space-y-3">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 transition ${
                    isActive
                      ? "bg-indigo-50 font-semibold text-indigo-600"
                      : "text-slate-600 hover:bg-slate-50"
                  }`
                }
              >
                <Icon size={19} />
                {item.label}
              </NavLink>
            );
          })}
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
              Recruiter Workspace
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your organization and hiring activities.
            </p>
          </div>

          <button
            type="button"
            className="rounded-xl border border-slate-200 p-3 text-slate-600"
            aria-label="Notifications"
          >
            <Bell size={20} />
          </button>
        </header>

        <div className="p-6 md:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

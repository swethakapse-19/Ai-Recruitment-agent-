
import { useState, type FormEvent } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  ArrowLeft,
  BrainCircuit,
  BriefcaseBusiness,
  CheckCircle2,
  Eye,
  EyeOff,
  UserRound,
} from "lucide-react";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";

import { auth, googleProvider } from "../firebase";

import {
  registerUser,
  getMyProfile,
  type UserRole,
} from "../services/api";

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isRegister = location.pathname === "/register";

  const initialRole = searchParams.get("role");

  const [role, setRole] = useState<UserRole>(
    initialRole === "candidate" ? "candidate" : "recruiter"
  );

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Navigate to the dashboard according to the backend user's role.
  const navigateToDashboard = (userRole: string) => {
    if (userRole === "candidate") {
      navigate("/candidate/dashboard", { replace: true });
    } else if (userRole === "recruiter") {
      navigate("/recruiter/dashboard", { replace: true });
    } else {
      setMessage("Your account does not have an available dashboard.");
    }
  };

  // Display meaningful Firebase and backend errors.
  const getErrorMessage = (error: unknown): string => {
    if (error instanceof Error) {
      const firebaseError = error as Error & { code?: string };

      const errorMessages: Record<string, string> = {
        "auth/email-already-in-use":
          "This email address is already registered.",
        "auth/invalid-email":
          "Please enter a valid email address.",
        "auth/weak-password":
          "Your password is too weak. Use at least 8 characters.",
        "auth/invalid-credential":
          "Incorrect email or password.",
        "auth/user-not-found":
          "No account was found with this email address.",
        "auth/wrong-password":
          "Incorrect password. Please try again.",
        "auth/too-many-requests":
          "Too many attempts. Please try again later.",
        "auth/popup-closed-by-user":
          "Google sign-in was cancelled.",
        "auth/popup-blocked":
          "Your browser blocked the Google sign-in popup.",
        "auth/network-request-failed":
          "Network error. Check your internet connection.",
        "auth/operation-not-allowed":
          "This sign-in method is not enabled in Firebase.",
      };

      if (firebaseError.code && errorMessages[firebaseError.code]) {
        return errorMessages[firebaseError.code];
      }

      return firebaseError.message;
    }

    return "An unexpected error occurred. Please try again.";
  };

  // Email and password registration/login.
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setMessage("");

    const formData = new FormData(event.currentTarget);

    const fullName = String(formData.get("fullName") || "").trim();
    const password = String(formData.get("password") || "");
    const userEmail = String(formData.get("email") || "").trim();
    const enteredCompanyName = String(
      formData.get("companyName") || ""
    ).trim();

    try {
      setIsLoading(true);

      if (isRegister) {
        if (role === "recruiter" && !enteredCompanyName) {
          setMessage("Please enter your company name.");
          return;
        }

        // Step 1: Create Firebase account.
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          userEmail,
          password
        );

        // Step 2: Update Firebase display name.
        await updateProfile(userCredential.user, {
          displayName: fullName,
        });

        // Step 3: Create PostgreSQL profile through FastAPI.
        const backendProfile = await registerUser(
          role,
          fullName,
          role === "recruiter" ? enteredCompanyName : undefined
        );

        // Step 4: Open the correct dashboard.
        navigateToDashboard(backendProfile.role);
      } else {
        // Step 1: Sign in through Firebase.
        await signInWithEmailAndPassword(
          auth,
          userEmail,
          password
        );

        // Step 2: Fetch existing PostgreSQL profile.
        const backendProfile = await getMyProfile();

        // Step 3: Open the correct dashboard.
        navigateToDashboard(backendProfile.role);
      }
    } catch (error) {
      console.error("Authentication error:", error);
      setMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  // Google authentication.
  const handleGoogleSignIn = async () => {
    setMessage("");

    if (isRegister && role === "recruiter" && !companyName.trim()) {
      setMessage(
        "Please enter your company name before continuing with Google."
      );
      return;
    }

    try {
      setIsLoading(true);

      googleProvider.setCustomParameters({
        prompt: "select_account",
      });

      // Step 1: Authenticate with Google through Firebase.
      const userCredential = await signInWithPopup(
        auth,
        googleProvider
      );

      if (isRegister) {
        // Step 2: Create PostgreSQL profile for registration.
        const backendProfile = await registerUser(
          role,
          userCredential.user.displayName || undefined,
          role === "recruiter" ? companyName.trim() : undefined
        );

        // Step 3: Open the correct dashboard.
        navigateToDashboard(backendProfile.role);
      } else {
        // Step 2: Fetch existing PostgreSQL profile for login.
        const backendProfile = await getMyProfile();

        // Step 3: Open the correct dashboard.
        navigateToDashboard(backendProfile.role);
      }
    } catch (error) {
      console.error("Google authentication error:", error);
      setMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  // Forgot password.
  const handleForgotPassword = async () => {
    setMessage("");

    if (!email.trim()) {
      setMessage(
        "Enter your email address first to reset your password."
      );
      return;
    }

    try {
      setIsLoading(true);

      await sendPasswordResetEmail(auth, email.trim());

      setMessage("Password reset email sent. Check your inbox.");
    } catch (error) {
      console.error("Password reset error:", error);
      setMessage(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  // Public account types.
  const roleOptions = [
    {
      id: "recruiter" as const,
      title: "Company / Recruiter",
      description: "Manage jobs and candidates",
      icon: BriefcaseBusiness,
    },
    {
      id: "candidate" as const,
      title: "Candidate",
      description: "Apply for jobs and track applications",
      icon: UserRound,
    },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left branding section */}
      <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:flex">
        <div className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-indigo-600/30 blur-3xl" />

        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600">
            <BrainCircuit size={26} />
          </div>

          <div>
            <p className="text-lg font-extrabold">
              AI Recruitment Agent
            </p>
            <p className="text-xs tracking-widest text-slate-400">
              RECRUITMENT INTELLIGENCE
            </p>
          </div>
        </Link>

        <div className="relative z-10 max-w-lg">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-400/10 px-4 py-2 text-xs font-semibold text-indigo-200">
            <CheckCircle2 size={15} />
            One platform. Smarter hiring.
          </div>

          <h1 className="text-5xl font-extrabold leading-tight">
            Make every
            <span className="block text-indigo-400">
              hiring decision
            </span>
            more informed.
          </h1>

          <p className="mt-6 max-w-md leading-8 text-slate-400">
            Bring job listings, applications, resume insights,
            interviews, and candidate management into one connected
            recruitment workspace.
          </p>

          <div className="mt-10 space-y-4">
            {[
              "AI-assisted resume screening",
              "Organized candidate pipeline",
              "Secure company workspaces",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 text-sm text-slate-300"
              >
                <CheckCircle2
                  size={18}
                  className="text-emerald-400"
                />
                {item}
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          AI Recruitment Agent · Intelligent Hiring Platform
        </p>
      </section>

      {/* Right authentication section */}
      <section className="flex w-full items-center justify-center px-5 py-12 lg:w-1/2">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
          >
            <ArrowLeft size={17} />
            Back to home
          </Link>

          {/* Mobile branding */}
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <BrainCircuit size={24} />
              </div>

              <span className="text-lg font-extrabold text-slate-900">
                AI Recruitment Agent
              </span>
            </div>
          </div>

          {/* Page heading */}
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
              {isRegister ? "Create your account" : "Welcome back"}
            </p>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950">
              {isRegister ? "Join the platform" : "Sign in to continue"}
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              {isRegister
                ? "Choose how you want to use AI Recruitment Agent."
                : "Access your recruitment workspace or candidate account."}
            </p>
          </div>

          {/* Account role selection */}
          <div className="mt-8">
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              I am using this platform as
            </label>

            <div className="grid grid-cols-2 gap-3">
              {roleOptions.map((option) => {
                const Icon = option.icon;
                const selected = role === option.id;

                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      setRole(option.id);
                      setMessage("");
                    }}
                    className={`rounded-xl border p-4 text-left transition ${
                      selected
                        ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-100"
                        : "border-slate-200 bg-white hover:border-indigo-300"
                    }`}
                  >
                    <Icon
                      size={22}
                      className={
                        selected ? "text-indigo-600" : "text-slate-400"
                      }
                    />

                    <p className="mt-3 text-sm font-bold text-slate-900">
                      {option.title}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Authentication form */}
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {isRegister && role === "recruiter" && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Company name
                </label>

                <input
                  name="companyName"
                  required
                  type="text"
                  value={companyName}
                  onChange={(event) => setCompanyName(event.target.value)}
                  placeholder="Enter your company name"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </div>
            )}

            {isRegister && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full name
                </label>

                <input
                  name="fullName"
                  required
                  type="text"
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email address
              </label>

              <input
                name="email"
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-700">
                  Password
                </label>

                {!isRegister && (
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={handleForgotPassword}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <div className="relative">
                <input
                  name="password"
                  required
                  type={showPassword ? "text" : "password"}
                  minLength={8}
                  placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {message && (
              <p
                role="status"
                aria-live="polite"
                className="rounded-lg border border-indigo-100 bg-indigo-50 p-3 text-sm leading-6 text-indigo-800"
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading
                ? "Please wait..."
                : isRegister
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          {/* Google sign-in */}
          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium text-slate-400">
              OR CONTINUE WITH
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={handleGoogleSignIn}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.67 5.95c4.48-4.14 7.1-10.24 7.1-17.6Z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.12.76-4.59l-7.98-6.19A23.94 23.94 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.67-5.95c-2.13 1.43-4.85 2.28-8.23 2.28-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48Z"
              />
            </svg>
            Continue with Google
          </button>

          <p className="mt-8 text-center text-sm text-slate-500">
            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}{" "}

            <Link
              to={
                isRegister
                  ? `/login?role=${role}`
                  : `/register?role=${role}`
              }
              className="font-bold text-indigo-600 hover:text-indigo-700"
            >
              {isRegister ? "Sign in" : "Create account"}
            </Link>
          </p>

          <p className="mt-8 text-center text-xs leading-5 text-slate-400">
            By continuing, you agree to use this platform responsibly.
            AI-generated insights support recruiter decisions and do
            not automatically reject candidates.
          </p>
        </div>
      </section>
    </div>
  );
}

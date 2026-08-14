import { useState, useContext } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import toast from "react-hot-toast";
import { AuthContext } from "../context/AuthContext.jsx";
import {
  register,
  emailLogin,
  googleLogin,
} from "../services/authService.js";
import "../styles/login.css";

const FEATURES = [
  {
    icon: "🔄",
    title: "Code Translation",
    desc: "Convert code between C, C++, C#, Java, and Python",
  },
  {
    icon: "⏱️",
    title: "Complexity Analysis",
    desc: "Time & space complexity with Big-O notation",
  },
  {
    icon: "🚀",
    title: "Code Optimization",
    desc: "AI-powered performance improvement suggestions",
  },
  {
    icon: "💡",
    title: "Code Explanation",
    desc: "Beginner-friendly plain-English explanations",
  },
];

function LoginPage() {
  const { user, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const googleEnabled = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (!email || !password) return toast.error("Please fill in all fields.");
    if (isSignUp && !name) return toast.error("Please enter your name.");
    if (password.length < 6)
      return toast.error("Password must be at least 6 characters.");
    setLoading(true);
    try {
      if (isSignUp) {
        const result = await register(name, email, password);
        login(result.token, result.user);
        toast.success(`Welcome, ${result.user.name}!`);
      } else {
        const result = await emailLogin(email, password);
        login(result.token, result.user);
        toast.success(`Welcome back, ${result.user.name}!`);
      }
      navigate("/");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Something went wrong. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const result = await googleLogin(credentialResponse.credential);
      login(result.token, result.user);
      toast.success(`Welcome, ${result.user.name}!`);
      navigate("/");
    } catch {
      toast.error("Login failed. Please try again.");
    }
  };

  return (
    <div className="login-page">
      <div className="login-hero">
        <div className="login-hero-inner">
          <div className="login-logo">
            <span className="login-logo-brackets">{"{ }"}</span>
          </div>
          <h1 className="login-title">
            Smart Code <span>Translator</span>
          </h1>
          <p className="login-subtitle">
            Write code once. Run it anywhere.
            <br />
            Translate, analyze, optimize &amp; understand code with AI.
          </p>
          <div className="login-features">
            {FEATURES.map((f) => (
              <div className="login-feature" key={f.title}>
                <span className="login-feature-icon">{f.icon}</span>
                <div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="login-form-side">
        <div className="login-card">
          <h2>{isSignUp ? "Create your account" : "Welcome back"}</h2>
          <p className="login-card-sub">
            {isSignUp
              ? "Start translating code in seconds"
              : "Log in to continue coding smarter"}
          </p>

          {googleEnabled ? (
            <>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => toast.error("Google login failed.")}
                theme="outline"
                shape="rectangular"
                size="large"
                text="continue_with"
                width="300"
              />
              <div className="login-divider">
                <span>or continue with email</span>
              </div>
            </>
          ) : (
            <div className="login-divider">
              <span>sign in with email</span>
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit}>
            {isSignUp && (
              <div className="login-field">
                <label htmlFor="name">Full name</label>
                <input
                  id="name"
                  type="text"
                  placeholder="Jane Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            )}
            <div className="login-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="login-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="login-btn" disabled={loading}>
              {loading
                ? "Please wait..."
                : isSignUp
                  ? "Create Account"
                  : "Log In"}
            </button>
          </form>

          <p className="login-switch">
            {isSignUp ? "Already have an account?" : "New to Smart Translator?"}
            <button onClick={() => setIsSignUp((v) => !v)}>
              {isSignUp ? "Log In" : "Create an account"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;

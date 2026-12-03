import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/admin/login", {
        email,
        password,
      });

      const admin = response.data;

      if (!admin.token) {
        throw new Error("Authentication token was not received.");
      }

      localStorage.setItem("adminToken", admin.token);
      localStorage.setItem("adminId", admin.id);
      localStorage.setItem("adminName", admin.name);
      localStorage.setItem("adminEmail", admin.email);
      localStorage.setItem(
        "adminExpiresAt",
        Date.now() + admin.expiresIn * 1000,
      );

      navigate("/admin/dashboard", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to login. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <section className="admin-login-brand">
        <div className="admin-login-brand-content">
          <span className="admin-brand-name">THREADS</span>
          <span className="admin-brand-divider"></span>
          <p>THE BUSINESS BEHIND THE BRAND</p>
        </div>
        <span className="admin-brand-copyright">THREADS © 2026</span>
      </section>

      <section className="admin-login-section">
        <div className="admin-login-container">
          <span className="admin-login-eyebrow">ADMINISTRATION</span>

          <h1>Welcome back.</h1>

          <p className="admin-login-description">
            Sign in to manage your store and operations.
          </p>

          <form onSubmit={handleLogin}>
            <div className="admin-form-group">
              <label htmlFor="admin-email">EMAIL ADDRESS</label>
              <input
                id="admin-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="admin-password">PASSWORD</label>

              <div className="admin-password-wrapper">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            {error && <p className="admin-login-error">{error}</p>}

            <button
              type="submit"
              className="admin-login-button"
              disabled={loading}
            >
              {loading ? "SIGNING IN..." : "SIGN IN"}
            </button>
          </form>

          <p className="admin-login-footer">Authorized personnel only.</p>
        </div>
      </section>
    </main>
  );
}

export default AdminLogin;

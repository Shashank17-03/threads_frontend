import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Account.css";

import {
  loginCustomer,
  registerAndLoginCustomer,
} from "../../services/customerAuthService";

function Account() {
  const navigate = useNavigate();
  const location = useLocation();

  const requestedDestination = location.state?.from;

  const redirectTo =
    typeof requestedDestination === "string" &&
    requestedDestination.startsWith("/") &&
    !requestedDestination.startsWith("//")
      ? requestedDestination
      : "/";

  const [isLogin, setIsLogin] = useState(true);
  const [registrationStep, setRegistrationStep] = useState(1);

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    const fieldName =
      name === "loginEmail"
        ? "email"
        : name === "loginPassword"
          ? "password"
          : name;

    setFormData((previous) => ({
      ...previous,
      [fieldName]: value,
    }));

    setError("");
    setWarning("");
  };

  const handleTabChange = (loginMode) => {
    setIsLogin(loginMode);
    setRegistrationStep(1);
    setError("");
    setWarning("");
    setShowLoginPassword(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const getErrorMessage = (error, fallbackMessage) => {
    const responseData = error.response?.data;

    if (typeof responseData === "string" && responseData.trim()) {
      return responseData;
    }

    return (
      responseData?.message ||
      responseData?.detail ||
      responseData?.error ||
      fallbackMessage
    );
  };

  // Handles navigation after authentication and guest-cart migration.
  const handleAuthenticationSuccess = (customer) => {
    const failedCount = customer.cartMigration?.failedCount || 0;

    if (failedCount > 0) {
      setWarning(
        `You are signed in, but ${failedCount} ${
          failedCount === 1 ? "item could" : "items could"
        } not be transferred to your account. Successfully transferred items are in your account bag. The remaining items are still saved in this browser. Please do not clear your browser data.`,
      );

      return;
    }

    navigate(redirectTo, { replace: true });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setWarning("");

    if (isSubmitting) {
      return;
    }

    if (isLogin) {
      if (!formData.email.trim() || !formData.password.trim()) {
        setError("Please fill in all required fields.");
        return;
      }

      try {
        setIsSubmitting(true);

        const customer = await loginCustomer({
          email: formData.email.trim(),
          password: formData.password,
        });

        handleAuthenticationSuccess(customer);
      } catch (error) {
        console.error("Customer login failed:", error);

        setError(
          getErrorMessage(
            error,
            "Unable to sign in. Please check your email and password.",
          ),
        );
      } finally {
        setIsSubmitting(false);
      }

      return;
    }

    if (registrationStep === 1) {
      if (!formData.name.trim()) {
        setError("Please enter your full name.");
        return;
      }

      if (!formData.email.trim()) {
        setError("Please enter your email address.");
        return;
      }

      setRegistrationStep(2);
      return;
    }

    if (!formData.password.trim() || !formData.confirmPassword.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setIsSubmitting(true);

      const customer = await registerAndLoginCustomer({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      handleAuthenticationSuccess(customer);
    } catch (error) {
      console.error("Customer registration failed:", error);

      setError(
        getErrorMessage(
          error,
          "Unable to create your account. Please try again.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="account-page">
      <section className="account-visual">
        <div className="account-visual-content">
          <span className="account-visual-eyebrow">THE THREADS EXPERIENCE</span>

          <h1>
            Style that
            <br />
            speaks <em>quietly.</em>
          </h1>

          <p>
            Discover timeless essentials, thoughtfully designed for the modern
            wardrobe.
          </p>

          <Link to="/products" className="account-explore-link">
            EXPLORE COLLECTION <span>↗</span>
          </Link>
        </div>

        <span className="account-visual-caption">
          REFINED STYLE. EVERYDAY COMFORT.
        </span>
      </section>

      <section className="account-form-section">
        <div className="account-form-container">
          <span className="account-eyebrow">
            {isLogin
              ? "WELCOME BACK"
              : registrationStep === 1
                ? "BECOME A MEMBER"
                : "SECURE YOUR ACCOUNT"}
          </span>

          <h2>
            {isLogin
              ? "Sign in."
              : registrationStep === 1
                ? "Create account."
                : "Almost there."}
          </h2>

          <p className="account-description">
            {isLogin
              ? "Enter your details to access your THREADS account."
              : registrationStep === 1
                ? "Join THREADS and discover a more refined everyday wardrobe."
                : "Create a password to keep your THREADS account secure."}
          </p>

          <div className="account-tabs">
            <button
              type="button"
              className={isLogin ? "active" : ""}
              onClick={() => handleTabChange(true)}
              disabled={isSubmitting}
            >
              SIGN IN
            </button>

            <button
              type="button"
              className={!isLogin ? "active" : ""}
              onClick={() => handleTabChange(false)}
              disabled={isSubmitting}
            >
              CREATE ACCOUNT
            </button>
          </div>

          {!isLogin && (
            <div className="account-registration-progress">
              <div className="account-progress-labels">
                <span
                  className={registrationStep === 1 ? "active" : "completed"}
                >
                  01 YOUR DETAILS
                </span>

                <span className={registrationStep === 2 ? "active" : ""}>
                  02 PASSWORD
                </span>
              </div>

              <div className="account-progress-track">
                <div
                  className={`account-progress-fill ${
                    registrationStep === 2 ? "step-two" : ""
                  }`}
                />
              </div>
            </div>
          )}

          <form
            className="account-form"
            onSubmit={handleSubmit}
            autoComplete="off"
          >
            {!isLogin && registrationStep === 1 && (
              <>
                <div className="account-field">
                  <label htmlFor="name">FULL NAME</label>

                  <input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="account-field">
                  <label htmlFor="email">EMAIL ADDRESS</label>

                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>
              </>
            )}

            {isLogin && (
              <>
                <div className="account-field">
                  <label htmlFor="login-email">EMAIL ADDRESS</label>

                  <input
                    id="login-email"
                    type="email"
                    name="loginEmail"
                    placeholder="Enter your email address"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="off"
                    required
                  />
                </div>

                <div className="account-field">
                  <label htmlFor="login-password">PASSWORD</label>

                  <div className="account-password-wrapper">
                    <input
                      id="login-password"
                      type={showLoginPassword ? "text" : "password"}
                      name="loginPassword"
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="account-password-toggle"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      aria-label={
                        showLoginPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showLoginPassword ? "HIDE" : "SHOW"}
                    </button>
                  </div>
                </div>
              </>
            )}

            {!isLogin && registrationStep === 2 && (
              <>
                <div className="account-field">
                  <label htmlFor="password">PASSWORD</label>

                  <div className="account-password-wrapper">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />

                    <button
                      type="button"
                      className="account-password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? "HIDE" : "SHOW"}
                    </button>
                  </div>
                </div>

                <div className="account-field">
                  <label htmlFor="confirmPassword">CONFIRM PASSWORD</label>

                  <div className="account-password-wrapper">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Re-enter your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />

                    <button
                      type="button"
                      className="account-password-toggle"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPassword ? "HIDE" : "SHOW"}
                    </button>
                  </div>
                </div>
              </>
            )}

            {error && <p className="account-error">{error}</p>}

            {warning && (
              <p className="account-error">
                {warning} <Link to="/cart">View your account bag</Link>
              </p>
            )}

            <div className="account-form-actions">
              {!isLogin && registrationStep === 2 && (
                <button
                  type="button"
                  className="account-back-button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setRegistrationStep(1);
                    setError("");
                    setWarning("");
                    setShowPassword(false);
                    setShowConfirmPassword(false);
                  }}
                >
                  ← BACK
                </button>
              )}

              <button
                type="submit"
                className="account-submit-button"
                disabled={isSubmitting}
              >
                <span>
                  {isSubmitting
                    ? isLogin
                      ? "SIGNING IN..."
                      : "CREATING ACCOUNT..."
                    : isLogin
                      ? "SIGN IN TO YOUR ACCOUNT"
                      : registrationStep === 1
                        ? "CONTINUE"
                        : "CREATE YOUR ACCOUNT"}
                </span>

                <span>{isSubmitting ? "..." : "→"}</span>
              </button>
            </div>
          </form>

          <p className="account-switch-text">
            {isLogin ? "New to THREADS?" : "Already a member?"}{" "}
            <button
              type="button"
              onClick={() => handleTabChange(!isLogin)}
              disabled={isSubmitting}
            >
              {isLogin ? "Create an account" : "Sign in"}
            </button>
          </p>

          <p className="account-terms">
            By continuing, you agree to the THREADS terms and privacy policy.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Account;

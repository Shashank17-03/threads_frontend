import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  getMyProfile,
  updateMyProfile,
} from "../../services/customerProfileService";
import { logoutCustomer } from "../../services/customerAuthService";
import "./Profile.css";

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      const token = localStorage.getItem("customerToken");

      if (!token) {
        navigate("/account", {
          replace: true,
          state: { from: "/profile" },
        });
        return;
      }

      try {
        const customer = await getMyProfile();

        if (!isMounted) return;

        setProfile(customer);
        setFormData({
          name: customer.name || "",
          email: customer.email || "",
        });
      } catch (requestError) {
        if (!isMounted) return;

        if (requestError.response?.status === 401) {
          logoutCustomer();
          navigate("/account", {
            replace: true,
            state: { from: "/profile" },
          });
          return;
        }

        setError(
          requestError.response?.data?.message ||
            "Unable to load your profile. Please try again.",
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSave = async (event) => {
    event.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim();

    if (!name || !email) {
      setError("Please enter both your name and email address.");
      return;
    }

    if (name.length > 100 || email.length > 150) {
      setError("Your name or email address exceeds the allowed length.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      const updatedCustomer = await updateMyProfile({ name, email });

      setProfile(updatedCustomer);
      setFormData({
        name: updatedCustomer.name || "",
        email: updatedCustomer.email || "",
      });
      setIsEditing(false);
      setSuccess("Your profile has been updated successfully.");
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        logoutCustomer();
        navigate("/account", {
          replace: true,
          state: { from: "/profile" },
        });
        return;
      }

      setError(
        requestError.response?.data?.message ||
          "Unable to update your profile. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      name: profile.name || "",
      email: profile.email || "",
    });
    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  const handleLogout = () => {
    logoutCustomer();
    navigate("/", { replace: true });
  };

  if (isLoading) {
    return (
      <main className="profile-page">
        <div className="profile-loading">Loading your account...</div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="profile-page">
        <div className="profile-message">
          <h1>Unable to load your account</h1>
          <p>{error || "Please sign in again to continue."}</p>
          <Link to="/account" className="profile-primary-link">
            Go to Sign In
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="profile-page">
      <div className="profile-container">
        <header className="profile-heading">
          <p className="profile-eyebrow">YOUR THREADS ACCOUNT</p>
          <h1>My Account</h1>
          <p>Manage your personal details and shopping preferences.</p>
        </header>

        <div className="profile-layout">
          <aside className="profile-sidebar">
            <div className="profile-user">
              <div className="profile-avatar">
                {profile.name?.charAt(0).toUpperCase()}
              </div>
              <h2>{profile.name}</h2>
              <p>{profile.email}</p>
            </div>

            <nav className="profile-navigation">
              <a href="#personal-details" className="profile-nav-active">
                Personal Details
              </a>

              <Link to="/my-orders">My Orders</Link>

              <Link to="/find-your-fit">Find Your Fit</Link>
            </nav>

            <button
              type="button"
              className="profile-logout"
              onClick={handleLogout}
            >
              Sign Out
            </button>
          </aside>

          <section className="profile-content" id="personal-details">
            <div className="profile-section-heading">
              <div>
                <p className="profile-eyebrow">ACCOUNT INFORMATION</p>
                <h2>Personal Details</h2>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  className="profile-edit-button"
                  onClick={() => {
                    setSuccess("");
                    setError("");
                    setIsEditing(true);
                  }}
                >
                  Edit Details
                </button>
              )}
            </div>

            {error && <p className="profile-alert profile-error">{error}</p>}
            {success && (
              <p className="profile-alert profile-success">{success}</p>
            )}

            <form className="profile-form" onSubmit={handleSave}>
              <div className="profile-field">
                <label htmlFor="profile-name">Full Name</label>
                <input
                  id="profile-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={!isEditing || isSaving}
                  maxLength={100}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-email">Email Address</label>
                <input
                  id="profile-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!isEditing || isSaving}
                  maxLength={150}
                  required
                />
              </div>

              {isEditing && (
                <div className="profile-form-actions">
                  <button
                    type="button"
                    className="profile-cancel-button"
                    onClick={handleCancelEdit}
                    disabled={isSaving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="profile-save-button"
                    disabled={isSaving}
                  >
                    {isSaving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              )}
            </form>

            <div className="profile-fit-card">
              <div>
                <p className="profile-eyebrow">A BETTER FIT</p>
                <h3>Find Your Perfect Fit</h3>
                <p>
                  Save your measurements and discover clothing sizes suited to
                  you.
                </p>
              </div>
              <Link to="/find-your-fit">Explore Find Your Fit</Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default Profile;

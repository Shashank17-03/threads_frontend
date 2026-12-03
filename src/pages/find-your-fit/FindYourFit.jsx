import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  calculateFit,
  getMyFitProfile,
  deleteMyFitProfile,
} from "../../services/fitService";
import "./FindYourFit.css";

const initialForm = {
  height: "",
  weight: "",
  chest: "",
  waist: "",
  shoulder: "",
  inseam: "",
  fitPreference: "REGULAR",
};

const measurementFields = [
  {
    name: "height",
    label: "Height",
    unit: "cm",
    min: 50,
    max: 250,
    placeholder: "e.g. 178",
    description: "Your full height",
  },
  {
    name: "weight",
    label: "Weight",
    unit: "kg",
    min: 10,
    max: 300,
    placeholder: "e.g. 75",
    description: "Your current weight",
  },
  {
    name: "chest",
    label: "Chest",
    unit: "cm",
    min: 40,
    max: 200,
    placeholder: "e.g. 96",
    description: "Measure around the fullest part",
  },
  {
    name: "waist",
    label: "Waist",
    unit: "cm",
    min: 40,
    max: 200,
    placeholder: "e.g. 82",
    description: "Measure around your natural waist",
  },
  {
    name: "shoulder",
    label: "Shoulder",
    unit: "cm",
    min: 25,
    max: 80,
    placeholder: "e.g. 45",
    description: "Measure from shoulder to shoulder",
  },
  {
    name: "inseam",
    label: "Inseam",
    unit: "cm",
    min: 30,
    max: 120,
    placeholder: "e.g. 80",
    description: "Measure from crotch to ankle",
  },
];

const fitOptions = [
  {
    value: "SLIM",
    label: "Slim",
    description: "A closer, tailored silhouette",
  },
  {
    value: "REGULAR",
    label: "Regular",
    description: "A balanced everyday fit",
  },
  {
    value: "RELAXED",
    label: "Relaxed",
    description: "More room and ease of movement",
  },
];

function FindYourFit() {
  const [formData, setFormData] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [isLoggedIn] = useState(Boolean(localStorage.getItem("customerToken")));
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadProfile = async () => {
      if (!localStorage.getItem("customerToken")) {
        if (isActive) setLoadingProfile(false);
        return;
      }

      try {
        const profile = await getMyFitProfile();

        if (!isActive) return;

        if (profile) {
          setFormData({
            height: profile.height ?? "",
            weight: profile.weight ?? "",
            chest: profile.chest ?? "",
            waist: profile.waist ?? "",
            shoulder: profile.shoulder ?? "",
            inseam: profile.inseam ?? "",
            fitPreference: profile.fitPreference ?? "REGULAR",
          });

          setHasProfile(true);
        }
      } catch (err) {
        if (!isActive) return;

        if (err.response?.status !== 404) {
          setError(
            "We couldn't load your saved measurements. You can still enter them below.",
          );
        }
      } finally {
        if (isActive) setLoadingProfile(false);
      }
    };

    loadProfile();

    return () => {
      isActive = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setResult(null);

    const payload = {
      ...formData,
      height: Number(formData.height),
      weight: Number(formData.weight),
      chest: Number(formData.chest),
      waist: Number(formData.waist),
      shoulder: Number(formData.shoulder),
      inseam: Number(formData.inseam),
    };

    for (const field of measurementFields) {
      const value = payload[field.name];

      if (!Number.isFinite(value) || value < field.min || value > field.max) {
        setError(
          `${field.label} must be between ${field.min} and ${field.max} ${field.unit}.`,
        );
        return;
      }
    }

    setSubmitting(true);

    try {
      const response = await calculateFit(payload);

      setResult(response);
      setHasProfile(true);
      setSuccess("Your measurements have been saved successfully.");
    } catch (err) {
      console.error("Fit calculation failed:", err);

      if (err.response?.status === 401 || err.response?.status === 403) {
        setError("Your session has expired. Please sign in again.");
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to calculate your fit. Please check your measurements and try again.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your saved measurements?",
    );

    if (!confirmed) return;

    setDeleting(true);
    setError("");
    setSuccess("");
    setResult(null);

    try {
      await deleteMyFitProfile();

      setFormData(initialForm);
      setHasProfile(false);
      setSuccess("Your saved measurements have been deleted.");
    } catch (err) {
      console.error("Profile deletion failed:", err);

      setError(
        err.response?.data?.message ||
          "Unable to delete your measurements. Please try again.",
      );
    } finally {
      setDeleting(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <main className="fit-page">
        <section className="fit-login-prompt">
          <span className="fit-eyebrow">YOUR PERSONAL FIT GUIDE</span>
          <h1>Find Your Perfect Fit.</h1>
          <p>
            Sign in to discover your recommended clothing sizes and save your
            measurements for future shopping.
          </p>
          <Link to="/account" className="fit-primary-button">
            SIGN IN TO CONTINUE
          </Link>
        </section>
      </main>
    );
  }

  if (loadingProfile) {
    return (
      <main className="fit-page">
        <div className="fit-loading">
          <span className="fit-spinner" />
          <p>Preparing your personal fit guide...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="fit-page">
      <section className="fit-header">
        <span className="fit-eyebrow">THE THREADS FIT GUIDE</span>
        <h1>Find Your Perfect Fit.</h1>
        <p>
          A better fit begins with knowing your measurements. Share a few
          details and let us help you find the right size.
        </p>
      </section>

      <div className="fit-content">
        <section className="fit-form-section">
          <div className="fit-section-heading">
            <span className="fit-step">01</span>
            <div>
              <h2>Your Measurements</h2>
              <p>Enter your measurements in the units shown below.</p>
            </div>
          </div>

          {error && (
            <div className="fit-message fit-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="fit-message fit-success" role="status">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="fit-measurements-grid">
              {measurementFields.map((field) => (
                <div className="fit-field" key={field.name}>
                  <label htmlFor={field.name}>
                    {field.label}
                    <span>{field.unit}</span>
                  </label>

                  <input
                    id={field.name}
                    type="number"
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleChange}
                    min={field.min}
                    max={field.max}
                    step="0.1"
                    placeholder={field.placeholder}
                    required
                  />

                  <small>{field.description}</small>
                </div>
              ))}
            </div>

            <div className="fit-preference-section">
              <div className="fit-section-heading fit-preference-heading">
                <span className="fit-step">02</span>
                <div>
                  <h2>Your Preferred Fit</h2>
                  <p>Choose how you like your clothes to feel.</p>
                </div>
              </div>

              <div className="fit-options">
                {fitOptions.map((option) => (
                  <label
                    className={`fit-option ${
                      formData.fitPreference === option.value ? "selected" : ""
                    }`}
                    key={option.value}
                  >
                    <input
                      type="radio"
                      name="fitPreference"
                      value={option.value}
                      checked={formData.fitPreference === option.value}
                      onChange={handleChange}
                    />

                    <span className="fit-option-name">{option.label}</span>

                    <span className="fit-option-description">
                      {option.description}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="fit-primary-button fit-submit-button"
              disabled={submitting || deleting}
            >
              {submitting
                ? "CALCULATING YOUR FIT..."
                : hasProfile
                  ? "UPDATE MY FIT"
                  : "FIND MY SIZE"}
            </button>
          </form>

          {hasProfile && (
            <button
              type="button"
              className="fit-delete-button"
              onClick={handleDelete}
              disabled={deleting || submitting}
            >
              {deleting ? "DELETING..." : "DELETE SAVED MEASUREMENTS"}
            </button>
          )}
        </section>

        <aside className="fit-result-section">
          <span className="fit-step">03</span>
          <span className="fit-result-eyebrow">MADE TO FIT YOU</span>
          <h2>Your Size Recommendations</h2>

          {result ? (
            <div className="fit-result-content">
              <div className="fit-size-card">
                <span>RECOMMENDED SHIRT SIZE</span>
                <strong>{result.shirtSize || "—"}</strong>
              </div>

              <div className="fit-size-card">
                <span>RECOMMENDED TROUSER SIZE</span>
                <strong>{result.trouserSize || "—"}</strong>
              </div>

              <p className="fit-result-preference">
                Preferred fit: <strong>{result.fitPreference}</strong>
              </p>

              {result.message && (
                <p className="fit-result-message">{result.message}</p>
              )}
            </div>
          ) : (
            <div className="fit-result-placeholder">
              <span className="fit-result-symbol">✳</span>
              <p>
                Your personalized size recommendations will appear here after
                you submit your measurements.
              </p>
            </div>
          )}

          <div className="fit-note">
            <span>PLEASE NOTE</span>
            <p>
              Our recommendations are estimates based on your measurements and
              preferred fit. For the best experience, always refer to the
              individual product size details.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default FindYourFit;

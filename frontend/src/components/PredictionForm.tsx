import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { fetchLocations, getPrediction, ApiError } from "../api/predictionClient";
import type { PredictionRequest } from "../types/prediction";

const FURNISHING_OPTIONS = ["Furnished", "Semi-Furnished", "Unfurnished"] as const;
const TRANSACTION_OPTIONS = ["New Property", "Resale"] as const;
const OWNERSHIP_OPTIONS = ["Freehold", "Leasehold", "Co-operative Society", "Power Of Attorney"];
const FACING_OPTIONS = [
  "East",
  "West",
  "North",
  "South",
  "North-East",
  "North-West",
  "South-East",
  "South-West",
];

// Fallback list in case locations.json didn't load for some reason -
// user can still type a custom location, the backend just buckets
// anything it doesn't recognise into "other".
const FALLBACK_LOCATIONS = ["Whitefield, Bangalore", "Andheri West, Mumbai", "Dwarka, Delhi"];

type FormState = {
  location: string;
  carpet_area_sqft: string;
  floor_num: string;
  bathroom: string;
  balcony: string;
  furnishing: string;
  transaction: string;
  ownership: string;
  facing: string;
};

const initialState: FormState = {
  location: "",
  carpet_area_sqft: "",
  floor_num: "",
  bathroom: "",
  balcony: "",
  furnishing: FURNISHING_OPTIONS[0],
  transaction: TRANSACTION_OPTIONS[0],
  ownership: OWNERSHIP_OPTIONS[0],
  facing: FACING_OPTIONS[0],
};

export default function PredictionForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(initialState);
  const [locations, setLocations] = useState<string[]>(FALLBACK_LOCATIONS);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLocations().then((locs) => {
      if (locs.length > 0) setLocations(locs);
    });
  }, []);

  function handleChange(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function validate(): boolean {
    const next: Partial<Record<keyof FormState, string>> = {};

    if (!form.location.trim()) next.location = "Please select or enter a location.";

    const area = Number(form.carpet_area_sqft);
    if (!form.carpet_area_sqft || Number.isNaN(area) || area <= 0) {
      next.carpet_area_sqft = "Carpet area must be a number greater than 0.";
    }

    const floor = Number(form.floor_num);
    if (form.floor_num === "" || Number.isNaN(floor)) {
      next.floor_num = "Enter a floor number (0 for Ground).";
    }

    const bathroom = Number(form.bathroom);
    if (form.bathroom === "" || Number.isNaN(bathroom) || bathroom < 0) {
      next.bathroom = "Enter the number of bathrooms.";
    }

    const balcony = Number(form.balcony);
    if (form.balcony === "" || Number.isNaN(balcony) || balcony < 0) {
      next.balcony = "Enter the number of balconies (0 if none).";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) return;

    const payload: PredictionRequest = {
      location: form.location.trim(),
      carpet_area_sqft: Number(form.carpet_area_sqft),
      floor_num: Number(form.floor_num),
      bathroom: Number(form.bathroom),
      balcony: Number(form.balcony),
      furnishing: form.furnishing as PredictionRequest["furnishing"],
      transaction: form.transaction as PredictionRequest["transaction"],
      ownership: form.ownership,
      facing: form.facing,
    };

    setLoading(true);
    try {
      const result = await getPrediction(payload);
      navigate("/result", { state: { predictedPrice: result.predicted_price } });
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Unexpected error. Please try again.";
      setSubmitError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="prediction-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="location">Location</label>
        <input
          id="location"
          list="location-options"
          value={form.location}
          onChange={(e) => handleChange("location", e.target.value)}
          placeholder="e.g. Whitefield, Bangalore"
        />
        <datalist id="location-options">
          {locations.map((loc) => (
            <option key={loc} value={loc} />
          ))}
        </datalist>
        {errors.location && <p className="error">{errors.location}</p>}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="carpet_area_sqft">Carpet area (sqft)</label>
          <input
            id="carpet_area_sqft"
            type="number"
            min="1"
            value={form.carpet_area_sqft}
            onChange={(e) => handleChange("carpet_area_sqft", e.target.value)}
            placeholder="1150"
          />
          {errors.carpet_area_sqft && <p className="error">{errors.carpet_area_sqft}</p>}
        </div>

        <div className="field">
          <label htmlFor="floor_num">Floor (0 = Ground)</label>
          <input
            id="floor_num"
            type="number"
            value={form.floor_num}
            onChange={(e) => handleChange("floor_num", e.target.value)}
            placeholder="4"
          />
          {errors.floor_num && <p className="error">{errors.floor_num}</p>}
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="bathroom">Bathrooms</label>
          <input
            id="bathroom"
            type="number"
            min="0"
            value={form.bathroom}
            onChange={(e) => handleChange("bathroom", e.target.value)}
            placeholder="2"
          />
          {errors.bathroom && <p className="error">{errors.bathroom}</p>}
        </div>

        <div className="field">
          <label htmlFor="balcony">Balconies</label>
          <input
            id="balcony"
            type="number"
            min="0"
            value={form.balcony}
            onChange={(e) => handleChange("balcony", e.target.value)}
            placeholder="1"
          />
          {errors.balcony && <p className="error">{errors.balcony}</p>}
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="furnishing">Furnishing</label>
          <select
            id="furnishing"
            value={form.furnishing}
            onChange={(e) => handleChange("furnishing", e.target.value)}
          >
            {FURNISHING_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="transaction">Transaction</label>
          <select
            id="transaction"
            value={form.transaction}
            onChange={(e) => handleChange("transaction", e.target.value)}
          >
            {TRANSACTION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="ownership">Ownership</label>
          <select
            id="ownership"
            value={form.ownership}
            onChange={(e) => handleChange("ownership", e.target.value)}
          >
            {OWNERSHIP_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="facing">Facing</label>
          <select id="facing" value={form.facing} onChange={(e) => handleChange("facing", e.target.value)}>
            {FACING_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {submitError && <p className="error submit-error">{submitError}</p>}

      <button type="submit" disabled={loading}>
        {loading ? "Predicting..." : "Predict Price"}
      </button>
    </form>
  );
}

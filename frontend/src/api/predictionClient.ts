import type { PredictionRequest, PredictionResponse } from "../types/prediction";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export class ApiError extends Error {}

export async function getPrediction(payload: PredictionRequest): Promise<PredictionResponse> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiError("Couldn't reach the prediction server. Is the backend running?");
  }

  if (!res.ok) {
    // 422 from FastAPI comes back with a `detail` array, everything else is usually a string
    const body = await res.json().catch(() => null);
    const message =
      typeof body?.detail === "string"
        ? body.detail
        : "Something went wrong while getting a prediction. Please check your inputs and try again.";
    throw new ApiError(message);
  }

  return res.json();
}

export async function fetchLocations(): Promise<string[]> {
  // Served as a static file by Vite from public/locations.json (copied over
  // from the notebook export - see README for the copy step).
  const res = await fetch("/locations.json");
  if (!res.ok) return [];
  return res.json();
}

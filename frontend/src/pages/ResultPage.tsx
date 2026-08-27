import { Link, useLocation, Navigate } from "react-router-dom";

function formatPrice(value: number): string {
  if (value >= 1e7) return `₹ ${(value / 1e7).toFixed(2)} Cr`;
  if (value >= 1e5) return `₹ ${(value / 1e5).toFixed(1)} Lac`;
  return `₹ ${value.toLocaleString("en-IN")}`;
}

export default function ResultPage() {
  const location = useLocation();
  const state = location.state as { predictedPrice?: number } | null;

  // Someone landed here directly (refresh, bookmark, etc.) without going
  // through the form - just bounce them back instead of showing "undefined".
  if (!state || typeof state.predictedPrice !== "number") {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="page">
      <h1>Estimated Price</h1>
      <p className="predicted-price">{formatPrice(state.predictedPrice)}</p>
      <p className="disclaimer">
        This is a model estimate based on historical listings, not a valuation - actual prices
        can vary quite a bit depending on factors the model doesn't see.
      </p>
      <Link className="back-link" to="/">
        ← Predict another property
      </Link>
    </main>
  );
}

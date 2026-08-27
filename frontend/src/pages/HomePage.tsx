import PredictionForm from "../components/PredictionForm";

export default function HomePage() {
  return (
    <main className="page">
      <h1>House Price Predictor</h1>
      <p className="subtitle">
        Fill in the property details below to get an estimated price based on real listings.
      </p>
      <PredictionForm />
    </main>
  );
}

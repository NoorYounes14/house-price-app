import logging
from pathlib import Path

import joblib

from app.core.config import settings

logger = logging.getLogger("app.inference")

_model = None


def load_model():
    """Load the pickled sklearn Pipeline once. Called from the FastAPI lifespan."""
    global _model
    model_path = Path(settings.MODEL_PATH)
    if not model_path.exists():
        raise FileNotFoundError(
            f"Model file not found at {model_path.resolve()}. "
            "Did you copy house_price.pkl from the notebook into backend/models/?"
        )
    logger.info("Loading model from %s", model_path)
    _model = joblib.load(model_path)
    return _model


def get_model():
    if _model is None:
        raise RuntimeError("Model has not been loaded yet. Is the app lifespan set up?")
    return _model


def predict_price(df) -> float:
    model = get_model()
    prediction = model.predict(df)[0]
    return float(prediction)

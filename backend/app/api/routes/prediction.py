import logging

from fastapi import APIRouter, HTTPException

from app.schemas.prediction import PredictionRequest, PredictionResponse
from app.services.inference import predict_price
from app.services.preprocessing import request_to_dataframe

logger = logging.getLogger("app.routes.prediction")

router = APIRouter()


@router.get("/health")
def health():
    return {"status": "ok"}


@router.post("/predict", response_model=PredictionResponse)
def predict(payload: PredictionRequest):
    try:
        row = request_to_dataframe(payload)
        price = predict_price(row)
    except Exception as exc:  # noqa: BLE001 - want a clean 500 instead of a stack trace to the client
        logger.exception("Prediction failed")
        raise HTTPException(status_code=500, detail="Prediction failed. Check server logs.") from exc

    return PredictionResponse(predicted_price=round(price, 2))

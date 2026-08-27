import json
from pathlib import Path

import pandas as pd

from app.core.config import settings
from app.schemas.prediction import PredictionRequest

# Loaded once at import time, not per-request.
_locations_path = Path(settings.LOCATIONS_PATH)
if _locations_path.exists():
    with open(_locations_path) as f:
        KNOWN_LOCATIONS: set[str] = set(json.load(f))
else:
    KNOWN_LOCATIONS = set()


def request_to_dataframe(payload: PredictionRequest) -> pd.DataFrame:
    """
    Build a single-row DataFrame with EXACTLY the column names the training
    pipeline saw (see notebooks/house_price_model.ipynb, section 2.4). Any
    location the model hasn't seen before gets bucketed into "other", same
    as during training — the OneHotEncoder(handle_unknown="ignore") in the
    pipeline takes care of the rest.
    """
    location_grouped = payload.location if payload.location in KNOWN_LOCATIONS else "other"

    row = {
        "carpet_area_sqft": payload.carpet_area_sqft,
        "floor_num": payload.floor_num,
        "bathroom": payload.bathroom,
        "balcony": payload.balcony,
        "location_grouped": location_grouped,
        "Furnishing": payload.furnishing,
        "Transaction": payload.transaction,
        "Ownership": payload.ownership,
        "facing": payload.facing,
    }
    return pd.DataFrame([row])

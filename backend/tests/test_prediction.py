from fastapi.testclient import TestClient

from app.main import app

# TestClient triggers the lifespan (so the model gets loaded) when used as
# a context manager - without the `with`, /predict fails with a 500 because
# the model never gets loaded.
with TestClient(app) as client:

    def test_health():
        resp = client.get("/health")
        assert resp.status_code == 200
        assert resp.json() == {"status": "ok"}

    def test_predict_happy_path():
        payload = {
            "location": "Whitefield, Bangalore",
            "carpet_area_sqft": 1150,
            "floor_num": 4,
            "bathroom": 2,
            "balcony": 1,
            "furnishing": "Semi-Furnished",
            "transaction": "Resale",
            "ownership": "Freehold",
            "facing": "East",
        }
        resp = client.post("/predict", json=payload)
        assert resp.status_code == 200
        body = resp.json()
        assert "predicted_price" in body
        assert body["predicted_price"] > 0

    def test_predict_invalid_input():
        # missing required fields + a negative area -> should be a 422, not a 500
        payload = {
            "location": "Whitefield, Bangalore",
            "carpet_area_sqft": -10,
        }
        resp = client.post("/predict", json=payload)
        assert resp.status_code == 422

    def test_predict_unknown_location_falls_back_to_other():
        # locations the model has never seen shouldn't crash it, thanks to
        # handle_unknown="ignore" on the OneHotEncoder
        payload = {
            "location": "Some Made Up Place, Nowhere",
            "carpet_area_sqft": 900,
            "floor_num": 2,
            "bathroom": 2,
            "balcony": 1,
            "furnishing": "Unfurnished",
            "transaction": "New Property",
            "ownership": "Freehold",
            "facing": "North",
        }
        resp = client.post("/predict", json=payload)
        assert resp.status_code == 200

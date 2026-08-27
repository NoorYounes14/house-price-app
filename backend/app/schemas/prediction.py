from pydantic import BaseModel, Field, field_validator


class PredictionRequest(BaseModel):
    location: str = Field(..., description="Locality/area, e.g. 'Whitefield, Bangalore'")
    carpet_area_sqft: float = Field(..., gt=0, description="Carpet area in square feet")
    floor_num: int = Field(..., ge=-1, le=100, description="Floor number (0 = Ground)")
    bathroom: int = Field(..., ge=0, le=10)
    balcony: int = Field(..., ge=0, le=10)
    furnishing: str = Field(..., description="'Furnished' | 'Semi-Furnished' | 'Unfurnished'")
    transaction: str = Field(..., description="'New Property' | 'Resale'")
    ownership: str = Field(..., description="e.g. 'Freehold', 'Leasehold'")
    facing: str = Field(..., description="e.g. 'East', 'North-West'")

    @field_validator("location", "furnishing", "transaction", "ownership", "facing")
    @classmethod
    def not_blank(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("must not be blank")
        return v.strip()

    class Config:
        json_schema_extra = {
            "example": {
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
        }


class PredictionResponse(BaseModel):
    predicted_price: float

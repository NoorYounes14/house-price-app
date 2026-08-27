from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    App settings, loaded from environment variables / .env.
    Keeping this small on purpose — we only really need the model path
    and which origins the frontend is allowed to call us from.
    """

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    APP_NAME: str = "House Price Prediction API"
    MODEL_PATH: str = "models/house_price.pkl"
    LOCATIONS_PATH: str = "app/locations.json"
    ALLOWED_ORIGINS: str = "http://localhost:5173"

    @property
    def allowed_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.ALLOWED_ORIGINS.split(",") if origin.strip()]


settings = Settings()

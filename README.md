# House Price Predictor

An end-to-end ML web app: a Jupyter notebook cleans a messy scraped real-estate dataset and
trains a regression model, a FastAPI backend serves that model, and a React + TypeScript
frontend lets you enter property details and get a predicted price.

Built as a student project — full write-up of the process (cleaning decisions, EDA, model
comparison) is in the notebook itself.

## Overview

```
notebooks/  -> data cleaning, EDA, model training + export (house\\\\\\\_price.pkl)
backend/    -> FastAPI service that loads the pickle and serves /predict
frontend/   -> React + TS form that calls the backend and shows the result
```

The dataset ([House Price by Juhi Bhojani, Kaggle](https://www.kaggle.com/datasets/juhibhojani/house-price))
is a scrape of real property listings in India — prices as `"42 Lac"` / `"1.2 Cr"` strings, areas
in `sqft` or `sqm`, floors like `"3 out of 10"`, tons of missing values. Most of the actual work
here is in cleaning that up before a model can use it (see notebook section 2.3).

## Architecture

```
                ┌────────────────────┐        ┌─────────────────────┐        ┌──────────────────┐
   Kaggle CSV → │  Jupyter Notebook  │  --->  │   house\\\\\\\_price.pkl   │  --->  │   FastAPI backend │
                │  (clean, EDA,      │        │   (sklearn Pipeline)│        │   POST /predict   │
                │   train, export)   │        └─────────────────────┘        │   GET  /health    │
                └────────────────────┘                                       └─────────┬─────────┘
                                                                                         │ JSON over HTTP
                                                                               ┌─────────▼─────────┐
                                                                               │   React frontend   │
                                                                               │   form → result    │
                                                                               └────────────────────┘
```

## Tech stack

* **Data / ML:** Python 3.11, pandas, scikit-learn, matplotlib, seaborn, joblib
* **Backend:** FastAPI, Pydantic v2, Uvicorn, pytest
* **Frontend:** React 18, TypeScript, Vite, React Router

## Project structure

```
house-price-project/
├── notebooks/
│   ├── data/house_prices.csv        # not committed, see "Get the dataset" below
│   ├── house_price_model.ipynb
│   └── locations.json               # exported list of top locations (also copied to both apps)
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI app, CORS, model loaded at startup (lifespan)
│   │   ├── api/routes/prediction.py # GET /health, POST /predict
│   │   ├── core/config.py           # settings from .env
│   │   ├── schemas/prediction.py    # PredictionRequest / PredictionResponse
│   │   ├── services/
│   │   │   ├── preprocessing.py     # request -> one-row DataFrame
│   │   │   └── inference.py         # load .pkl, run predict
│   │   ├── locations.json
│   │   └── utils/logging_config.py
│   ├── models/house_price.pkl
│   ├── tests/test_prediction.py
│   ├── requirements.txt
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/predictionClient.ts
│   │   ├── components/PredictionForm.tsx
│   │   ├── pages/HomePage.tsx | ResultPage.tsx | NotFoundPage.tsx
│   │   ├── types/prediction.ts
│   │   └── App.tsx
│   ├── public/locations.json
│   └── .env.example
└── docs/
    ├── screenshot-form-empty.png
    ├── screenshot-form-validation.png
    ├── screenshot-form-filled.png
    └── screenshot-form-result.png
      
```

## Get the dataset

The raw CSV isn't committed (it's too big for a normal git repo, and it's easy to just
re-download). Download it from Kaggle before running the notebook:

**Option A — manual:** go to the
[dataset page](https://www.kaggle.com/datasets/juhibhojani/house-price), click Download,
unzip, and drop `house\\\\\\\_prices.csv` into `notebooks/data/`.

**Option B — Kaggle CLI:**

```bash
pip install kaggle
# Get an API token from Kaggle -> Settings -> API -> "Create New Token",
# place kaggle.json in \\\\\\\~/.kaggle/ (or C:\\\\\\\\Users\\\\\\\\<you>\\\\\\\\.kaggle\\\\\\\\ on Windows)
kaggle datasets download -d juhibhojani/house-price -p notebooks/data --unzip
```

> Note: for local development/testing without a Kaggle account, `notebooks/data/house\\\\\\\_prices.csv`
> in this checkout is a small synthetic stand-in with the same columns/messiness (same schema,
> made-up rows) — swap in the real file before retraining for anything that matters.

## Running it locally

### 1\. Notebook / model training

```bash
cd notebooks
python -m venv .venv
source .venv/bin/activate        # .venv\\\\\\\\Scripts\\\\\\\\activate on Windows
pip install jupyter pandas numpy scikit-learn matplotlib seaborn joblib

jupyter notebook house\\\\\\\_price\\\\\\\_model.ipynb
# Run all cells (Kernel -> Restart \\\\\\\& Run All). This produces house\\\\\\\_price.pkl
# and locations.json in this folder.
```

Then copy the outputs where the other two apps expect them:

```bash
cp house\\\\\\\_price.pkl ../backend/models/house\\\\\\\_price.pkl
cp locations.json ../backend/app/locations.json
cp locations.json ../frontend/public/locations.json
```

### 2\. Backend (FastAPI)

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env

uvicorn app.main:app --reload
# Swagger UI: http://localhost:8000/docs
```

Run the tests:

```bash
pytest
```

### 3\. Frontend (React + Vite)

```bash
cd frontend
npm install
cp .env.example .env

npm run dev
# http://localhost:5173
```

With the backend running on `:8000` and the frontend on `:5173`, open the app, fill in the
form, and submit to see a live prediction.

## Environment variables

**backend/.env**

|Variable|Default|Description|
|-|-|-|
|`MODEL\\\\\\\_PATH`|`models/house\\\\\\\_price.pkl`|Path to the pickled sklearn pipeline|
|`LOCATIONS\\\\\\\_PATH`|`app/locations.json`|Known locations, used to bucket unseen ones into `"other"`|
|`ALLOWED\\\\\\\_ORIGINS`|`http://localhost:5173`|Comma-separated CORS origins|

**frontend/.env**

|Variable|Default|Description|
|-|-|-|
|`VITE\\\\\\\_API\\\\\\\_BASE\\\\\\\_URL`|`http://localhost:8000`|Base URL of the FastAPI backend|

## API reference

### `GET /health`

```json
{ "status": "ok" }
```

### `POST /predict`

Request body:

```json
{
  "location": "Whitefield, Bangalore",
  "carpet\\\\\\\_area\\\\\\\_sqft": 1150,
  "floor\\\\\\\_num": 4,
  "bathroom": 2,
  "balcony": 1,
  "furnishing": "Semi-Furnished",
  "transaction": "Resale",
  "ownership": "Freehold",
  "facing": "East"
}
```

Response:

```json
{ "predicted\\\\\\\_price": 8646110.42 }
```

curl example:

```bash
curl -X POST http://localhost:8000/predict \\\\\\\\
  -H "Content-Type: application/json" \\\\\\\\
  -d '{
        "location": "Whitefield, Bangalore",
        "carpet\\\\\\\_area\\\\\\\_sqft": 1150,
        "floor\\\\\\\_num": 4,
        "bathroom": 2,
        "balcony": 1,
        "furnishing": "Semi-Furnished",
        "transaction": "Resale",
        "ownership": "Freehold",
        "facing": "East"
      }'
```

## Model performance

Three models were trained and compared on a held-out 20% test set (see notebook section 2.5
for the full breakdown):

|Model|MAE (₹)|RMSE (₹)|R²|
|-|-:|-:|-:|
|Linear Regression|2,070,091|2,953,206|0.8168|
|**Random Forest (chosen)**|**1,716,983**|**2,427,920**|**0.8762**|
|Gradient Boosting|1,847,641|2,624,412|0.8553|

**Random Forest** was picked as the final model — best MAE/RMSE/R² of the three, and 5-fold
cross-validation backs it up with a mean R² of **0.857** (range 0.826–0.876), so it's not just
a lucky train/test split.

## Screenshots

Empty form

![empty form](docs/screenshot-form-empty.png)



Client-side validation catching bad input

![validation errors](docs/screenshot-form-validation.png)



Filled-in form, ready to submit

![filled form](docs/screenshot-form-filled.png)



Prediction result

![result](docs/screenshot-form-result.png)

## Known limitations / things I'd improve with more time

* The model only sees 9 features — no amenities, no exact address/geocoding, no listing age.
A lot of the unexplained variance (R² \~0.88, not \~0.99) is probably from stuff the model
just doesn't have access to.
* `location\\\\\\\_grouped` caps at the top 50 locations; everything else collapses into `"other"`,
which loses information for less common areas.
* No hyperparameter tuning (`GridSearchCV`/`RandomizedSearchCV`) was done — the Random Forest
params (`n\\\\\\\_estimators=200`) are reasonable defaults, not tuned.
* No authentication/rate-limiting on the API — fine for a class project, not for production.

## License

MIT — see [LICENSE](LICENSE).


from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import pandas as pd
from sklearn.linear_model import LinearRegression
import numpy as np

app = Flask(__name__)
CORS(app)

# -------------------------
# 0. Root Endpoint
# -------------------------
@app.route('/')
def index():
    return jsonify({
        "status": "online",
        "message": "Air Quality Prediction API is running. Available routes: /api/aqi, /api/predict, /api/advice"
    })

# -------------------------
# 1. Get AQI Data
# -------------------------
@app.route('/api/aqi')
def get_aqi():
    city = request.args.get('city', 'chennai')
    url = f"https://api.waqi.info/feed/{city}/?token={API_KEY}"
    
    response = requests.get(url).json()
    return jsonify(response)


import os

# -------------------------
# 2. Prediction (Simple ML with User Dataset)
# -------------------------
@app.route('/api/predict')
def predict():
    city = request.args.get('city', '').lower()
    current_aqi = int(request.args.get('current_aqi', 100))
    
    csv_path = os.path.join(os.path.dirname(__file__), '..', 'dataset', '3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69.csv')
    
    use_fallback = True
    df_trend = None

    if os.path.exists(csv_path) and city:
        try:
            df = pd.read_csv(csv_path)
            city_df = df[df['city'].str.lower().str.contains(city, na=False, regex=False)]
            
            if not city_df.empty:
                pm_df = city_df[city_df['pollutant_id'].isin(['PM2.5', 'PM10'])]
                if pm_df.empty:
                    pm_df = city_df
                
                avg_val = pd.to_numeric(pm_df['pollutant_avg'], errors='coerce').mean()
                min_val = pd.to_numeric(pm_df['pollutant_min'], errors='coerce').mean()
                max_val = pd.to_numeric(pm_df['pollutant_max'], errors='coerce').mean()
                
                if pd.notna(avg_val):
                    baseline = avg_val
                    span = (max_val - min_val) if pd.notna(max_val) and pd.notna(min_val) else baseline * 0.2
                    
                    df_trend = pd.DataFrame({
                        "day": [1, 2, 3, 4, 5, 6, 7],
                        "aqi": [
                            max(1, baseline + span * 0.4),
                            max(1, baseline - span * 0.2),
                            max(1, baseline + span * 0.1),
                            max(1, baseline - span * 0.3),
                            max(1, baseline + span * 0.5),
                            max(1, baseline - span * 0.1),
                            current_aqi
                        ]
                    })
                    use_fallback = False
        except Exception as e:
            print(f"Dataset error: {e}")
            pass

    if use_fallback or df_trend is None:
        df_trend = pd.DataFrame({
            "day": [1, 2, 3, 4, 5, 6, 7],
            "aqi": [
                current_aqi * 1.05, 
                current_aqi * 0.98, 
                current_aqi * 1.02, 
                current_aqi * 0.95, 
                current_aqi * 1.10, 
                current_aqi * 0.96, 
                current_aqi
            ]
        })

    import warnings
    warnings.filterwarnings("ignore", category=UserWarning, module="sklearn.utils.validation")

    X = df_trend[['day']]
    y = df_trend['aqi']

    model = LinearRegression()
    model.fit(X, y)

    # Day-of-week adjustment factors (0=Mon..6=Sun)
    dow_factors = [0.90, 0.92, 0.94, 0.96, 1.06, 1.18, 1.14]

    from datetime import datetime, timedelta
    today = datetime.now()

    # Predict next 3 days
    predictions = []
    for i in range(1, 4):
        future_day = np.array([[7 + i]])
        raw_pred = float(model.predict(future_day)[0])
        future_date = today + timedelta(days=i)
        dow = future_date.weekday()  # 0=Mon..6=Sun
        adjusted = max(1, int(round(raw_pred * dow_factors[dow])))
        predictions.append({
            "day_label": future_date.strftime('%a, %b %d'),
            "predicted_aqi": adjusted,
            "is_weekend": dow >= 5
        })

    # Predict next weekend (find upcoming Saturday)
    days_until_sat = (5 - today.weekday()) % 7
    if days_until_sat == 0:
        days_until_sat = 7  # next Saturday, not today
    sat_date = today + timedelta(days=days_until_sat)
    sun_date = sat_date + timedelta(days=1)

    sat_future = np.array([[7 + days_until_sat]])
    sun_future = np.array([[7 + days_until_sat + 1]])
    sat_raw = float(model.predict(sat_future)[0])
    sun_raw = float(model.predict(sun_future)[0])

    weekend_prediction = {
        "saturday": {
            "day_label": sat_date.strftime('%a, %b %d'),
            "predicted_aqi": max(1, int(round(sat_raw * dow_factors[5])))
        },
        "sunday": {
            "day_label": sun_date.strftime('%a, %b %d'),
            "predicted_aqi": max(1, int(round(sun_raw * dow_factors[6])))
        }
    }

    return jsonify({
        "predictions": predictions,
        "weekend_prediction": weekend_prediction,
        "predicted_aqi": predictions[0]["predicted_aqi"],  # backward compat: tomorrow
        "source": "dataset" if not use_fallback else "synthetic_live_fallback"
    })


# -------------------------
# 3. Health Advice
# -------------------------
@app.route('/api/advice')
def advice():
    aqi = int(request.args.get('aqi', 100))

    if aqi <= 50:
        msg = "Excellent. Safe for everyone to enjoy outdoor activities."
    elif aqi <= 100:
        msg = "Moderate. Unusually sensitive people should limit prolonged outdoor exertion."
    elif aqi <= 150:
        msg = "Unhealthy for Sensitive Groups. Children, elderly, and those with respiratory issues should limit outdoor time."
    elif aqi <= 200:
        msg = "Unhealthy. Everyone may begin to experience health effects. Limit outdoor exertion."
    elif aqi <= 300:
        msg = "Very Unhealthy. Health warnings of emergency conditions. Avoid outdoor activities."
    else:
        msg = "Hazardous. Health alert: everyone may experience more serious health effects. Stay indoors."

    return jsonify({"advice": msg})


if __name__ == '__main__':
    app.run(debug=True)
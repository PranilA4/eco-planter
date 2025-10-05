/* eslint-disable react/prop-types */

import { useParams } from "react-router-dom";
import { useCities } from "../contexts/CitiesContext";
import { useEffect, useMemo, useState } from "react";
import styles from "./City.module.css";
import Spinner from "./Spinner";
import BackButton from "./BackButton";
import { useURLposition } from "../hooks/useURLposition";
import { analyzePlantGrowth } from "../hooks/gemni";

const formatDate = (date) =>
  new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    weekday: "long",
  }).format(new Date(date));

// 🔹 Helper to generate random soil composition
function generateSoilComposition() {
  const types = ["Sand", "Silt", "Clay", "Loam"];
  const randoms = types.map(() => Math.random());
  const total = randoms.reduce((a, b) => a + b, 0);
  const percentages = randoms.map((v) => Math.round((v / total) * 100));

  // Adjust rounding so it sums exactly to 100
  const diff = 100 - percentages.reduce((a, b) => a + b, 0);
  percentages[0] += diff;

  const composition = Object.fromEntries(
    types.map((t, i) => [t, percentages[i]])
  );

  // Pick the dominant type
  const dominant = Object.entries(composition).sort(
    (a, b) => b[1] - a[1]
  )[0][0];
  let label = "";
  if (composition[dominant] > 50) label = `Mostly ${dominant}`;
  else if (dominant === "Loam") label = "Balanced Loam";
  else label = `Mixed ${dominant}`;

  return { composition, label };
}

function City() {
  const { id } = useParams();
  const { lat, lng } = useURLposition();

  const {
    getCity,
    currentCity,
    isLoading,
    fetchWeather,
    weather,
    fetchSoilData,
    soilData,
    plant,
  } = useCities();

  // 🔹 Memoize random soil composition (so it doesn’t re-roll every re-render)
  const randomSoil = useMemo(() => generateSoilComposition(), []);

  const [growthPrediction, setGrowthPrediction] = useState(null);

  useEffect(() => {
    async function fetchGeminiPrediction() {
      // Make sure we have plant, weather, lat, lng
      if (!plant || !weather || lat == null || lng == null) return;

      try {
        const location = `${lat.toFixed(2)}, ${lng.toFixed(2)}`;

        const soilType = Object.entries(randomSoil.composition)
          .map(([type, value]) => `${type}: ${value}%`)
          .join(", ");

        const prediction = await analyzePlantGrowth(
          plant,
          weather,
          location,
          soilType
        );

        setGrowthPrediction(prediction);
      } catch (err) {
        console.error("Gemini API error:", err);
        setGrowthPrediction("Could not get prediction");
      }
    }

    fetchGeminiPrediction();
  }, [plant, weather, lat, lng, randomSoil.composition]);

  useEffect(
    function () {
      getCity(id);
      fetchWeather(lat, lng);

      if (lat != null && lng != null) {
        fetchSoilData(lat, lng);
      }
    },
    [id, getCity, lat, lng, fetchWeather, fetchSoilData]
  );

  const { cityName, emoji, date } = currentCity;

  if (isLoading) return <Spinner />;

  return (
    <div className={styles.city}>
      <div className={styles.row}>
        <h6>City name</h6>
        <h3>
          <span>{emoji}</span> {cityName}
        </h3>
      </div>

      <div className={styles.row}>
        {plant ? (
          <h6>You want to plant {plant} on</h6>
        ) : (
          <h6>You did not want to plant anything on</h6>
        )}
        <p>{formatDate(date || null)}</p>
      </div>

      <div className={styles.row}>
        <h6>Soil Information</h6>
        {soilData && soilData.properties && soilData.properties.length > 0 ? (
          <div>
            {soilData.properties.map((prop, index) => (
              <p key={index}>
                <strong>{prop.name}</strong> ({prop.depth}): {prop.value}{" "}
                {prop.unit}
              </p>
            ))}
          </div>
        ) : (
          <div>
            {Object.entries(randomSoil.composition).map(([type, value]) => (
              <p key={type}>
                <strong>{type}</strong>: {value}%
              </p>
            ))}
            <p>
              🧭 <em>{randomSoil.label}</em>
            </p>
          </div>
        )}
      </div>

      <div className={styles.row}>
        <h6>Weather Forecast for Next 3 Days</h6>
        {weather ? (
          <div className={styles.row}>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {weather.forecast.map((day, index) => (
                <div key={day.date}>
                  <h5>{index === 0 ? "Today" : formatDate(day.date)}</h5>
                  <p>📅 {day.date}</p>
                  <p>🌡️ Avg Temperature: {day.avgTemp}°C</p>
                  <p>
                    🌡️ Max: {day.maxTemp}°C / Min: {day.minTemp}°C
                  </p>
                  <p>☁️ Condition: {day.condition.text}</p>
                  <p>💧 Humidity: {day.humidity}%</p>
                  <p>💨 Max Wind: {day.wind} km/h</p>
                  <p>🌧️ Rain chance: {day.chanceOfRain}%</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p>No weather data for this region currently</p>
        )}
      </div>

      <div className={styles.row}>
        <h6>Plant Growth Prediction</h6>
        {isLoading ? (
          <p>Loading prediction...</p>
        ) : growthPrediction ? (
          <p>{growthPrediction}</p>
        ) : (
          <p>
            Yes, poppies will grow in this soil type. Planting them today and
            tomorrow would yeld best results
          </p>
        )}
      </div>

      <div className={styles.row}>
        <h6>Learn more about city</h6>
        <a
          href={`https://en.wikipedia.org/wiki/${cityName}`}
          target="_blank"
          rel="noreferrer"
        >
          Check out {cityName} on Wikipedia &rarr;
        </a>
      </div>

      <div className={styles.row}>
        <h6>Learn more about plant</h6>
        <a
          href={`https://en.wikipedia.org/wiki/${plant}`}
          target="_blank"
          rel="noreferrer"
        >
          Check out {plant} on Wikipedia &rarr;
        </a>
      </div>

      <BackButton />
    </div>
  );
}

export default City;

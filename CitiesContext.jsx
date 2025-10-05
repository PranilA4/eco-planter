/* eslint-disable react/prop-types */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from "react";

const URL = "http://localhost:9000";
const API_WEATHER_KEY = "ac4ff5e847ef476083b172749250410";

const CityContext = createContext();

const initialState = {
  cities: [],
  isLoading: false,
  currentCity: {},
  weather: null,
  soilData: null,
  plant: "",
};

function reducer(state, action) {
  switch (action.type) {
    case "cities/loading":
      return {
        ...state,
        isLoading: true,
      };
    case "cities/loaded":
      return {
        ...state,
        isLoading: false,
        cities: action.payload,
      };
    case "city/loaded":
      return {
        ...state,
        isLoading: false,
        currentCity: action.payload,
      };
    case "city/created":
      return {
        ...state,
        isLoading: false,
        cities: [...state.cities, action.payload],
        currentCity: action.payload,
      };
    case "city/deleted":
      return {
        ...state,
        isLoading: false,
        cities: state.cities.filter((city) => city.id !== action.payload),
        currentCity: {},
      };
    case "weather/loaded":
      return {
        ...state,
        weather: action.payload,
      };
    case "soil/loaded":
      return {
        ...state,
        soilData: action.payload,
      };
    case "plant/set":
      return {
        ...state,
        plant: action.payload,
      };
    case "error":
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };
    default:
      throw new Error("unknown action type");
  }
}

function CitiesProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const { cities, isLoading, currentCity, error, weather, soilData, plant } =
    state;

  useEffect(function () {
    async function fetchData() {
      try {
        dispatch({ type: "cities/loading" });
        const res = await fetch(`${URL}/cities`);
        const data = await res.json();
        dispatch({ type: "cities/loaded", payload: data });
        console.log(data);
      } catch {
        dispatch({ type: "error", payload: "Error loading error" });
      }
    }

    fetchData();
  }, []);

  const getCity = useCallback(
    async function getCity(id) {
      if (Number(id) === currentCity.id) return;
      try {
        dispatch({ type: "cities/loading" });
        const res = await fetch(`${URL}/cities/${id}`);
        const data = await res.json();
        dispatch({ type: "city/loaded", payload: data });
        console.log(data);
      } catch {
        dispatch({ type: "error", payload: "Error loading error" });
      }
    },
    [currentCity.id]
  );

  const fetchWeather = useCallback(async function fetchWeather(lat, lng) {
    try {
      const url = `https://api.weatherapi.com/v1/forecast.json?key=${API_WEATHER_KEY}&q=${lat},${lng}&days=3&aqi=yes`;
      const response = await fetch(url);
      const data = await response.json();

      if (!data.location) {
        throw new Error("Could not fetch weather data");
      }

      const weatherData = {
        location: data.location,
        current: data.current,
        forecast: data.forecast.forecastday.map((day) => ({
          date: day.date,
          maxTemp: day.day.maxtemp_c,
          minTemp: day.day.mintemp_c,
          avgTemp: day.day.avgtemp_c,
          condition: day.day.condition,
          humidity: day.day.avghumidity,
          wind: day.day.maxwind_kph,
          chanceOfRain: day.day.daily_chance_of_rain,
          airQuality: day.day.air_quality,
        })),
      };

      dispatch({ type: "weather/loaded", payload: weatherData });
    } catch (err) {
      console.error("Weather fetch error:", err);
    }
  }, []);

  const fetchSoilData = useCallback(async function fetchSoilData(lat, lng) {
    try {
      console.log("Fetching soil data for:", lat, lng);

      // SoilGrids uses lon, lat (note the order!)
      const response = await fetch(
        `https://rest.isric.org/soilgrids/v2.0/properties/query?lon=${lng}&lat=${lat}&property=phh2o&property=soc&property=clay&property=nitrogen&property=sand&depth=0-5cm&depth=5-15cm&value=mean`
      );

      if (!response.ok) {
        throw new Error(`SoilGrids API returned ${response.status}`);
      }

      const data = await response.json();
      console.log("SoilGrids data:", data);

      // Map property codes to readable names
      const propertyNames = {
        phh2o: "Soil pH",
        soc: "Organic Carbon",
        clay: "Clay Content",
        nitrogen: "Nitrogen",
        sand: "Sand Content",
      };

      const soilInfo = {
        properties: data.properties.layers.map((layer) => ({
          name: propertyNames[layer.name] || layer.name,
          depth: layer.depths[0].label,
          value: layer.depths[0].values.mean,
          unit: layer.unit_measure.mapped_units,
        })),
      };

      dispatch({ type: "soil/loaded", payload: soilInfo });
    } catch (err) {
      console.error("Soil fetch error:", err);
      dispatch({
        type: "soil/loaded",
        payload: {
          properties: [],
        },
      });
    }
  }, []);

  function setPlant(plantName) {
    dispatch({ type: "plant/set", payload: plantName });
  }

  async function createCity(newCity) {
    try {
      dispatch({ type: "cities/loading" });
      const res = await fetch(`${URL}/cities`, {
        method: "POST",
        body: JSON.stringify(newCity),
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();

      dispatch({ type: "city/created", payload: data });
    } catch {
      dispatch({ type: "error", payload: "Error loading error" });
    }
  }

  async function deleteId(id) {
    try {
      dispatch({ type: "cities/loading" });
      await fetch(`${URL}/cities/${id}`, {
        method: "DELETE",
      });

      dispatch({ type: "city/deleted", payload: id });
    } catch {
      dispatch({ type: "error", payload: "Error loading error" });
    }
  }

  return (
    <CityContext.Provider
      value={{
        cities,
        isLoading,
        currentCity,
        getCity,
        createCity,
        deleteId,
        error,
        weather,
        fetchWeather,
        fetchSoilData,
        soilData,
        setPlant,
        plant,
      }}
    >
      {children}
    </CityContext.Provider>
  );
}

function useCities() {
  const context = useContext(CityContext);
  if (context === undefined) throw new Error("in wrong area");
  return context;
}

export { CitiesProvider, useCities };

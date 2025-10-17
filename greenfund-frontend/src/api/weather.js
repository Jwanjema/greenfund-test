import axios from './axios';

const WEATHER_API = {
  getCurrentWeather: async (farmId) => {
    const response = await axios.get(`/weather/current/${farmId}`);
    return response.data;
  },

  getForecast: async (farmId) => {
    const response = await axios.get(`/weather/forecast/${farmId}`);
    return response.data;
  },

  getAgriculturalConditions: async (farmId) => {
    const response = await axios.get(`/weather/agricultural-conditions/${farmId}`);
    return response.data;
  },

  getHistoricalWeather: async (farmId) => {
    const response = await axios.get(`/weather/historical/${farmId}`);
    return response.data;
  }
};

export default WEATHER_API;
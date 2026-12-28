# Daylight · City forecasts

[Open Daylight](https://abdulrehman-syed.github.io/weather-app/?v=horizon)

Search for a city, disambiguate places with the same name and check the next five days in Celsius or Fahrenheit. Use the 24-hour slider to preview forecast conditions, local daylight, clouds and precipitation. The sun and moon positions are illustrative. The first view uses Riyadh. The location button asks for permission and rounds coordinates to two decimals before requesting a forecast.

## Implementation

- Native JavaScript modules use the [Open-Meteo forecast](https://open-meteo.com/en/docs) and [geocoding](https://open-meteo.com/en/docs/geocoding-api) endpoints. No client key is needed for this non-commercial demo.
- A new search cancels stale requests. The last successful forecast stays visible if an update fails.
- The forecast uses local dates for the selected city and honors reduced motion.

Run `python3 -m http.server 8000` and open http://localhost:8000. Try a shared city name like Springfield, switch units, then simulate an offline connection to check the error message.

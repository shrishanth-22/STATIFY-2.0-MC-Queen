from backend.schemas import WeatherReport

class WeatherService:
    def get_weather_report(self, venue: str) -> WeatherReport:
        """Fetch match-day weather conditions for the specified venue.

        Args:
            venue: Stadium name or location.
        """
        venue_lower = venue.lower()
        
        if "chinnaswamy" in venue_lower or "bengaluru" in venue_lower:
            return WeatherReport(
                venue=venue,
                temperature_celsius=26.0,
                humidity_percentage=75.0,
                condition="Overcast",
                chance_of_rain=45.0,
                wind_kph=18.0,
                impact_analysis="Overcast clouds and high humidity (75%) will facilitate substantial ball swing in the first 6 overs. High risk of brief rain delays."
            )
        elif "wankhede" in venue_lower or "mumbai" in venue_lower:
            return WeatherReport(
                venue=venue,
                temperature_celsius=29.0,
                humidity_percentage=80.0,
                condition="Humid",
                chance_of_rain=10.0,
                wind_kph=15.0,
                impact_analysis="High coastal humidity (80%) will trigger heavy dew starting from the second innings. Toss winner will chase to avoid bowling with a wet ball."
            )
        elif "chidambaram" in venue_lower or "chennai" in venue_lower or "chepauk" in venue_lower:
            return WeatherReport(
                venue=venue,
                temperature_celsius=32.0,
                humidity_percentage=85.0,
                condition="Sunny & Humid",
                chance_of_rain=5.0,
                wind_kph=12.0,
                impact_analysis="Extremely hot and humid conditions. High physical fatigue for players. Very little wind, pitch will dry rapidly favoring spinners in the second innings."
            )
        elif "eden" in venue_lower or "kolkata" in venue_lower:
            return WeatherReport(
                venue=venue,
                temperature_celsius=28.0,
                humidity_percentage=65.0,
                condition="Partly Cloudy",
                chance_of_rain=20.0,
                wind_kph=14.0,
                impact_analysis="Pleasant evening with moderate breeze. Some initial lateral movement for swing bowlers under lights. Spinners will get decent grip."
            )
        elif "narendra modi" in venue_lower or "ahmedabad" in venue_lower:
            return WeatherReport(
                venue=venue,
                temperature_celsius=34.0,
                humidity_percentage=40.0,
                condition="Sunny",
                chance_of_rain=0.0,
                wind_kph=10.0,
                impact_analysis="Dry heat. Ideal conditions for batting. Minimal dew threat. Fast bowlers will get reverse swing as the ball gets scuffed up."
            )
        elif "arun jaitley" in venue_lower or "delhi" in venue_lower or "kotla" in venue_lower:
            return WeatherReport(
                venue=venue,
                temperature_celsius=31.0,
                humidity_percentage=50.0,
                condition="Hazy",
                chance_of_rain=5.0,
                wind_kph=8.0,
                impact_analysis="Dry conditions with low wind speed. No weather-related interruptions expected. Good batting conditions early on, becoming slow."
            )

        return WeatherReport(
            venue=venue,
            temperature_celsius=30.0,
            humidity_percentage=55.0,
            condition="Sunny",
            chance_of_rain=5.0,
            wind_kph=10.0,
            impact_analysis="Hot dry day. Ideal batting conditions. Little to no moisture, spin bowlers will get good grip in second innings as pitch dries."
        )

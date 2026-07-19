from backend.schemas import PitchReport

class PitchService:
    def get_pitch_report(self, venue: str) -> PitchReport:
        """Fetch pitch conditions analysis for the specified venue.

        Args:
            venue: Stadium name or location.
        """
        venue_lower = venue.lower()
        
        if "chinnaswamy" in venue_lower or "bengaluru" in venue_lower:
            return PitchReport(
                venue=venue,
                pitch_type="Flat",
                avg_first_innings_score=195,
                spin_assist=False,
                pace_assist=False,
                batting_friendly=True,
                bowling_friendly=False,
                recommendations=[
                    "Extremely small boundaries. Focus on top-order explosive batsmen.",
                    "Pace bowlers who bowl cutters and slow balls are key. Avoid bowling full lengths.",
                    "Spinners will struggle to defend boundaries, but wrist spinners who target wickets are worth a risk."
                ]
            )
        elif "wankhede" in venue_lower or "mumbai" in venue_lower:
            return PitchReport(
                venue=venue,
                pitch_type="Flat",
                avg_first_innings_score=180,
                spin_assist=False,
                pace_assist=True,
                batting_friendly=True,
                bowling_friendly=False,
                recommendations=[
                    "Excellent batting deck with true bounce. High value for fast-scoring stroke makers.",
                    "Red soil pitch offers good carry. Seam bowlers get assistance early on, particularly with the new ball.",
                    "Dew in second innings will neutralize spinners; prioritize batting second and loading up on batsmen."
                ]
            )
        elif "chidambaram" in venue_lower or "chennai" in venue_lower or "chepauk" in venue_lower:
            return PitchReport(
                venue=venue,
                pitch_type="Dusty",
                avg_first_innings_score=155,
                spin_assist=True,
                pace_assist=False,
                batting_friendly=False,
                bowling_friendly=True,
                recommendations=[
                    "Dry, dusty surface with significant turn and uneven bounce. Spinners will dominate.",
                    "Batsmen must employ sweeps and play with soft hands. Hard hitting is highly risky.",
                    "Rely heavily on bowling all-rounders who bowl finger-spin, and select standard spinners as captain/vice-captain."
                ]
            )
        elif "eden" in venue_lower or "kolkata" in venue_lower:
            return PitchReport(
                venue=venue,
                pitch_type="Green",
                avg_first_innings_score=160,
                spin_assist=False,
                pace_assist=True,
                batting_friendly=False,
                bowling_friendly=True,
                recommendations=[
                    "Green pitch with seam movement. Fast bowlers will dominate.",
                    "Top-order batsmen must play with soft hands in the powerplay.",
                    "Avoid extra spinners. Rely on pace bowling all-rounders."
                ]
            )
        elif "narendra modi" in venue_lower or "ahmedabad" in venue_lower:
            return PitchReport(
                venue=venue,
                pitch_type="Flat",
                avg_first_innings_score=172,
                spin_assist=True,
                pace_assist=True,
                batting_friendly=True,
                bowling_friendly=False,
                recommendations=[
                    "Huge outfield dimensions. Good batsmen who run well between wickets are critical.",
                    "Black soil offers turn while red soil offers carry; overall, it represents a balanced, fair contest.",
                    "Pace bowlers who bowl into the pitch will get bounce; wrist spinners will get purchase in the middle overs."
                ]
            )
        elif "arun jaitley" in venue_lower or "delhi" in venue_lower or "kotla" in venue_lower:
            return PitchReport(
                venue=venue,
                pitch_type="Dusty",
                avg_first_innings_score=162,
                spin_assist=True,
                pace_assist=False,
                batting_friendly=True,
                bowling_friendly=False,
                recommendations=[
                    "Low and slow bounce. Pitch is susceptible to cracking, favoring spinners as the match goes on.",
                    "Explosive powerplay batting is crucial before the ball gets soft and slow.",
                    "Focus on spin bowlers who target the stumps, and slow-ball pace specialists."
                ]
            )
        
        return PitchReport(
            venue=venue,
            pitch_type="Flat",
            avg_first_innings_score=175,
            spin_assist=True,
            pace_assist=False,
            batting_friendly=True,
            bowling_friendly=False,
            recommendations=[
                "Standard balanced pitch. Pitch dry-up will facilitate turn in middle overs.",
                "Selecting all-rounders who contribute in both departments provides high baseline performance."
            ]
        )

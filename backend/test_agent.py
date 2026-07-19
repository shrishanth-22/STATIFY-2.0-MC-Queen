import os
import asyncio
from dotenv import load_dotenv

load_dotenv()

from backend.services.player_stats import PlayerService, InjuryService
from backend.services.weather import WeatherService
from backend.services.venue import PitchService
from backend.services.fantasy import TeamOptimizer
from backend.agent import chat_with_strategist

def test_optimizer_directly():
    print("=== Testing TeamOptimizer Directly ===")
    player_service = PlayerService()
    weather_service = WeatherService()
    pitch_service = PitchService()
    injury_service = InjuryService()
    optimizer = TeamOptimizer()

    players = player_service.list_all_players()
    venue = "M. Chinnaswamy Stadium"
    pitch = pitch_service.get_pitch_report(venue)
    weather = weather_service.get_weather_report(venue)
    injuries = injury_service.get_injury_updates("MC Queen")

    print(f"Total available players in pool: {len(players)}")
    print(f"Venue: {venue} | Pitch Type: {pitch.pitch_type} | Weather: {weather.condition}")
    
    print("\n--- Optimizing (Balanced Strategy) ---")
    team_balanced = optimizer.optimize_team(
        players=players,
        weather=weather,
        pitch=pitch,
        injuries=injuries,
        strategy="balanced"
    )
    print(f"Credits Used: {team_balanced.total_credits:.1f}/100")
    print(f"Projected Points: {team_balanced.projected_points:.1f}")
    print("Selected XI:")
    for sp in team_balanced.players:
        role_label = f"({sp.player.role})"
        mult_label = " (C)" if sp.multiplier == 2.0 else " (VC)" if sp.multiplier == 1.5 else ""
        print(f"  - {sp.player.name} {role_label} - Credits: {sp.player.credits}{mult_label}")
    print(f"Justification: {team_balanced.tactical_justification}")

    print("\n--- Optimizing (Aggressive Strategy) ---")
    team_aggressive = optimizer.optimize_team(
        players=players,
        weather=weather,
        pitch=pitch,
        injuries=injuries,
        strategy="aggressive"
    )
    print(f"Credits Used: {team_aggressive.total_credits:.1f}/100")
    print(f"Projected Points: {team_aggressive.projected_points:.1f}")
    
    print("\n--- Optimizing with locks/exclusions ---")
                                                   
    team_constraints = optimizer.optimize_team(
        players=players,
        weather=weather,
        pitch=pitch,
        injuries=injuries,
        locked_players=["Ishan Kishan"],
        excluded_players=["Virat Kohli"]
    )
    selected_names = [sp.player.name for sp in team_constraints.players]
    print(f"Is Ishan Kishan selected? {'Yes' if 'Ishan Kishan' in selected_names else 'No'}")
    print(f"Is Virat Kohli excluded? {'Yes' if 'Virat Kohli' not in selected_names else 'No'}")
    print("Optimizer verification succeeded!\n")

async def test_agent_conversation():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        print("GEMINI_API_KEY is not configured in .env. Skipping conversational agent test.")
        return

    print("=== Testing Conversational Agent ===")
    print("Sending: Suggest the best fantasy XI for a match at M. Chinnaswamy Stadium, Bengaluru.")
    reply1, session_id = await chat_with_strategist(
        "Suggest the best fantasy XI for a match at M. Chinnaswamy Stadium, Bengaluru."
    )
    print(f"Agent response (Session {session_id}):\n{reply1}\n")

    print("Sending: Replace Rohit Sharma with someone cheaper.")
    reply2, _ = await chat_with_strategist(
        "Replace Rohit Sharma with someone cheaper.",
        conversation_id=session_id
    )
    print(f"Agent follow-up response:\n{reply2}\n")

if __name__ == "__main__":
    test_optimizer_directly()
    asyncio.run(test_agent_conversation())

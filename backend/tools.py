import json
from langchain_core.tools import tool
from backend.services.player_stats import PlayerService, InjuryService
from backend.services.weather import WeatherService
from backend.services.venue import PitchService
from backend.services.fantasy import TeamOptimizer
from backend.rag.retriever import Retriever

player_service = PlayerService()
weather_service = WeatherService()
pitch_service = PitchService()
injury_service = InjuryService()
optimizer = TeamOptimizer()
rag_retriever = Retriever()

@tool
def get_player_stats_tool(player_name: str) -> str:
    """Retrieves standard performance metrics, averages, recent form scores,

    and risk rating for a specific cricket player.

    Args:
        player_name: Name of the player.
    """
    stats = player_service.get_player_stats(player_name)
    if not stats:
        return f"No player stats found for '{player_name}'."
    return stats.model_dump_json(indent=2)

@tool
def get_squad_list_tool(team_name: str) -> str:
    """Retrieves the list of all squad players on a team with their standard credit and role values.

    Args:
        team_name: The name of the team (e.g. MC Queen, Strikers).
    """
    squad = player_service.list_squad(team_name)
    return json.dumps([p.model_dump() for p in squad], indent=2)

@tool
def get_weather_report_tool(venue: str) -> str:
    """Retrieves the weather forecast (temperature, rain probability, humidity, and wind) for a venue.

    Args:
        venue: Stadium name/location.
    """
    report = weather_service.get_weather_report(venue)
    return report.model_dump_json(indent=2)

@tool
def get_pitch_report_tool(venue: str) -> str:
    """Retrieves pitch analysis (spin/pace behavior, batting friendly rating) for a venue.

    Args:
        venue: Stadium name/location.
    """
    report = pitch_service.get_pitch_report(venue)
    return report.model_dump_json(indent=2)

@tool
def get_injury_updates_tool(team_name: str) -> str:
    """Retrieves active injury reports, doubt ratings, and suggested replacement players.

    Args:
        team_name: Team name.
    """
    updates = injury_service.get_injury_updates(team_name)
    return json.dumps([u.model_dump() for u in updates], indent=2)

@tool
def optimize_team_tool(
    venue: str,
    max_credits: float = 100.0,
    strategy: str = "balanced",
    locked_players_json: str = "[]",
    excluded_players_json: str = "[]"
) -> str:
    """Optimizes and returns the best 11-player fantasy cricket squad satisfying budget and role constraints.

    Calculates scores factoring player statistics, pitch, weather, opponent records, risk, and injuries.

    Args:
        venue: The stadium venue name to fetch pitch/weather dynamically for the optimizer.
        max_credits: Maximum credits limit (default 100.0).
        strategy: Strategy profile: 'balanced', 'aggressive' (favors high-risk high-reward), or 'conservative' (penalizes risk).
        locked_players_json: A JSON list of player names who MUST be included in the squad.
        excluded_players_json: A JSON list of player names who MUST be excluded from the squad.
    """
    try:
        locked = json.loads(locked_players_json)
        excluded = json.loads(excluded_players_json)
    except Exception as e:
        return f"Error parsing locked/excluded list inputs: {str(e)}"

    players = player_service.list_all_players()
    pitch = pitch_service.get_pitch_report(venue)
    weather = weather_service.get_weather_report(venue)
    
    unique_teams = list(set([p.team for p in players]))
    injuries = []
    for team in unique_teams:
        injuries.extend(injury_service.get_injury_updates(team))

    try:
        optimized = optimizer.optimize_team(
            players=players,
            weather=weather,
            pitch=pitch,
            injuries=injuries,
            max_credits=max_credits,
            locked_players=locked,
            excluded_players=excluded,
            strategy=strategy
        )
        return optimized.model_dump_json(indent=2)
    except Exception as e:
        return f"Optimization failed: {str(e)}"

@tool
def query_venue_rag_tool(query: str) -> str:
    """Queries the ChromaDB vector database (RAG) for ground facts, dimensions, and historical match stats.

    Use this tool to find venue pitch dimensions, team history, and past head-to-head behaviors.

    Args:
        query: Semantic query text.
    """
    results = rag_retriever.retrieve(query)
    if not results:
        return "No historical match records found matching this query in the local vector DB."
    return json.dumps(results, indent=2)

CRICKET_STRATEGIST_TOOLS = [
    get_player_stats_tool,
    get_squad_list_tool,
    get_weather_report_tool,
    get_pitch_report_tool,
    get_injury_updates_tool,
    optimize_team_tool,
    query_venue_rag_tool
]

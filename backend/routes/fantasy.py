from typing import List
from fastapi import APIRouter, HTTPException
from backend.schemas import (
    FantasyTeamRequest,
    FantasyTeamResponse,
    TeamSelectionRequest,
    OptimizedTeam,
    WeatherReport,
    PitchReport,
    InjuryReport,
    PlayerStats
)
from backend.services.fantasy import TeamOptimizer
from backend.services.player_stats import PlayerService, InjuryService
from backend.services.weather import WeatherService
from backend.services.venue import PitchService

router = APIRouter()

player_service = PlayerService()
injury_service = InjuryService()
weather_service = WeatherService()
pitch_service = PitchService()
team_optimizer = TeamOptimizer()

@router.post("/fantasy/team", response_model=FantasyTeamResponse)
async def new_fantasy_team_endpoint(request: FantasyTeamRequest):
    """Calculates and returns optimized Captain, Vice-Captain and tactical justification."""
    try:
                                                
        players = request.players
        if not players:
            players = player_service.list_all_players()

        pitch = pitch_service.get_pitch_report(request.venue)
        weather = weather_service.get_weather_report(request.venue)

        unique_teams = list(set([p.team for p in players]))
        injuries = []
        for team in unique_teams:
            injuries.extend(injury_service.get_injury_updates(team))

        optimized = team_optimizer.optimize_team(
            players=players,
            weather=weather,
            pitch=pitch,
            injuries=injuries,
            strategy="balanced"
        )

        captain = "Unknown"
        vice_captain = "Unknown"
        for sp in optimized.players:
            if sp.multiplier == 2.0:
                captain = sp.player.name
            elif sp.multiplier == 1.5:
                vice_captain = sp.player.name

        return FantasyTeamResponse(
            captain=captain,
            vice_captain=vice_captain,
            reason=optimized.tactical_justification
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/api/optimize", response_model=OptimizedTeam)
async def optimize_team_endpoint(request: TeamSelectionRequest):
    """Legacy React client endpoint to calculate XI lineups."""
    try:
        venue = request.pitch.venue if request.pitch else "Default Venue"
        weather = request.weather or weather_service.get_weather_report(venue)
        pitch = request.pitch or pitch_service.get_pitch_report(venue)
        
        injuries = request.injuries
        if not injuries:
            unique_teams = list(set([p.team for p in request.players]))
            for team in unique_teams:
                injuries.extend(injury_service.get_injury_updates(team))

        optimized = team_optimizer.optimize_team(
            players=request.players,
            weather=weather,
            pitch=pitch,
            injuries=injuries,
            max_credits=request.max_credits,
            max_players_per_team=request.max_players_per_team,
            locked_players=request.locked_players,
            excluded_players=request.excluded_players,
            strategy=request.strategy
        )
        return optimized
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/squad/{team_name}", response_model=List[PlayerStats])
async def get_squad(team_name: str):
    """Retrieve all players belonging to a team's squad roster."""
    try:
        squad = player_service.list_squad(team_name)
        if not squad:
            raise HTTPException(status_code=404, detail=f"Squad '{team_name}' not found.")
        return squad
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/weather/{venue}", response_model=WeatherReport)
async def get_weather(venue: str):
    """Retrieve weather forecast at the selected stadium."""
    try:
        return weather_service.get_weather_report(venue)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/pitch/{venue}", response_model=PitchReport)
async def get_pitch(venue: str):
    """Retrieve pitch conditions analysis at the selected stadium."""
    try:
        return pitch_service.get_pitch_report(venue)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/injuries/{team_name}", response_model=List[InjuryReport])
async def get_injuries(team_name: str):
    """Retrieve active injury reports related to players in the specific team."""
    try:
        return injury_service.get_injury_updates(team_name)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

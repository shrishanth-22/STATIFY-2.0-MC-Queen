from typing import List, Optional
from backend.schemas import PlayerStats, InjuryReport

class PlayerService:
    def __init__(self):
                                                                             
        self._players = [
                            
            PlayerStats(
                name="Rishabh Pant", team="MC Queen", role="Wicket-Keeper",
                credits=9.0, fantasy_points_avg=58.2, recent_form=[50, 45, 60, 58, 78],
                batting_average=43.5, bowling_average=0.0, opponent_record_points=52.0,
                risk_factor=0.3, is_available=True,
                additional_stats={"strike_rate": 138.5, "dismissals_per_match": 1.4}
            ),
            PlayerStats(
                name="Ishan Kishan", team="Strikers", role="Wicket-Keeper",
                credits=8.5, fantasy_points_avg=45.0, recent_form=[30, 20, 55, 65, 55],
                batting_average=32.4, bowling_average=0.0, opponent_record_points=40.0,
                risk_factor=0.5, is_available=True,
                additional_stats={"strike_rate": 131.0, "dismissals_per_match": 1.1}
            ),
                                
            PlayerStats(
                name="Virat Kohli", team="MC Queen", role="Batsman",
                credits=10.5, fantasy_points_avg=72.0, recent_form=[80, 45, 95, 60, 80],
                batting_average=50.2, bowling_average=0.0, opponent_record_points=68.0,
                risk_factor=0.1, is_available=True,
                additional_stats={"strike_rate": 139.8, "boundary_percentage": 14.5}
            ),
            PlayerStats(
                name="Rohit Sharma", team="MC Queen", role="Batsman",
                credits=10.0, fantasy_points_avg=66.5, recent_form=[90, 30, 25, 110, 78],
                batting_average=44.1, bowling_average=0.0, opponent_record_points=62.0,
                risk_factor=0.4, is_available=True,
                additional_stats={"strike_rate": 145.2, "boundary_percentage": 18.0}
            ),
            PlayerStats(
                name="Shubman Gill", team="MC Queen", role="Batsman",
                credits=9.0, fantasy_points_avg=52.0, recent_form=[40, 55, 30, 65, 70],
                batting_average=38.6, bowling_average=0.0, opponent_record_points=48.0,
                risk_factor=0.3, is_available=True,
                additional_stats={"strike_rate": 135.4, "boundary_percentage": 12.8}
            ),
            PlayerStats(
                name="Suryakumar Yadav", team="MC Queen", role="Batsman",
                credits=9.5, fantasy_points_avg=60.8, recent_form=[20, 85, 90, 45, 64],
                batting_average=46.2, bowling_average=0.0, opponent_record_points=55.0,
                risk_factor=0.4, is_available=True,
                additional_stats={"strike_rate": 168.0, "boundary_percentage": 24.1}
            ),
                                
            PlayerStats(
                name="Shreyas Iyer", team="Strikers", role="Batsman",
                credits=8.5, fantasy_points_avg=48.5, recent_form=[35, 50, 42, 60, 55],
                batting_average=35.1, bowling_average=0.0, opponent_record_points=42.0,
                risk_factor=0.2, is_available=True,
                additional_stats={"strike_rate": 132.8, "boundary_percentage": 11.5}
            ),
            PlayerStats(
                name="Yashasvi Jaiswal", team="Strikers", role="Batsman",
                credits=9.0, fantasy_points_avg=64.0, recent_form=[110, 45, 30, 85, 50],
                batting_average=42.8, bowling_average=0.0, opponent_record_points=60.0,
                risk_factor=0.4, is_available=True,
                additional_stats={"strike_rate": 155.6, "boundary_percentage": 20.4}
            ),
            PlayerStats(
                name="Rinku Singh", team="Strikers", role="Batsman",
                credits=8.0, fantasy_points_avg=38.0, recent_form=[25, 40, 15, 60, 50],
                batting_average=48.0, bowling_average=0.0, opponent_record_points=35.0,
                risk_factor=0.2, is_available=True,
                additional_stats={"strike_rate": 172.5, "boundary_percentage": 22.0}
            ),
                                     
            PlayerStats(
                name="Hardik Pandya", team="MC Queen", role="All-Rounder",
                credits=9.5, fantasy_points_avg=58.0, recent_form=[40, 55, 70, 50, 75],
                batting_average=33.5, bowling_average=28.2, opponent_record_points=56.0,
                risk_factor=0.3, is_available=True,
                additional_stats={"strike_rate": 140.5, "economy_rate": 8.2, "bowling_strike_rate": 20.5}
            ),
            PlayerStats(
                name="Ravindra Jadeja", team="MC Queen", role="All-Rounder",
                credits=9.0, fantasy_points_avg=55.5, recent_form=[30, 45, 60, 62, 80],
                batting_average=29.8, bowling_average=26.4, opponent_record_points=50.0,
                risk_factor=0.2, is_available=True,
                additional_stats={"strike_rate": 128.0, "economy_rate": 6.8, "bowling_strike_rate": 24.2}
            ),
            PlayerStats(
                name="Axar Patel", team="MC Queen", role="All-Rounder",
                credits=8.5, fantasy_points_avg=50.0, recent_form=[35, 48, 55, 42, 70],
                batting_average=28.1, bowling_average=27.0, opponent_record_points=45.0,
                risk_factor=0.2, is_available=True,
                additional_stats={"strike_rate": 132.0, "economy_rate": 7.1, "bowling_strike_rate": 22.0}
            ),
                                     
            PlayerStats(
                name="Axar Singh", team="Strikers", role="All-Rounder",
                credits=7.5, fantasy_points_avg=35.0, recent_form=[20, 30, 40, 35, 55],
                batting_average=22.0, bowling_average=32.0, opponent_record_points=32.0,
                risk_factor=0.3, is_available=True,
                additional_stats={"strike_rate": 120.0, "economy_rate": 8.0, "bowling_strike_rate": 28.0}
            ),
                                
            PlayerStats(
                name="Jasprit Bumrah", team="MC Queen", role="Bowler",
                credits=10.0, fantasy_points_avg=68.5, recent_form=[90, 50, 70, 65, 68],
                batting_average=10.2, bowling_average=18.4, opponent_record_points=65.0,
                risk_factor=0.1, is_available=True,
                additional_stats={"economy_rate": 6.4, "bowling_strike_rate": 16.5}
            ),
            PlayerStats(
                name="Mohammed Siraj", team="MC Queen", role="Bowler",
                credits=8.5, fantasy_points_avg=45.2, recent_form=[25, 40, 55, 60, 46],
                batting_average=8.0, bowling_average=24.5, opponent_record_points=40.0,
                risk_factor=0.4, is_available=True,
                additional_stats={"economy_rate": 8.1, "bowling_strike_rate": 19.8}
            ),
            PlayerStats(
                name="Kuldeep Yadav", team="MC Queen", role="Bowler",
                credits=9.0, fantasy_points_avg=54.0, recent_form=[60, 35, 75, 45, 55],
                batting_average=12.5, bowling_average=21.2, opponent_record_points=52.0,
                risk_factor=0.3, is_available=True,
                additional_stats={"economy_rate": 6.9, "bowling_strike_rate": 18.0}
            ),
                                
            PlayerStats(
                name="Arshdeep Singh", team="Strikers", role="Bowler",
                credits=8.5, fantasy_points_avg=49.0, recent_form=[40, 55, 60, 30, 60],
                batting_average=7.5, bowling_average=23.1, opponent_record_points=46.0,
                risk_factor=0.3, is_available=True,
                additional_stats={"economy_rate": 8.3, "bowling_strike_rate": 17.2}
            ),
            PlayerStats(
                name="Ravi Bishnoi", team="Strikers", role="Bowler",
                credits=8.0, fantasy_points_avg=42.5, recent_form=[35, 40, 55, 42, 40],
                batting_average=9.0, bowling_average=25.0, opponent_record_points=38.0,
                risk_factor=0.3, is_available=True,
                additional_stats={"economy_rate": 7.5, "bowling_strike_rate": 20.0}
            ),
            PlayerStats(
                name="Mohammed Shami", team="Strikers", role="Bowler",
                credits=9.0, fantasy_points_avg=60.0, recent_form=[80, 70, 50, 40, 60],
                batting_average=8.5, bowling_average=20.1, opponent_record_points=58.0,
                risk_factor=0.2, is_available=True,
                additional_stats={"economy_rate": 7.3, "bowling_strike_rate": 16.8}
            ),
            PlayerStats(
                name="Yuzvendra Chahal", team="Strikers", role="Bowler",
                credits=8.5, fantasy_points_avg=46.0, recent_form=[30, 45, 55, 60, 40],
                batting_average=6.5, bowling_average=22.8, opponent_record_points=44.0,
                risk_factor=0.4, is_available=True,
                additional_stats={"economy_rate": 7.9, "bowling_strike_rate": 18.8}
            ),
            PlayerStats(
                name="Prasidh Krishna", team="Strikers", role="Bowler",
                credits=7.5, fantasy_points_avg=32.0, recent_form=[10, 25, 40, 35, 50],
                batting_average=5.0, bowling_average=31.2, opponent_record_points=28.0,
                risk_factor=0.5, is_available=True,
                additional_stats={"economy_rate": 8.7, "bowling_strike_rate": 22.5}
            ),
            PlayerStats(
                name="Harshit Rana", team="Strikers", role="Bowler",
                credits=7.5, fantasy_points_avg=30.0, recent_form=[15, 30, 35, 20, 50],
                batting_average=10.0, bowling_average=29.5, opponent_record_points=25.0,
                risk_factor=0.4, is_available=True,
                additional_stats={"economy_rate": 8.4, "bowling_strike_rate": 21.0}
            )
        ]

    def get_player_stats(self, player_name: str) -> Optional[PlayerStats]:
        """Fetch statistics for a specific player by their name.

        Args:
            player_name: The exact or partial name of the player.
        """
        for p in self._players:
            if player_name.lower() in p.name.lower():
                return p
        return None

    def list_squad(self, team_name: str) -> List[PlayerStats]:
        """Fetch list of all players in a team's squad.

        Args:
            team_name: The team name (e.g. MC Queen, Strikers).
        """
        return [p for p in self._players if team_name.lower() in p.team.lower()]

    def list_all_players(self) -> List[PlayerStats]:
        """Returns all 22 pool players available."""
        return self._players

class InjuryService:
    def __init__(self):
                                       
        self._injuries = [
            InjuryReport(
                player_name="Mohammed Siraj",
                status="Doubtful",
                news_summary="Experienced side strain in netting yesterday. Passing fitness test before toss is critical.",
                alternative_pick="Arshdeep Singh"
            ),
            InjuryReport(
                player_name="Ravi Bishnoi",
                status="Injured",
                news_summary="Finger fracture. Confirmed out of squad for upcoming matches.",
                alternative_pick="Yuzvendra Chahal"
            ),
            InjuryReport(
                player_name="Prasidh Krishna",
                status="Doubtful",
                news_summary="Mild knee stiffness reported during warmups. Subject to fitness assessment.",
                alternative_pick="Harshit Rana"
            )
        ]
        self._player_service = PlayerService()

    def get_injury_updates(self, team_name: str) -> List[InjuryReport]:
        """Get injury reports related to players in the specific team.

        Args:
            team_name: The team name.
        """
        filtered_reports = []
        for injury in self._injuries:
            player = self._player_service.get_player_stats(injury.player_name)
            if player and team_name.lower() in player.team.lower():
                filtered_reports.append(injury)
        return filtered_reports

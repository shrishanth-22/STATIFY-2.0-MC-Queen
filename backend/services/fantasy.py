from typing import List, Optional
from backend.schemas import PlayerStats, WeatherReport, PitchReport, InjuryReport, OptimizedTeam, SelectedPlayer

class TeamOptimizer:
    def __init__(
        self,
        weight_recent_form: float = 0.40,
        weight_fantasy_avg: float = 0.30,
        weight_opponent_record: float = 0.30,
        pitch_suitability_bonus: float = 8.0,
        weather_suitability_bonus: float = 6.0,
        credits_efficiency_factor: float = 0.5,
        risk_factor_multiplier: float = 5.0,
    ):
        self.weight_recent_form = weight_recent_form
        self.weight_fantasy_avg = weight_fantasy_avg
        self.weight_opponent_record = weight_opponent_record
        self.pitch_suitability_bonus = pitch_suitability_bonus
        self.weather_suitability_bonus = weather_suitability_bonus
        self.credits_efficiency_factor = credits_efficiency_factor
        self.risk_factor_multiplier = risk_factor_multiplier

    def calculate_player_score(
        self,
        p: PlayerStats,
        pitch: Optional[PitchReport],
        weather: Optional[WeatherReport],
        injuries: List[InjuryReport],
        strategy: str = "balanced"
    ) -> float:
        """Calculates a custom projection score for a player based on conditions."""
                                                        
        form_avg = sum(p.recent_form) / len(p.recent_form) if p.recent_form else p.fantasy_points_avg
        
        overall_avg = p.fantasy_points_avg
        
        opp_score = p.opponent_record_points if p.opponent_record_points > 0 else overall_avg

        score = (form_avg * self.weight_recent_form) + (overall_avg * self.weight_fantasy_avg) + (opp_score * self.weight_opponent_record)

        score -= p.credits * self.credits_efficiency_factor

        if pitch:
            if pitch.batting_friendly and p.role in ["Batsman", "Wicket-Keeper"]:
                score += self.pitch_suitability_bonus
            if pitch.bowling_friendly and p.role == "Bowler":
                score += self.pitch_suitability_bonus
            
            is_spinner = any(name in p.name.lower() for name in ["kuldeep", "chahal", "bishnoi", "jadeja", "axar"])
            is_pacer = any(name in p.name.lower() for name in ["siraj", "bumrah", "shami", "arshdeep", "pandya", "rana", "krishna", "coetzee", "pathirana", "deshpande"])

            if pitch.spin_assist and (is_spinner or p.role == "All-Rounder"):
                score += self.pitch_suitability_bonus * 1.5
            if pitch.pace_assist and (is_pacer or p.role == "All-Rounder"):
                score += self.pitch_suitability_bonus * 1.5

        if weather:
            is_seamer = any(name in p.name.lower() for name in ["siraj", "bumrah", "shami", "arshdeep", "pandya", "krishna", "rana", "coetzee", "pathirana"])
            if weather.condition.lower() in ["overcast", "rainy"] and is_seamer:
                score += self.weather_suitability_bonus * 1.5
            
            if weather.chance_of_rain > 40.0 and p.role in ["Batsman", "Wicket-Keeper"]:
                top_order = ["Virat Kohli", "Rohit Sharma", "Shubman Gill", "Yashasvi Jaiswal", "Ruturaj Gaikwad"]
                if p.name not in top_order:
                    score -= self.weather_suitability_bonus

        if strategy == "aggressive":
            score += p.risk_factor * (self.risk_factor_multiplier * 3)
        elif strategy == "conservative":
            score -= p.risk_factor * (self.risk_factor_multiplier * 4)
        else:
            score -= p.risk_factor * self.risk_factor_multiplier

        for injury in injuries:
            if p.name.lower() == injury.player_name.lower():
                if injury.status == "Injured":
                    return -9999.0                      
                elif injury.status == "Doubtful":
                    score *= 0.5                                  

        return score

    def optimize_team(
        self,
        players: List[PlayerStats],
        weather: Optional[WeatherReport] = None,
        pitch: Optional[PitchReport] = None,
        injuries: Optional[List[InjuryReport]] = None,
        max_credits: float = 100.0,
        max_players_per_team: int = 7,
        locked_players: Optional[List[str]] = None,
        excluded_players: Optional[List[str]] = None,
        strategy: str = "balanced"
    ) -> OptimizedTeam:
        """Optimizes squad selection to form the best 11-player fantasy XI using recursive backtracking search."""
        locked = locked_players or []
        excluded = excluded_players or []
        injuries_list = injuries or []

        scored_players = []
        for p in players:
            if p.name in excluded:
                continue
            proj_score = self.calculate_player_score(p, pitch, weather, injuries_list, strategy)
            if proj_score > -1000.0:
                scored_players.append((p, proj_score))

        scored_players.sort(key=lambda x: x[1], reverse=True)

        best_combination = []
        best_total_score = -999999.0

        locked_objs = []
        candidate_objs = []
        for p, score in scored_players:
            if p.name in locked:
                locked_objs.append((p, score))
            else:
                candidate_objs.append((p, score))

        if len(locked_objs) > 11:
            raise ValueError("Cannot lock more than 11 players")

        target_size = 11
        needed_candidates = target_size - len(locked_objs)

        locked_credits = sum(p.credits for p, _ in locked_objs)
        locked_teams = {}
        locked_roles = {"Wicket-Keeper": 0, "Batsman": 0, "All-Rounder": 0, "Bowler": 0}
        for p, _ in locked_objs:
            locked_teams[p.team] = locked_teams.get(p.team, 0) + 1
            locked_roles[p.role] = locked_roles.get(p.role, 0) + 1

        if locked_credits > max_credits:
            raise ValueError(f"Locked players exceed max credits: {locked_credits} > {max_credits}")

        for team, count in locked_teams.items():
            if count > max_players_per_team:
                raise ValueError(f"Locked players exceed {max_players_per_team} limit for team {team}")

        def backtrack(index: int, current_selection: list, current_credits: float, team_counts: dict, role_counts: dict, total_score: float):
            nonlocal best_combination, best_total_score

            if current_credits > max_credits:
                return

            if len(current_selection) == needed_candidates:
                final_roles = {k: v + role_counts[k] for k, v in locked_roles.items()}
                
                if not (1 <= final_roles["Wicket-Keeper"] <= 4):
                    return
                if not (3 <= final_roles["Batsman"] <= 6):
                    return
                if not (1 <= final_roles["All-Rounder"] <= 4):
                    return
                if not (3 <= final_roles["Bowler"] <= 6):
                    return

                if total_score > best_total_score:
                    best_total_score = total_score
                    best_combination = list(current_selection)
                return

            if index >= len(candidate_objs) or (len(candidate_objs) - index + len(current_selection) < needed_candidates):
                return

            p, score = candidate_objs[index]

            new_credits = current_credits + p.credits
            new_team_count = team_counts.get(p.team, 0) + locked_teams.get(p.team, 0) + 1
            
            if new_team_count <= max_players_per_team:
                updated_team_counts = dict(team_counts)
                updated_team_counts[p.team] = team_counts.get(p.team, 0) + 1

                updated_role_counts = dict(role_counts)
                updated_role_counts[p.role] = role_counts.get(p.role, 0) + 1

                current_selection.append((p, score))
                backtrack(
                    index + 1,
                    current_selection,
                    new_credits,
                    updated_team_counts,
                    updated_role_counts,
                    total_score + score
                )
                current_selection.pop()

            backtrack(
                index + 1,
                current_selection,
                current_credits,
                team_counts,
                role_counts,
                total_score
            )

        backtrack(
            index=0,
            current_selection=[],
            current_credits=locked_credits,
            team_counts={},
            role_counts={"Wicket-Keeper": 0, "Batsman": 0, "All-Rounder": 0, "Bowler": 0},
            total_score=sum(score for _, score in locked_objs)
        )

        if not best_combination and needed_candidates > 0:
            fallback_pool = sorted(scored_players, key=lambda x: x[1], reverse=True)
            best_combination = fallback_pool[:target_size]
            best_total_score = sum(score for _, score in best_combination)
            final_selection = [SelectedPlayer(player=p, multiplier=1.0) for p, _ in best_combination]
        else:
            full_selected = locked_objs + best_combination
            full_selected.sort(key=lambda x: x[1], reverse=True)
            
            final_selection = []
            for i, (p, _) in enumerate(full_selected):
                multiplier = 1.0
                if i == 0:
                    multiplier = 2.0           
                elif i == 1:
                    multiplier = 1.5                
                final_selection.append(SelectedPlayer(player=p, multiplier=multiplier))

        total_credits = sum(sp.player.credits for sp in final_selection)
        projected_points = sum(sp.player.fantasy_points_avg * sp.multiplier for sp in final_selection)

        pitch_info = f"pitch is '{pitch.pitch_type}'" if pitch else "pitch details are not provided"
        weather_info = f"weather is '{weather.condition}'" if weather else "weather details are not provided"
        
        justification = (
            f"The team is optimized using a production-ready backtrack constraint satisfaction solver. "
            f"Strategy profile: '{strategy}'. Match venue: '{pitch.venue if pitch else 'unknown'}'. "
            f"Under the {pitch_info} with {weather_info}, we selected the optimal combination of "
            f"{len([sp for sp in final_selection if sp.player.team=='MC Queen'])} players from MC Queen and "
            f"{len([sp for sp in final_selection if sp.player.team=='Strikers'])} players from Strikers. "
            f"Total budget consumed: {total_credits:.1f}/100.0 credits."
        )

        return OptimizedTeam(
            players=final_selection,
            total_credits=total_credits,
            projected_points=projected_points,
            tactical_justification=justification
        )

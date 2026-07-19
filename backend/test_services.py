import unittest
from backend.services.player_stats import PlayerService, InjuryService
from backend.services.weather import WeatherService
from backend.services.venue import PitchService
from backend.services.fantasy import TeamOptimizer

class TestCricketMindServices(unittest.TestCase):
    def setUp(self):
        self.player_service = PlayerService()
        self.weather_service = WeatherService()
        self.pitch_service = PitchService()
        self.injury_service = InjuryService()
        self.optimizer = TeamOptimizer()

    def test_player_service(self):
        """Verifies that all 22 squad players are successfully loaded with correct roles and stats."""
        players = self.player_service.list_all_players()
        self.assertEqual(len(players), 22)
        
        pant = self.player_service.get_player_stats("Rishabh Pant")
        self.assertIsNotNone(pant)
        self.assertEqual(pant.role, "Wicket-Keeper")
        self.assertEqual(pant.team, "MC Queen")
        self.assertIn("strike_rate", pant.additional_stats)
        self.assertEqual(pant.additional_stats["strike_rate"], 138.5)

    def test_weather_service(self):
        """Verifies weather forecasts mapping logic for specific stadiums."""
        w_chinnaswamy = self.weather_service.get_weather_report("M. Chinnaswamy Stadium")
        self.assertEqual(w_chinnaswamy.condition, "Overcast")
        self.assertEqual(w_chinnaswamy.humidity_percentage, 75.0)

        w_wankhede = self.weather_service.get_weather_report("Wankhede Stadium")
        self.assertEqual(w_wankhede.condition, "Humid")
        self.assertEqual(w_wankhede.humidity_percentage, 80.0)

        w_default = self.weather_service.get_weather_report("Unknown Stadium")
        self.assertEqual(w_default.condition, "Sunny")

    def test_pitch_service(self):
        """Verifies pitch reports and recommendations for major venues."""
        p_chepauk = self.pitch_service.get_pitch_report("MA Chidambaram Stadium")
        self.assertEqual(p_chepauk.pitch_type, "Dusty")
        self.assertTrue(p_chepauk.spin_assist)
        self.assertFalse(p_chepauk.pace_assist)

        p_eden = self.pitch_service.get_pitch_report("Eden Gardens")
        self.assertEqual(p_eden.pitch_type, "Green")
        self.assertTrue(p_eden.pace_assist)

    def test_injury_service(self):
        """Verifies dynamic injury updates filtering based on team mappings."""
        mc_queen_injuries = self.injury_service.get_injury_updates("MC Queen")
        self.assertEqual(len(mc_queen_injuries), 1)
        self.assertEqual(mc_queen_injuries[0].player_name, "Mohammed Siraj")
        self.assertEqual(mc_queen_injuries[0].status, "Doubtful")

        strikers_injuries = self.injury_service.get_injury_updates("Strikers")
        self.assertEqual(len(strikers_injuries), 2)
        names = [i.player_name for i in strikers_injuries]
        self.assertIn("Ravi Bishnoi", names)
        self.assertIn("Prasidh Krishna", names)

    def test_optimizer_scoring_weights(self):
        """Verifies constructor parameters configuration for weighted optimization scoring."""
        custom_opt = TeamOptimizer(
            weight_recent_form=0.50,
            weight_fantasy_avg=0.25,
            weight_opponent_record=0.25,
            pitch_suitability_bonus=10.0,
            weather_suitability_bonus=5.0,
            credits_efficiency_factor=0.6,
            risk_factor_multiplier=8.0
        )
        self.assertEqual(custom_opt.weight_recent_form, 0.50)
        self.assertEqual(custom_opt.weight_fantasy_avg, 0.25)
        self.assertEqual(custom_opt.weight_opponent_record, 0.25)
        self.assertEqual(custom_opt.pitch_suitability_bonus, 10.0)
        self.assertEqual(custom_opt.weather_suitability_bonus, 5.0)
        self.assertEqual(custom_opt.credits_efficiency_factor, 0.6)
        self.assertEqual(custom_opt.risk_factor_multiplier, 8.0)

    def test_optimizer_constraints(self):
        """Verifies the backtracking algorithm satisfies budget, roles and locks/exclusions constraints."""
        players = self.player_service.list_all_players()
        venue = "Wankhede Stadium"
        pitch = self.pitch_service.get_pitch_report(venue)
        weather = self.weather_service.get_weather_report(venue)
        injuries = self.injury_service.get_injury_updates("MC Queen") + self.injury_service.get_injury_updates("Strikers")

        team = self.optimizer.optimize_team(
            players=players,
            weather=weather,
            pitch=pitch,
            injuries=injuries,
            max_credits=100.0,
            locked_players=["Axar Singh"],
            excluded_players=["Virat Kohli"]
        )

        self.assertEqual(len(team.players), 11)
        self.assertTrue(team.total_credits <= 100.0)
        
        selected_names = [p.player.name for p in team.players]
        self.assertIn("Axar Singh", selected_names)
        self.assertNotIn("Virat Kohli", selected_names)

        roles = [p.player.role for p in team.players]
        self.assertTrue(1 <= roles.count("Wicket-Keeper") <= 4)
        self.assertTrue(3 <= roles.count("Batsman") <= 6)
        self.assertTrue(1 <= roles.count("All-Rounder") <= 4)
        self.assertTrue(3 <= roles.count("Bowler") <= 6)

if __name__ == "__main__":
    unittest.main()

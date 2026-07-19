import axios from 'axios';

export interface PlayerStats {
  name: string;
  team: string;
  role: string;
  credits: number;
  fantasy_points_avg: number;
  recent_form: number[];
  batting_average: number;
  bowling_average: number;
  opponent_record_points: number;
  risk_factor: number;
  is_available: boolean;
  additional_stats?: Record<string, any>;
}

export interface WeatherReport {
  venue: string;
  temperature_celsius: number;
  humidity_percentage: number;
  condition: string;
  chance_of_rain: number;
  wind_kph: number;
  impact_analysis: string;
}

export interface PitchReport {
  venue: string;
  pitch_type: string;
  avg_first_innings_score: number;
  spin_assist: boolean;
  pace_assist: boolean;
  batting_friendly: boolean;
  bowling_friendly: boolean;
  recommendations: string[];
}

export interface InjuryReport {
  player_name: string;
  status: string;
  news_summary: string;
  alternative_pick?: string;
}

export interface SelectedPlayer {
  player: PlayerStats;
  multiplier: number;
}

export interface OptimizedTeam {
  players: SelectedPlayer[];
  total_credits: number;
  projected_points: number;
  tactical_justification: string;
}

export interface OptimizeRequest {
  players: PlayerStats[];
  weather?: WeatherReport | null;
  pitch?: PitchReport | null;
  injuries?: InjuryReport[];
  max_credits: number;
  max_players_per_team: number;
  locked_players: string[];
  excluded_players: string[];
  strategy: string;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export async function fetchSquad(teamName: string): Promise<PlayerStats[]> {
  const res = await axios.get<PlayerStats[]>(`${API_BASE_URL}/api/squad/${encodeURIComponent(teamName)}`);
  return res.data;
}

export async function fetchWeather(venue: string): Promise<WeatherReport> {
  const res = await axios.get<WeatherReport>(`${API_BASE_URL}/api/weather/${encodeURIComponent(venue)}`);
  return res.data;
}

export async function fetchPitch(venue: string): Promise<PitchReport> {
  const res = await axios.get<PitchReport>(`${API_BASE_URL}/api/pitch/${encodeURIComponent(venue)}`);
  return res.data;
}

export async function fetchInjuries(teamName: string): Promise<InjuryReport[]> {
  const res = await axios.get<InjuryReport[]>(`${API_BASE_URL}/api/injuries/${encodeURIComponent(teamName)}`);
  return res.data;
}

export async function optimizeTeam(data: OptimizeRequest): Promise<OptimizedTeam> {
  const res = await axios.post<OptimizedTeam>(`${API_BASE_URL}/api/optimize`, data);
  return res.data;
}

export async function* streamChat(
  message: string,
  conversationId?: string | null
): AsyncGenerator<{ type: 'id' | 'text'; content: string }, void, unknown> {
  const res = await fetch(`${API_BASE_URL}/api/chat/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, conversation_id: conversationId }),
  });

  if (!res.ok) {
    const err = new Error('Streaming request failed');
    (err as any).status = res.status;
    throw err;
  }

  const reader = res.body?.getReader();
  if (!reader) {
    throw new Error('Readable stream not supported');
  }

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('__CONVERSATION_ID__:')) {
        const id = line.replace('__CONVERSATION_ID__:', '').trim();
        yield { type: 'id', content: id };
      } else if (line.trim() !== '') {
        yield { type: 'text', content: line };
      }
    }
  }

  if (buffer.trim() !== '') {
    yield { type: 'text', content: buffer };
  }
}

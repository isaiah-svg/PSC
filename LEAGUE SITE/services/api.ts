
import { ApiResponse, League, Team, SportEvent, LiveScore, Player } from '../types';

const BASE_URL = 'https://www.thesportsdb.com/api/v2/json';
// Default to '3' for testing if no key is provided. The spec says apiKeyAuth but doesn't define the key.
const API_KEY = '3'; 

async function fetchFromApi<T>(endpoint: string): Promise<T> {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      headers: {
        'X-API-KEY': API_KEY
      }
    });
    if (!response.ok) throw new Error('API request failed');
    return await response.json();
  } catch (error) {
    console.error('Fetch Error:', error);
    return {} as T;
  }
}

export const SportsApi = {
  searchLeagues: (name: string) => 
    fetchFromApi<ApiResponse<League>>(`/search/league/${name.replace(/\s+/g, '_')}`),
  
  searchTeams: (name: string) => 
    fetchFromApi<ApiResponse<Team>>(`/search/team/${name.replace(/\s+/g, '_')}`),

  getLeagueDetails: (id: string) => 
    fetchFromApi<ApiResponse<League>>(`/lookup/league/${id}`),

  getTeamDetails: (id: string) => 
    fetchFromApi<ApiResponse<Team>>(`/lookup/team/${id}`),

  getTeamsInLeague: (id: string) => 
    fetchFromApi<ApiResponse<Team>>(`/list/teams/${id}`),

  getLeagueScheduleNext: (id: string) => 
    fetchFromApi<ApiResponse<SportEvent>>(`/schedule/next/league/${id}`),

  getLeagueSchedulePrevious: (id: string) => 
    fetchFromApi<ApiResponse<SportEvent>>(`/schedule/previous/league/${id}`),

  getTeamScheduleNext: (id: string) => 
    fetchFromApi<ApiResponse<SportEvent>>(`/schedule/next/team/${id}`),

  getTeamSchedulePrevious: (id: string) => 
    fetchFromApi<ApiResponse<SportEvent>>(`/schedule/previous/team/${id}`),

  getLiveScores: (sport: string = 'soccer') => 
    fetchFromApi<ApiResponse<LiveScore>>(`/livescore/${sport}`),

  getAllSports: () => 
    fetchFromApi<ApiResponse<{strSport: string, strSportThumb: string}>>('/all/sports'),

  getAllLeagues: () => 
    fetchFromApi<ApiResponse<League>>('/all/leagues'),

  getTeamPlayers: (teamId: string) =>
    fetchFromApi<ApiResponse<Player>>(`/list/players/${teamId}`),

  getPlayerDetails: (playerId: string) =>
    fetchFromApi<ApiResponse<Player>>(`/lookup/player/${playerId}`),
};

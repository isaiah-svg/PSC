
import { League, Team, SportEvent } from '../types';

export const CUSTOM_DIVISIONS: League[] = [
  {
    idLeague: 'custom_1',
    strLeague: 'Elite Corporate League',
    strSport: 'Soccer',
    strBadge: 'https://www.thesportsdb.com/images/media/league/badge/gasy9d1737743125.png',
    strCountry: 'Internal',
    strCurrentSeason: '2025',
    strDescriptionEN: 'The premier internal corporate sports division for our organization.',
    isCustom: true
  }
];

export const CUSTOM_TEAMS: Record<string, Team[]> = {
  'custom_1': [
    {
      idTeam: 'ct_1',
      strTeam: 'Engineering Titans',
      strBadge: 'https://www.thesportsdb.com/images/media/team/badge/uyhbfe1612467038.png',
      strLeague: 'Elite Corporate League',
      idLeague: 'custom_1',
      strCountry: 'Internal'
    },
    {
      idTeam: 'ct_2',
      strTeam: 'Marketing Mavericks',
      strBadge: 'https://r2.thesportsdb.com/images/media/team/badge/vwpvry1467462651.png',
      strLeague: 'Elite Corporate League',
      idLeague: 'custom_1',
      strCountry: 'Internal'
    },
    {
      idTeam: 'ct_3',
      strTeam: 'Design Wizards',
      strBadge: 'https://r2.thesportsdb.com/images/media/team/badge/yvwvtu1448813215.png',
      strLeague: 'Elite Corporate League',
      idLeague: 'custom_1',
      strCountry: 'Internal'
    }
  ]
};

export const CUSTOM_SCHEDULES: Record<string, SportEvent[]> = {
  'custom_1': [
    {
      idEvent: 'ce_1',
      strEvent: 'Titans vs Mavericks',
      strFilename: 'Corporate Match 1',
      idLeague: 'custom_1',
      strLeague: 'Elite Corporate League',
      dateEvent: '2025-06-15',
      strTime: '18:00:00',
      strHomeTeam: 'Engineering Titans',
      strAwayTeam: 'Marketing Mavericks',
      idHomeTeam: 'ct_1',
      idAwayTeam: 'ct_2',
      intHomeScore: '3',
      intAwayScore: '1',
      strStatus: 'Match Finished',
      strHomeTeamBadge: 'https://www.thesportsdb.com/images/media/team/badge/uyhbfe1612467038.png',
      strAwayTeamBadge: 'https://r2.thesportsdb.com/images/media/team/badge/vwpvry1467462651.png'
    },
    {
      idEvent: 'ce_2',
      strEvent: 'Wizards vs Titans',
      strFilename: 'Corporate Match 2',
      idLeague: 'custom_1',
      strLeague: 'Elite Corporate League',
      dateEvent: '2025-06-22',
      strTime: '19:00:00',
      strHomeTeam: 'Design Wizards',
      strAwayTeam: 'Engineering Titans',
      idHomeTeam: 'ct_3',
      idAwayTeam: 'ct_1',
      intHomeScore: null,
      intAwayScore: null,
      strStatus: 'Not Started',
      strHomeTeamBadge: 'https://r2.thesportsdb.com/images/media/team/badge/yvwvtu1448813215.png',
      strAwayTeamBadge: 'https://www.thesportsdb.com/images/media/team/badge/uyhbfe1612467038.png'
    }
  ]
};

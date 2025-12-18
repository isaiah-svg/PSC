export interface League {
    idLeague: string;
    strLeague: string;
    strSport: string;
    strBadge: string;
    strCountry: string;
    strCurrentSeason: string;
    strDescriptionEN ? : string;
    strBanner ? : string;
    strLogo ? : string;
    strPoster ? : string;
    isCustom ? : boolean; // Flag for custom divisions
}

export interface Team {
    idTeam: string;
    strTeam: string;
    strTeamShort ? : string;
    strBadge: string;
    strLeague: string;
    idLeague: string;
    strCountry: string;
    strStadium ? : string;
    strDescriptionEN ? : string;
    strBanner ? : string;
    strEquipment ? : string;
}

export interface Player {
    idPlayer: string;
    strPlayer: string;
    strTeam: string;
    strThumb: string;
    strPosition: string;
    dateBorn: string;
    strNationality: string;
    strDescriptionEN ? : string;
}

export interface SportEvent {
    idEvent: string;
    strEvent: string;
    strFilename: string;
    idLeague: string;
    strLeague: string;
    dateEvent: string;
    strTime: string;
    strHomeTeam: string;
    strAwayTeam: string;
    intHomeScore: string | null;
    intAwayScore: string | null;
    strStatus: string;
    strThumb ? : string;
    idHomeTeam: string;
    idAwayTeam: string;
    strHomeTeamBadge ? : string;
    strAwayTeamBadge ? : string;
    strVideo ? : string;
}

export interface LiveScore {
    idLiveScore: string;
    strSport: string;
    strLeague: string;
    strHomeTeam: string;
    strAwayTeam: string;
    intHomeScore: string;
    intAwayScore: string;
    strStatus: string;
    strProgress: string;
    strHomeTeamBadge: string;
    strAwayTeamBadge: string;
}

export interface ApiResponse < T > {
    all ? : T[];
    lookup ? : T[];
    search ? : T[];
    list ? : T[];
    schedule ? : T[];
    livescore ? : T[];
}
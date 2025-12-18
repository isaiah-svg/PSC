
import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { SportsApi } from './services/api';
import { League, Team, SportEvent, LiveScore, Player } from './types';
import { EventCard } from './components/EventCard';
import { getMatchAnalysis, getTeamInsight } from './services/geminiService';
import { CUSTOM_DIVISIONS, CUSTOM_TEAMS, CUSTOM_SCHEDULES } from './data/customData';

type Page = 'home' | 'leagues' | 'leagueDetail' | 'teamDetail' | 'livescores' | 'playerDetail';
type Tab = 'overview' | 'teams' | 'schedules';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [scheduleFilter, setScheduleFilter] = useState<string>('all');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ leagues: League[], teams: Team[] }>({ leagues: [], teams: [] });
  const [featuredLeagues, setFeaturedLeagues] = useState<League[]>([]);
  const [liveScores, setLiveScores] = useState<LiveScore[]>([]);
  const [selectedLeague, setSelectedLeague] = useState<League | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [leagueTeams, setLeagueTeams] = useState<Team[]>([]);
  const [nextMatches, setNextMatches] = useState<SportEvent[]>([]);
  const [prevMatches, setPrevMatches] = useState<SportEvent[]>([]);
  const [teamPlayers, setTeamPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  // Initialize data
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      const [leaguesRes, scoresRes] = await Promise.all([
        SportsApi.getAllLeagues(),
        SportsApi.getLiveScores()
      ]);
      // Combine API leagues with custom ones
      setFeaturedLeagues([...CUSTOM_DIVISIONS, ...(leaguesRes.all?.slice(0, 9) || [])]);
      setLiveScores(scoresRes.livescore?.slice(0, 8) || []);
      setLoading(false);
    };
    init();
  }, []);

  // Debounced Search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults({ leagues: [], teams: [] });
      return;
    }

    const timer = setTimeout(async () => {
      const [leaguesRes, teamsRes] = await Promise.all([
        SportsApi.searchLeagues(searchQuery),
        SportsApi.searchTeams(searchQuery)
      ]);
      setSearchResults({
        leagues: leaguesRes.search || [],
        teams: teamsRes.search || []
      });
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleLeagueClick = async (id: string) => {
    setLoading(true);
    setCurrentPage('leagueDetail');
    setActiveTab('overview');
    setScheduleFilter('all');

    const customLeague = CUSTOM_DIVISIONS.find(l => l.idLeague === id);
    if (customLeague) {
      setSelectedLeague(customLeague);
      setLeagueTeams(CUSTOM_TEAMS[id] || []);
      const allSchedules = CUSTOM_SCHEDULES[id] || [];
      setNextMatches(allSchedules.filter(s => s.intHomeScore === null));
      setPrevMatches(allSchedules.filter(s => s.intHomeScore !== null));
    } else {
      const [details, teams, next, prev] = await Promise.all([
        SportsApi.getLeagueDetails(id),
        SportsApi.getTeamsInLeague(id),
        SportsApi.getLeagueScheduleNext(id),
        SportsApi.getLeagueSchedulePrevious(id)
      ]);
      setSelectedLeague(details.lookup?.[0] || null);
      setLeagueTeams(teams.list || []);
      setNextMatches(next.schedule || []);
      setPrevMatches(prev.schedule || []);
    }
    setLoading(false);
  };

  const handleTeamClick = async (id: string) => {
    setLoading(true);
    setCurrentPage('teamDetail');
    setAiInsight(null);
    
    // Check custom teams first
    let team: Team | null = null;
    for (const list of Object.values(CUSTOM_TEAMS)) {
      const found = list.find(t => t.idTeam === id);
      if (found) { team = found; break; }
    }

    if (team) {
      setSelectedTeam(team);
      setTeamPlayers([]); // Custom teams don't have players yet in mock
      setNextMatches([]);
      setPrevMatches([]);
    } else {
      const [details, players, next, prev] = await Promise.all([
        SportsApi.getTeamDetails(id),
        SportsApi.getTeamPlayers(id),
        SportsApi.getTeamScheduleNext(id),
        SportsApi.getTeamSchedulePrevious(id)
      ]);
      team = details.lookup?.[0] || null;
      setSelectedTeam(team);
      setTeamPlayers(players.list || []);
      setNextMatches(next.schedule || []);
      setPrevMatches(prev.schedule || []);
    }
    
    if (team) {
      const insight = await getTeamInsight(team.strTeam, team.strDescriptionEN || '');
      setAiInsight(insight);
    }
    
    setLoading(false);
  };

  const handlePlayerClick = async (id: string) => {
    setLoading(true);
    setCurrentPage('playerDetail');
    const details = await SportsApi.getPlayerDetails(id);
    setSelectedPlayer(details.lookup?.[0] || null);
    setLoading(false);
  };

  const generateAnalysis = async (event: SportEvent) => {
    setAiAnalysis("Analyzing match with Elite AI...");
    const analysis = await getMatchAnalysis(event.strEvent, event.strHomeTeam, event.strAwayTeam);
    setAiAnalysis(analysis);
  };

  // Filtered schedule logic
  const filteredMatches = useMemo(() => {
    const all = [...prevMatches, ...nextMatches];
    if (scheduleFilter === 'all') return all;
    return all.filter(m => m.idHomeTeam === scheduleFilter || m.idAwayTeam === scheduleFilter);
  }, [scheduleFilter, prevMatches, nextMatches]);

  return (
    <div className="min-h-screen pb-20">
      <Navbar onSearch={setSearchQuery} onNavigate={setCurrentPage} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading && (
          <div className="fixed inset-0 bg-white/60 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4 font-bold text-slate-700">Loading Elite Data...</p>
            </div>
          </div>
        )}

        {/* Search Results */}
        {searchQuery && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Search Results for "{searchQuery}"</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {searchResults.leagues.map(league => (
                <div key={league.idLeague} onClick={() => handleLeagueClick(league.idLeague)} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center cursor-pointer hover:border-blue-500 transition-colors">
                  <img src={league.strBadge} alt="" className="w-12 h-12 mr-4" />
                  <div>
                    <h3 className="font-bold">{league.strLeague}</h3>
                    <p className="text-xs text-slate-500">{league.strSport} • {league.strCountry}</p>
                  </div>
                </div>
              ))}
              {searchResults.teams.map(team => (
                <div key={team.idTeam} onClick={() => handleTeamClick(team.idTeam)} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex items-center cursor-pointer hover:border-blue-500 transition-colors">
                  <img src={team.strBadge} alt="" className="w-12 h-12 mr-4" />
                  <div>
                    <h3 className="font-bold">{team.strTeam}</h3>
                    <p className="text-xs text-slate-500">{team.strLeague} • {team.strCountry}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Home Page */}
        {currentPage === 'home' && !searchQuery && (
          <div className="space-y-12 animate-in fade-in duration-500">
            <section className="relative h-64 rounded-3xl overflow-hidden bg-slate-900 text-white flex items-center px-12">
              <img src="https://picsum.photos/seed/sports/1200/400" className="absolute inset-0 w-full h-full object-cover opacity-40" alt="hero" />
              <div className="relative z-10 max-w-lg">
                <h1 className="text-4xl font-extrabold mb-4 leading-tight">Your Ultimate Destination for Global Sports</h1>
                <p className="text-slate-300 text-sm">Live scores, team analytics, and custom divisions for over 500 leagues.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-bold mb-6">Active Divisions</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {featuredLeagues.map(league => (
                  <div key={league.idLeague} onClick={() => handleLeagueClick(league.idLeague)} className={`bg-white p-6 rounded-2xl shadow-sm border ${league.isCustom ? 'border-blue-400 bg-blue-50/30' : 'border-slate-200'} flex flex-col items-center cursor-pointer hover:shadow-md hover:border-blue-500 transition-all group relative`}>
                    {league.isCustom && <span className="absolute top-2 right-2 bg-blue-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full uppercase">Custom</span>}
                    <img src={league.strBadge} alt={league.strLeague} className="w-20 h-20 object-contain mb-4 group-hover:scale-110 transition-transform" />
                    <h3 className="font-bold text-center text-sm">{league.strLeague}</h3>
                    <p className="text-[10px] text-slate-500 mt-1 uppercase font-semibold">{league.strSport}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* League/Division Detail with Tabs */}
        {currentPage === 'leagueDetail' && selectedLeague && (
          <div className="animate-in slide-in-from-bottom-4 duration-500 space-y-8">
            <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white p-8 md:p-12">
               <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
                  <img src={selectedLeague.strBadge} className="w-32 h-32 md:w-48 md:h-48 drop-shadow-2xl" alt="" />
                  <div className="flex-1 text-center md:text-left">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
                      <span className="px-3 py-1 bg-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest">{selectedLeague.strSport}</span>
                      <span className="px-3 py-1 bg-slate-800 rounded-full text-[10px] font-black uppercase tracking-widest">{selectedLeague.strCountry}</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black mb-4 uppercase tracking-tighter">{selectedLeague.strLeague}</h1>
                    <p className="text-slate-300 text-sm max-w-3xl line-clamp-2">{selectedLeague.strDescriptionEN}</p>
                  </div>
               </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex space-x-8 border-b border-slate-200">
               {(['overview', 'teams', 'schedules'] as Tab[]).map((tab) => (
                 <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-4 text-sm font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
                 >
                   {tab}
                 </button>
               ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-8">
                  <section>
                    <h2 className="text-xl font-bold mb-4">Latest Results</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {prevMatches.slice(0, 4).map(match => <EventCard key={match.idEvent} event={match} />)}
                    </div>
                  </section>
                </div>
                <div>
                   <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                      <h2 className="text-lg font-bold mb-4">Division Info</h2>
                      <ul className="space-y-4 text-sm">
                        <li className="flex justify-between"><span className="text-slate-500">Season</span> <span className="font-bold">{selectedLeague.strCurrentSeason}</span></li>
                        <li className="flex justify-between"><span className="text-slate-500">Total Teams</span> <span className="font-bold">{leagueTeams.length}</span></li>
                        <li className="flex justify-between"><span className="text-slate-500">Type</span> <span className="font-bold">{selectedLeague.isCustom ? 'Manual' : 'Official'}</span></li>
                      </ul>
                   </section>
                </div>
              </div>
            )}

            {activeTab === 'teams' && (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                {leagueTeams.map(team => (
                  <div key={team.idTeam} onClick={() => handleTeamClick(team.idTeam)} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center cursor-pointer hover:border-blue-500 transition-all">
                    <img src={team.strBadge} alt="" className="w-16 h-16 object-contain mb-4" />
                    <span className="text-xs font-bold text-center uppercase tracking-tighter">{team.strTeam}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'schedules' && (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                   <div>
                      <h2 className="text-xl font-bold">Division Schedule</h2>
                      <p className="text-xs text-slate-500 font-medium">All recorded matches for the current season.</p>
                   </div>
                   <div className="flex items-center gap-3">
                      <label className="text-xs font-black uppercase text-slate-400">Filter By Team:</label>
                      <select 
                        value={scheduleFilter}
                        onChange={(e) => setScheduleFilter(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                      >
                        <option value="all">Show All Teams</option>
                        {leagueTeams.map(t => <option key={t.idTeam} value={t.idTeam}>{t.strTeam}</option>)}
                      </select>
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredMatches.length > 0 ? (
                    filteredMatches.map(match => (
                      <EventCard key={match.idEvent} event={match} onClick={() => generateAnalysis(match)} />
                    ))
                  ) : (
                    <div className="col-span-full py-20 text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                      <p className="text-slate-400 font-bold uppercase tracking-widest">No matches found for selected criteria</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Existing TeamDetail, Livescores, PlayerDetail logic... */}
        {currentPage === 'teamDetail' && selectedTeam && (
           <div className="animate-in slide-in-from-bottom-4 duration-500 space-y-12">
             <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white h-80 flex flex-col justify-end p-8 md:p-12">
               {selectedTeam.strBanner ? (
                 <img src={selectedTeam.strBanner} className="absolute inset-0 w-full h-full object-cover opacity-40" alt="" />
               ) : (
                 <img src="https://picsum.photos/seed/stadium/1200/400" className="absolute inset-0 w-full h-full object-cover opacity-20" alt="" />
               )}
               <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent"></div>
               <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                  <img src={selectedTeam.strBadge} className="w-32 h-32 md:w-48 md:h-48 drop-shadow-2xl" alt="" />
                  <div className="flex-1 text-center md:text-left">
                    <h1 className="text-5xl md:text-7xl font-black mb-2 tracking-tighter uppercase">{selectedTeam.strTeam}</h1>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                      <span className="text-lg font-semibold text-blue-400">{selectedTeam.strLeague}</span>
                    </div>
                  </div>
               </div>
             </div>
             {aiInsight && (
                <section className="bg-blue-600 rounded-3xl p-8 text-white">
                  <h2 className="text-xl font-bold mb-4 uppercase">Elite AI Team Profile</h2>
                  <div dangerouslySetInnerHTML={{ __html: aiInsight.replace(/\n/g, '<br/>') }} />
                </section>
             )}
           </div>
        )}
        
        {/* Livescores placeholder for context */}
        {currentPage === 'livescores' && (
          <div className="animate-in fade-in duration-500">
             <h1 className="text-4xl font-black mb-8">Live Match Centre</h1>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {liveScores.map(score => (
                  <div key={score.idLiveScore} className="bg-white p-6 rounded-2xl shadow-md border-l-4 border-red-500">
                    <div className="flex justify-between mb-4"><span className="text-[10px] font-bold text-slate-400">{score.strLeague}</span><span className="text-red-500 text-[10px] font-black">{score.strStatus}</span></div>
                    <div className="flex items-center justify-between mb-2"><span>{score.strHomeTeam}</span><span className="font-black">{score.intHomeScore}</span></div>
                    <div className="flex items-center justify-between"><span>{score.strAwayTeam}</span><span className="font-black">{score.intAwayScore}</span></div>
                  </div>
                ))}
             </div>
          </div>
        )}
      </main>

      {(currentPage !== 'home') && (
        <button onClick={() => setCurrentPage('home')} className="fixed bottom-8 left-8 z-50 bg-slate-900 text-white px-6 py-3 rounded-full font-bold shadow-2xl flex items-center hover:bg-blue-600 transition-colors">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back to Hub
        </button>
      )}
    </div>
  );
};

export default App;

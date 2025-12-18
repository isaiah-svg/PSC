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
    const [currentPage, setCurrentPage] = useState < Page > ('home');
    const [activeTab, setActiveTab] = useState < Tab > ('overview');
    const [scheduleFilter, setScheduleFilter] = useState < string > ('all');

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState < { leagues: League[], teams: Team[] } > ({ leagues: [], teams: [] });
    const [featuredLeagues, setFeaturedLeagues] = useState < League[] > ([]);
    const [liveScores, setLiveScores] = useState < LiveScore[] > ([]);
    const [selectedLeague, setSelectedLeague] = useState < League | null > (null);
    const [selectedTeam, setSelectedTeam] = useState < Team | null > (null);
    const [selectedPlayer, setSelectedPlayer] = useState < Player | null > (null);
    const [leagueTeams, setLeagueTeams] = useState < Team[] > ([]);
    const [nextMatches, setNextMatches] = useState < SportEvent[] > ([]);
    const [prevMatches, setPrevMatches] = useState < SportEvent[] > ([]);
    const [teamPlayers, setTeamPlayers] = useState < Player[] > ([]);
    const [loading, setLoading] = useState(false);
    const [aiAnalysis, setAiAnalysis] = useState < string | null > (null);
    const [aiInsight, setAiInsight] = useState < string | null > (null);

    // Initialize data with fail-safe logic
    useEffect(() => {
        const init = async () => {
            setLoading(true);
            try {
                const [leaguesRes, scoresRes] = await Promise.all([
                    SportsApi.getAllLeagues(),
                    SportsApi.getLiveScores()
                ]);

                const apiLeagues = leaguesRes.all || [];
                setFeaturedLeagues([...CUSTOM_DIVISIONS, ...apiLeagues.slice(0, 10)]);
                setLiveScores(scoresRes.livescore || []);
            } catch (err) {
                // If API fails completely, still show custom divisions
                setFeaturedLeagues(CUSTOM_DIVISIONS);
            } finally {
                setLoading(false);
            }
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
        setAiAnalysis(null);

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

        let team: Team | null = null;
        for (const list of Object.values(CUSTOM_TEAMS)) {
            const found = list.find(t => t.idTeam === id);
            if (found) { team = found; break; }
        }

        if (team) {
            setSelectedTeam(team);
            setTeamPlayers([]);
            const leagueId = team.idLeague;
            const schedules = CUSTOM_SCHEDULES[leagueId] || [];
            const teamSchedules = schedules.filter(s => s.idHomeTeam === id || s.idAwayTeam === id);
            setNextMatches(teamSchedules.filter(s => s.intHomeScore === null));
            setPrevMatches(teamSchedules.filter(s => s.intHomeScore !== null));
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
            const insight = await getTeamInsight(team.strTeam, team.strDescriptionEN || team.strTeam);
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
        setAiAnalysis("Consulting Elite AI Analyst...");
        const analysis = await getMatchAnalysis(event.strEvent, event.strHomeTeam, event.strAwayTeam);
        setAiAnalysis(analysis);
    };

    const filteredMatches = useMemo(() => {
        const all = [...prevMatches, ...nextMatches];
        if (scheduleFilter === 'all') return all;
        return all.filter(m => m.idHomeTeam === scheduleFilter || m.idAwayTeam === scheduleFilter);
    }, [scheduleFilter, prevMatches, nextMatches]);

    return (
        <div className="bg-slate-50 text-slate-900 overflow-hidden rounded-2xl border border-slate-200 shadow-sm transition-all duration-300">
      <Navbar onSearch={setSearchQuery} onNavigate={(page) => setCurrentPage(page as Page)} />

      <main className="p-4 md:p-8 min-h-[500px] relative">
        {loading && (
          <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] z-40 flex items-center justify-center">
            <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {/* Local Breadcrumb Navigation */}
        {currentPage !== 'home' && !searchQuery && (
          <button 
            onClick={() => setCurrentPage('home')}
            className="mb-6 flex items-center text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors"
          >
            <svg className="w-3.5 h-3.5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
            </svg>
            Exit to Home
          </button>
        )}

        {/* Content Views */}
        {searchQuery && (
          <div className="space-y-6">
            <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">Search Results</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {searchResults.leagues.map(league => (
                <div key={league.idLeague} onClick={() => handleLeagueClick(league.idLeague)} className="bg-white p-4 rounded-xl border border-slate-200 flex items-center cursor-pointer hover:border-blue-500 transition-all">
                  <img src={league.strBadge} alt="" className="w-10 h-10 mr-3 object-contain" />
                  <span className="font-bold text-xs">{league.strLeague}</span>
                </div>
              ))}
              {searchResults.teams.map(team => (
                <div key={team.idTeam} onClick={() => handleTeamClick(team.idTeam)} className="bg-white p-4 rounded-xl border border-slate-200 flex items-center cursor-pointer hover:border-blue-500 transition-all">
                  <img src={team.strBadge} alt="" className="w-10 h-10 mr-3 object-contain" />
                  <span className="font-bold text-xs">{team.strTeam}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {!searchQuery && currentPage === 'home' && (
          <div className="space-y-10 animate-in fade-in duration-500">
             <section>
                <div className="flex justify-between items-center mb-6">
                   <h2 className="text-lg font-black uppercase tracking-tighter">Your Custom Divisions</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                   {featuredLeagues.map(league => (
                     <div 
                      key={league.idLeague}
                      onClick={() => handleLeagueClick(league.idLeague)}
                      className={`p-6 rounded-2xl border transition-all cursor-pointer flex flex-col items-center text-center group ${league.isCustom ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 hover:border-blue-500'}`}
                     >
                       <img src={league.strBadge} className="w-16 h-16 object-contain mb-4 group-hover:scale-105 transition-transform" alt="" />
                       <span className={`text-[10px] font-black uppercase leading-tight ${league.isCustom ? 'text-blue-100' : 'text-slate-900'}`}>{league.strLeague}</span>
                     </div>
                   ))}
                </div>
             </section>

             {liveScores.length > 0 && (
                <section>
                   <h2 className="text-lg font-black uppercase tracking-tighter text-red-500 mb-6">Global Live Stats</h2>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {liveScores.slice(0, 4).map(score => (
                        <div key={score.idLiveScore} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                           <div className="flex justify-between items-center mb-3">
                              <span className="text-[8px] font-bold text-slate-400 uppercase truncate max-w-[100px]">{score.strLeague}</span>
                              <span className="text-[8px] font-black text-red-500 uppercase">{score.strProgress}'</span>
                           </div>
                           <div className="space-y-2">
                              <div className="flex justify-between text-[11px] font-bold"><span>{score.strHomeTeam}</span><span>{score.intHomeScore}</span></div>
                              <div className="flex justify-between text-[11px] font-bold"><span>{score.strAwayTeam}</span><span>{score.intAwayScore}</span></div>
                           </div>
                        </div>
                      ))}
                   </div>
                </section>
             )}
          </div>
        )}

        {!searchQuery && currentPage === 'leagueDetail' && selectedLeague && (
          <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
             <div className="bg-slate-900 rounded-2xl p-8 text-white flex flex-col md:flex-row items-center gap-8">
                <img src={selectedLeague.strBadge} className="w-32 h-32 object-contain" alt="" />
                <div className="text-center md:text-left">
                   <h1 className="text-4xl font-black uppercase tracking-tighter mb-2">{selectedLeague.strLeague}</h1>
                   <p className="text-xs text-slate-400 font-medium max-w-xl">{selectedLeague.strDescriptionEN}</p>
                </div>
             </div>

             <div className="flex gap-6 border-b border-slate-200 overflow-x-auto custom-scrollbar">
                {(['overview', 'teams', 'schedules'] as Tab[]).map(t => (
                  <button 
                    key={t} onClick={() => setActiveTab(t)}
                    className={`pb-3 text-[10px] font-black uppercase tracking-widest whitespace-nowrap ${activeTab === t ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    {t}
                  </button>
                ))}
             </div>

             {activeTab === 'schedules' && (
                <div className="space-y-6">
                   <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200">
                      <span className="text-[10px] font-black uppercase text-slate-400">Filter By Team:</span>
                      <select 
                        value={scheduleFilter}
                        onChange={(e) => setScheduleFilter(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-[11px] font-bold outline-none min-w-[200px]"
                      >
                         <option value="all">Complete Schedule</option>
                         {leagueTeams.map(t => <option key={t.idTeam} value={t.idTeam}>{t.strTeam}</option>)}
                      </select>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredMatches.map(m => <EventCard key={m.idEvent} event={m} onClick={() => generateAnalysis(m)} />)}
                   </div>
                   {aiAnalysis && (
                      <div className="bg-blue-600 text-white p-6 rounded-2xl shadow-lg animate-in slide-in-from-top-2">
                         <h3 className="text-xs font-black uppercase mb-3 text-blue-100 flex items-center">
                            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/></svg>
                            Elite AI Analysis
                         </h3>
                         <div className="text-[11px] leading-relaxed font-medium opacity-90 prose prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: aiAnalysis.replace(/\n/g, '<br/>') }} />
                      </div>
                   )}
                </div>
             )}

             {activeTab === 'teams' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
                   {leagueTeams.map(team => (
                     <div key={team.idTeam} onClick={() => handleTeamClick(team.idTeam)} className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col items-center cursor-pointer hover:border-blue-500 transition-all">
                        <img src={team.strBadge} className="w-12 h-12 object-contain mb-3" alt="" />
                        <span className="text-[10px] font-black uppercase text-center tracking-tighter">{team.strTeam}</span>
                     </div>
                   ))}
                </div>
             )}

             {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                   <div className="space-y-4">
                      <h3 className="text-xs font-black uppercase text-slate-400">Latest History</h3>
                      {prevMatches.slice(0, 3).map(m => <EventCard key={m.idEvent} event={m} />)}
                   </div>
                   <div className="bg-white p-6 rounded-2xl border border-slate-200">
                      <h3 className="text-xs font-black uppercase text-slate-400 mb-4">Division Highlights</h3>
                      <div className="space-y-3">
                         <div className="flex justify-between border-b border-slate-50 pb-2"><span className="text-xs text-slate-500">Season Status</span><span className="text-xs font-bold">Active</span></div>
                         <div className="flex justify-between border-b border-slate-50 pb-2"><span className="text-xs text-slate-500">Participants</span><span className="text-xs font-bold">{leagueTeams.length}</span></div>
                         <div className="flex justify-between"><span className="text-xs text-slate-500">Source</span><span className="text-xs font-bold">{selectedLeague.isCustom ? 'Internal' : 'TheSportsDB'}</span></div>
                      </div>
                   </div>
                </div>
             )}
          </div>
        )}

        {!searchQuery && currentPage === 'teamDetail' && selectedTeam && (
           <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
              <div className="bg-blue-600 rounded-2xl p-8 text-white flex flex-col md:flex-row items-center gap-8 shadow-xl">
                 <img src={selectedTeam.strBadge} className="w-32 h-32 object-contain" alt="" />
                 <div className="text-center md:text-left">
                    <h1 className="text-5xl font-black uppercase tracking-tighter mb-2 italic">{selectedTeam.strTeam}</h1>
                    <span className="text-xs font-bold text-blue-200 uppercase tracking-widest">{selectedTeam.strLeague}</span>
                 </div>
              </div>
              
              {aiInsight && (
                <div className="bg-white p-6 rounded-2xl border-l-4 border-blue-600 shadow-sm">
                   <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 italic">Team Identity Insight</h3>
                   <div className="text-[11px] font-bold text-slate-600 leading-relaxed" dangerouslySetInnerHTML={{ __html: aiInsight.replace(/\n/g, '<br/>') }} />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <h3 className="text-[10px] font-black uppercase text-slate-400 mb-4">Schedule</h3>
                    <div className="space-y-3">
                      {nextMatches.length > 0 ? nextMatches.map(m => <EventCard key={m.idEvent} event={m} />) : <p className="text-[10px] text-slate-400 uppercase italic font-bold">Matches pending.</p>}
                    </div>
                 </div>
                 <div>
                    <h3 className="text-[10px] font-black uppercase text-slate-400 mb-4">Recent Results</h3>
                    <div className="space-y-3 opacity-70">
                      {prevMatches.map(m => <EventCard key={m.idEvent} event={m} />)}
                    </div>
                 </div>
              </div>
           </div>
        )}

        {!searchQuery && currentPage === 'livescores' && (
           <div className="animate-in fade-in duration-300">
              <h1 className="text-2xl font-black uppercase mb-8 italic">Match <span className="text-blue-600">Sync</span></h1>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 {liveScores.length > 0 ? liveScores.map(score => (
                    <div key={score.idLiveScore} className="bg-white p-6 rounded-2xl border-b-4 border-blue-600 shadow-sm">
                       <div className="flex justify-between items-center mb-6">
                          <span className="text-[8px] font-black uppercase text-slate-400">{score.strLeague}</span>
                          <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded text-[8px] font-black animate-pulse">{score.strStatus} {score.strProgress}'</span>
                       </div>
                       <div className="space-y-4">
                          <div className="flex justify-between items-center"><span className="text-xs font-bold">{score.strHomeTeam}</span><span className="text-xl font-black">{score.intHomeScore}</span></div>
                          <div className="flex justify-between items-center"><span className="text-xs font-bold">{score.strAwayTeam}</span><span className="text-xl font-black">{score.intAwayScore}</span></div>
                       </div>
                    </div>
                 )) : <div className="col-span-full py-20 text-center"><p className="text-slate-400 font-black uppercase text-xs">No active syncs found.</p></div>}
              </div>
           </div>
        )}
      </main>

      <footer className="bg-slate-50 p-6 border-t border-slate-200">
         <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Elite Sports Central Internal Utility • AI Integrated</p>
      </footer>
    </div>
    );
};

export default App;
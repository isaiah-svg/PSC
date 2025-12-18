
import React from 'react';
import { SportEvent } from '../types';

interface EventCardProps {
  event: SportEvent;
  onClick?: () => void;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onClick }) => {
  const isFinished = event.intHomeScore !== null;
  const eventDate = new Date(event.dateEvent);

  return (
    <div 
      onClick={onClick}
      className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
    >
      <div className="p-4">
        <div className="flex justify-between items-center mb-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
          <span>{event.strLeague}</span>
          <span className={isFinished ? "text-slate-400" : "text-blue-600"}>
            {isFinished ? "Full Time" : `${event.strTime.slice(0,5)}`}
          </span>
        </div>
        
        <div className="flex justify-between items-center space-x-4">
          <div className="flex-1 flex flex-col items-center text-center">
            <div className="w-12 h-12 mb-2 flex items-center justify-center">
              {event.strHomeTeamBadge ? (
                <img src={event.strHomeTeamBadge} alt={event.strHomeTeam} className="max-w-full max-h-full object-contain" />
              ) : (
                <div className="w-full h-full bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-400">
                  {event.strHomeTeam.charAt(0)}
                </div>
              )}
            </div>
            <span className="text-sm font-bold text-slate-800 leading-tight">{event.strHomeTeam}</span>
          </div>

          <div className="flex flex-col items-center justify-center space-y-1">
            {isFinished ? (
              <div className="text-2xl font-black text-slate-900 tracking-tighter">
                {event.intHomeScore} - {event.intAwayScore}
              </div>
            ) : (
              <div className="px-3 py-1 bg-slate-100 rounded text-xs font-bold text-slate-600">
                VS
              </div>
            )}
            <div className="text-[10px] text-slate-400 font-medium whitespace-nowrap">
              {eventDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center text-center">
            <div className="w-12 h-12 mb-2 flex items-center justify-center">
              {event.strAwayTeamBadge ? (
                <img src={event.strAwayTeamBadge} alt={event.strAwayTeam} className="max-w-full max-h-full object-contain" />
              ) : (
                <div className="w-full h-full bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-400">
                  {event.strAwayTeam.charAt(0)}
                </div>
              )}
            </div>
            <span className="text-sm font-bold text-slate-800 leading-tight">{event.strAwayTeam}</span>
          </div>
        </div>
      </div>
      
      {event.strVideo && (
        <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-center">
          <span className="text-[10px] font-bold text-blue-600 flex items-center">
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" />
            </svg>
            HIGHLIGHTS AVAILABLE
          </span>
        </div>
      )}
    </div>
  );
};

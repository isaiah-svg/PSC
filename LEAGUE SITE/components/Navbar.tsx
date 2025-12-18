
import React from 'react';

interface NavbarProps {
  onSearch: (query: string) => void;
  onNavigate: (page: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onSearch, onNavigate }) => {
  return (
    <nav className="sticky top-0 z-50 bg-slate-900 text-white shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div 
            className="flex items-center cursor-pointer group"
            onClick={() => onNavigate('home')}
          >
            <div className="bg-blue-600 p-1.5 rounded-lg mr-3 group-hover:bg-blue-500 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight">ELITE<span className="text-blue-500">SPORTS</span></span>
          </div>

          <div className="hidden md:block flex-1 max-w-md mx-8">
            <div className="relative">
              <input
                type="text"
                placeholder="Search leagues, teams..."
                className="w-full bg-slate-800 border-none rounded-full py-2 px-4 pl-10 focus:ring-2 focus:ring-blue-500 text-sm placeholder-slate-400 transition-all"
                onChange={(e) => onSearch(e.target.value)}
              />
              <svg className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          <div className="flex space-x-4 items-center">
            <button 
              onClick={() => onNavigate('livescores')}
              className="px-3 py-2 rounded-md text-sm font-medium hover:bg-slate-800 transition-colors flex items-center"
            >
              <span className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse"></span>
              Live Scores
            </button>
            <button 
              onClick={() => onNavigate('leagues')}
              className="px-3 py-2 rounded-md text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              Leagues
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

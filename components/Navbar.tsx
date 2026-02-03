/**
 * COMPOSANT: Navbar.tsx
 * 
 * BARRE DE NAVIGATION
 * 
 * La Navbar est visible en haut de l'écran quand l'utilisateur
 * est connecté. Elle permet de:
 * 1. Identifier l'utilisateur
 * 2. Naviguer vers les sections (Dashboard, Leaderboard, Profile)
 * 3. Se déconnecter
 * 
 * Component sticky = reste en haut lors du scroll
 */

import React from 'react';
import { User, AppState } from '../types';

interface NavbarProps {
  user: User;                           // Utilisateur connecté
  setView: (view: AppState) => void;   // Callback pour changer la vue
  onLogout: () => void;                 // Callback déconnexion
  currentView: AppState;                // Vue actuellement active
}

const Navbar: React.FC<NavbarProps> = ({ user, setView, onLogout, currentView }) => {
  // Liste des items de navigation
  const navItems: { label: string; view: AppState }[] = [
    { label: 'Tableau de bord', view: 'DASHBOARD' },
    { label: 'Classement', view: 'LEADERBOARD' },
    { label: 'Profil', view: 'PROFILE' },
  ];

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          
          {/* LOGO / BRANDING */}
          <div 
            className="flex items-center space-x-2 cursor-pointer group"
            onClick={() => setView('DASHBOARD')}
          >
            {/* Icone du logo */}
            <div className="bg-indigo-600 text-white p-1.5 rounded-lg group-hover:bg-indigo-700 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.674M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            
            {/* Texte du logo */}
            <span className="font-bold text-xl tracking-tight text-slate-800">
              JavaQuiz
              <span className="text-indigo-600">Master</span>
            </span>
          </div>

          {/* MENU DE NAVIGATION (visible sur desktop) */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <button
                key={item.view}
                onClick={() => setView(item.view)}
                // Style actif si c'est la vue actuelle
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === item.view 
                    ? 'bg-indigo-50 text-indigo-700'  // Actif
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'  // Inactif
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* SECTION UTILISATEUR + BOUTON LOGOUT */}
          <div className="flex items-center space-x-4">
            
            {/* Info utilisateur (caché sur mobile) */}
            <div className="hidden sm:flex flex-col items-end mr-2">
              {/* Pseudo */}
              <span className="text-sm font-semibold text-slate-700">
                {user.username}
              </span>
              {/* Niveau (calculé: 1 niveau = 5 quiz joués) */}
              <span className="text-xs text-slate-400">
                Level: {Math.floor(user.stats.totalQuizzesPlayed / 5) + 1}
              </span>
            </div>
            
            {/* Bouton Déconnexion */}
            <button
              onClick={onLogout}
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
              title="Déconnexion"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

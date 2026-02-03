/**
 * COMPOSANT: AuthForm.tsx
 * 
 * L'écran initial de LOGIN / SIGNUP
 * 
 * Ce composant gère:
 * 1. Toggle entre mode Login et mode Register
 * 2. Validation des identifiants
 * 3. Vérification des doublons (pseudo déjà utilisé)
 * 4. Appel du callback onAuth() pour connecter l'utilisateur
 */

import React, { useState } from 'react';
import { User } from '../types';
import { getUsers, saveUser } from '../store';

interface AuthFormProps {
  onAuth: (user: User) => void; // Callback quand authentification réussie
}

const AuthForm: React.FC<AuthFormProps> = ({ onAuth }) => {
  // ═══════════════════════════════════════════════════════════════
  // ÉTAT LOCAL
  // ═══════════════════════════════════════════════════════════════
  
  /**
   * isLogin: Détermine si on affiche l'écran de login (true)
   * ou de registration (false)
   * 
   * Contrôlée par le bouton "Don't have an account? Sign up"
   */
  const [isLogin, setIsLogin] = useState(true);
  
  /**
   * username: Contenu du champ pseudo
   * Contrôlé avec onChange
   */
  const [username, setUsername] = useState('');
  
  /**
   * password: Contenu du champ mot de passe
   * Stocké en clair localement (à ÉVITER en production!)
   */
  const [password, setPassword] = useState('');
  
  /**
   * error: Message d'erreur affiché à l'utilisateur
   * Exempt de code quand l'utilisateur change les champs
   */
  const [error, setError] = useState('');

  // ═══════════════════════════════════════════════════════════════
  // HANDLER: SOUMISSION DU FORMULAIRE
  // ═══════════════════════════════════════════════════════════════

  /**
   * handleSubmit(e): Exécuté quand l'utilisateur clique le bouton
   * ou appuie sur Entrée
   * 
   * LOGIQUE:
   * 
   * 1. Empêcher le rechargement de la page (comportement par défaut)
   * 2. Réinitialiser le message d'erreur
   * 3. Valider que les champs ne sont pas vides
   * 4. Récupérer tous les utilisateurs existants
   * 5. Chercher si ce pseudo existe déjà
   * 
   * MODE LOGIN:
   * - Vérifier que pseudo + mot de passe correspondent
   * - Si oui: appeler onAuth() pour connecter
   * - Si non: afficher erreur
   * 
   * MODE REGISTER:
   * - Vérifier que pseudo n'existe pas
   * - Si existe: erreur "déjà utilisé"
   * - Si libre: créer nouvel utilisateur avec stats initialisées
   * - Sauvegarder dans localStorage
   * - Appeler onAuth() pour connecter immédiatement
   */
  const handleSubmit = (e: React.FormEvent) => {
    // Empêcher rechargement page
    e.preventDefault();
    
    // Réinitialiser les erreurs
    setError('');

    // VALIDATION: Champs requis
    if (!username || !password) {
      setError('Veuillez remplir tous les champs.');
      return;
    }

    // Récupérer la liste des utilisateurs existants
    const users = getUsers();
    
    // Chercher si ce pseudo existe déjà
    const existingUser = Object.values(users).find(u => u.username === username);

    if (isLogin) {
      // ─── MODE LOGIN ───
      // Vérifier que l'utilisateur existe ET que le mot de passe est correct
      if (existingUser && existingUser.password === password) {
        // Succès: connecter cet utilisateur
        onAuth(existingUser);
      } else {
        // Erreur: identifiants invalides
        setError('Nom d\'utilisateur ou mot de passe invalide.');
      }
    } else {
      // ─── MODE REGISTRATION ───
      if (existingUser) {
        // Ce pseudo est déjà utilisé
        setError('Nom d\'utilisateur déjà utilisé.');
      } else {
        // Créer un nouvel utilisateur
        const newUser: User = {
          id: Math.random().toString(36).substr(2, 9), // ID unique aléatoire
          username,
          password, // ⚠️ Stocké en clair (mauvaise pratique!)
          stats: {
            totalQuizzesPlayed: 0,  // Aucun quiz joué
            totalScore: 0,          // 0 points
            averageScore: 0         // Moyenne undefined (0 quiz)
          }
        };
        
        // Sauvegarder dans localStorage
        saveUser(newUser);
        
        // Connecter immédiatement
        onAuth(newUser);
      }
    }
  };

  // ═══════════════════════════════════════════════════════════════
  // RENDU
  // ═══════════════════════════════════════════════════════════════

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50 animate-in zoom-in duration-500">
        
        {/* HEADER: Logo + Titre */}
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            {/* Icone cadenas */}
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          
          {/* Titre change selon le mode */}
          <h2 className="mt-6 text-3xl font-extrabold text-slate-900 tracking-tight">
            {isLogin ? 'Bienvenue!' : 'Rejoindre JavaQuiz Master'}
          </h2>
          
          {/* Sous-titre */}
          <p className="mt-2 text-sm text-slate-500">
            {isLogin ? "Prêt à tester vos connaissances?" : "Créez un compte pour commencer à jouer et créer des quiz."}
          </p>
        </div>

        {/* FORMULAIRE */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          
          {/* MESSAGE D'ERREUR (conditionnel) */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-medium animate-in fade-in slide-in-from-top-1">
              {error}
            </div>
          )}
          
          {/* CHAMPS D'ENTRÉE */}
          <div className="space-y-4">
            
            {/* Champ: Pseudo */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
                Nom d'utilisateur
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="appearance-none relative block w-full px-4 py-3 border border-slate-200 placeholder-slate-400 text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="Choisissez un pseudo"
              />
            </div>
            
            {/* Champ: Mot de passe */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
                Mot de passe
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="appearance-none relative block w-full px-4 py-3 border border-slate-200 placeholder-slate-400 text-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="Min 6 caractères"
              />
            </div>
          </div>

          {/* BOUTON SOUMISSION */}
          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-lg shadow-indigo-100 transition-all active:scale-95"
            >
              {isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </div>
        </form>

        {/* LIEN TOGGLE LOGIN/SIGNUP */}
        <div className="text-center mt-6">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-500 transition-colors"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthForm;

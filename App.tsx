/**
 * FICHIER: App.tsx
 * 
 * COMPOSANT RACINE (ROOT) DE L'APPLICATION
 * 
 * App.tsx est le cœur de toute l'application. Il:
 * 1. Gère l'état global (utilisateur, quiz, tentatives)
 * 2. Route vers les différentes vues (AUTH, DASHBOARD, etc)
 * 3. Orchestre les événements entre composants
 * 4. Persiste l'utilisateur connecté
 * 
 * ARCHITECTURE:
 * App
 * ├── <Navbar> (visible si connecté)
 * ├── <main> (affiche une seule vue selon 'view')
 * │   ├── <AuthForm> si view === 'AUTH'
 * │   ├── <Dashboard> si view === 'DASHBOARD'
 * │   ├── <QuizPlayer> si view === 'PLAYING'
 * │   ├── <QuizEditor> si view === 'EDITING'
 * │   ├── <Leaderboard> si view === 'LEADERBOARD'
 * │   └── <Profile> si view === 'PROFILE'
 * └── <footer>
 */

import React, { useState, useEffect, useCallback } from 'react';
import { User, Quiz, AppState, QuizAttempt } from './types';
import { getUsers, getQuizzes, saveUser, getAttempts } from './store';
import Navbar from './components/Navbar';
import AuthForm from './components/AuthForm';
import Dashboard from './components/Dashboard';
import QuizPlayer from './components/QuizPlayer';
import QuizEditor from './components/QuizEditor';
import Leaderboard from './components/Leaderboard';
import Profile from './components/Profile';

const App: React.FC = () => {
  // ═══════════════════════════════════════════════════════════════
  // ÉTAT GLOBAL DE L'APPLICATION
  // ═══════════════════════════════════════════════════════════════
  
  /**
   * currentUser: L'utilisateur actuellement connecté (ou null si pas connecté)
   * Mis à jour dans handleAuth() et handleLogout()
   */
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  /**
   * view: L'écran actuellement affiché
   * Valeurs: 'AUTH' | 'DASHBOARD' | 'PLAYING' | 'EDITING' | 'PROFILE' | 'LEADERBOARD'
   * Utilisé pour afficher/cacher les composants
   */
  const [view, setView] = useState<AppState>('AUTH');
  
  /**
   * activeQuiz: Le quiz actuellement joué ou édité
   * Utilisé par QuizPlayer et QuizEditor
   * null quand on crée un nouveau quiz (au lieu d'éditer)
   */
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  
  /**
   * quizzes: Array de TOUS les quiz disponibles
   * Affiché dans Dashboard
   * Mis à jour lors de refreshData()
   */
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  
  /**
   * attempts: Array de TOUTES les tentatives de TOUS les utilisateurs
   * Utilisé par Leaderboard et Profile
   * Mis à jour lors de refreshData()
   */
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);

  // ═══════════════════════════════════════════════════════════════
  // EFFET: INITIALISATION AU DÉMARRAGE
  // ═══════════════════════════════════════════════════════════════

  /**
   * useEffect avec dépendance [] = exécuté UNE FOIS au montage
   * 
   * Logique:
   * 1. Vérifie si un utilisateur est stocké en localStorage
   * 2. Si oui, récupère et connecte automatiquement
   * 3. Charge les données (quiz, tentatives)
   * 
   * Cela permet de revenir au dashboard après rechargement de la page.
   */
  useEffect(() => {
    // Récupérer l'utilisateur de session stockée
    const storedUser = localStorage.getItem('jq_current_user');
    
    // Si un utilisateur existait avant, le restaurer
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setCurrentUser(parsed);
      setView('DASHBOARD'); // Aller au dashboard (pas au login)
    }
    
    // Charger les données
    refreshData();
  }, []);

  // ═══════════════════════════════════════════════════════════════
  // FONCTION: RAFRAÎCHIR LES DONNÉES
  // ═══════════════════════════════════════════════════════════════

  /**
   * refreshData(): Recharge quiz et tentatives depuis localStorage
   * 
   * Utilité:
   * - Après création d'un quiz
   * - Après une tentative
   * - Après suppression
   * 
   * useCallback optimise les re-rendus en mémorisant la fonction.
   * Sans useCallback, les composants enfants pourraient se re-render
   * inutilement (parce que refreshData serait recréée à chaque render).
   */
  const refreshData = useCallback(() => {
    // Convertir les objets { id: Quiz } en array [Quiz]
    setQuizzes(Object.values(getQuizzes()));
    
    // Tentatives sont déjà en array
    setAttempts(getAttempts());
  }, []);

  // ═══════════════════════════════════════════════════════════════
  // CALLBACKS: ÉVÉNEMENTS PRINCIPAUX
  // ═══════════════════════════════════════════════════════════════

  /**
   * handleAuth(user): Appelé quand l'utilisateur se connecte/crée un compte
   * 
   * Étapes:
   * 1. Stocker l'utilisateur dans l'état
   * 2. Persister dans localStorage (pour survie au rechargement)
   * 3. Aller au dashboard
   * 4. Recharger les données
   */
  const handleAuth = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('jq_current_user', JSON.stringify(user));
    setView('DASHBOARD');
    refreshData();
  };

  /**
   * handleLogout(): Appelé quand l'utilisateur clique "déconnexion"
   * 
   * Étapes:
   * 1. Effacer l'utilisateur
   * 2. Effacer de localStorage
   * 3. Retourner au login
   */
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('jq_current_user');
    setView('AUTH');
  };

  /**
   * startQuiz(quiz): Prépare un quiz pour être joué
   * 
   * Étapes:
   * 1. Stocker le quiz dans activeQuiz
   * 2. Switcher vers la vue PLAYING
   * 
   * Le QuizPlayer utilisera activeQuiz pour afficher les questions.
   */
  const startQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setView('PLAYING');
  };

  /**
   * editQuiz(quiz): Prépare un quiz pour être édité
   * 
   * Paramètre:
   * - quiz: Un quiz existant (à éditer) OU null (créer nouveau)
   * 
   * Étapes:
   * 1. Stocker dans activeQuiz
   * 2. Switcher vers EDITING
   * 
   * QuizEditor détecte si activeQuiz est null pour savoir s'il crée ou édite.
   */
  const editQuiz = (quiz: Quiz | null) => {
    setActiveQuiz(quiz);
    setView('EDITING');
  };

  /**
   * finishQuiz(): Appelé après terminer un quiz
   * 
   * Étapes:
   * 1. Effacer le quiz actif
   * 2. Retourner au dashboard
   * 3. Recharger les données (nouvelles tentatives, stats mises à jour)
   */
  const finishQuiz = () => {
    setActiveQuiz(null);
    setView('DASHBOARD');
    refreshData();
  };

  // ═══════════════════════════════════════════════════════════════
  // RENDU
  // ═══════════════════════════════════════════════════════════════

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* NAVBAR: Visible uniquement si connecté */}
      {currentUser && (
        <Navbar 
          user={currentUser} 
          setView={setView} 
          onLogout={handleLogout} 
          currentView={view}
        />
      )}

      {/* CONTENU PRINCIPAL: Une seule vue visible à la fois */}
      <main className="flex-grow container mx-auto px-4 py-8">
        
        {/* VUE 1: Authentification (login/signup) */}
        {view === 'AUTH' && <AuthForm onAuth={handleAuth} />}
        
        {/* VUE 2: Dashboard (liste des quiz) */}
        {view === 'DASHBOARD' && (
          <Dashboard 
            quizzes={quizzes} 
            onPlay={startQuiz} 
            onCreate={() => editQuiz(null)}  // Créer = éditer avec null
            onEdit={editQuiz}
            currentUserId={currentUser?.id || ''}
            refreshQuizzes={refreshData}
          />
        )}

        {/* VUE 3: Mode jeu */}
        {view === 'PLAYING' && activeQuiz && (
          <QuizPlayer 
            quiz={activeQuiz} 
            user={currentUser!} 
            onComplete={finishQuiz}
            onCancel={() => setView('DASHBOARD')}
          />
        )}

        {/* VUE 4: Création/édition de quiz */}
        {view === 'EDITING' && (
          <QuizEditor 
            quiz={activeQuiz} 
            userId={currentUser!.id} 
            onSave={() => {
              setView('DASHBOARD');
              refreshData();
            }}
            onCancel={() => setView('DASHBOARD')}
          />
        )}

        {/* VUE 5: Classement global */}
        {view === 'LEADERBOARD' && (
          <Leaderboard 
            attempts={attempts} 
            quizzes={quizzes}
            users={getUsers()}
          />
        )}

        {/* VUE 6: Profil utilisateur */}
        {view === 'PROFILE' && currentUser && (
          <Profile 
            user={currentUser} 
            attempts={attempts.filter(a => a.userId === currentUser.id)}
            quizzes={quizzes}
          />
        )}
      </main>

      {/* FOOTER: Toujours visible */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-slate-500 text-sm">
        &copy; {new Date().getFullYear()} JavaQuiz Master.
      </footer>
    </div>
  );
};

export default App;

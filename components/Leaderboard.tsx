
/**
 * COMPOSANT: Leaderboard.tsx
 * 
 * CLASSEMENT GLOBAL
 * 
 * Affiche:
 * - Top 10 des meilleures tentatives de quiz
 * - Triés par pourcentage (score/totalPoints)
 * - Badges pour les 3 premiers (Or, Argent, Bronze)
 * - Informations du joueur et du quiz
 * - Date de la tentative
 * 
 * Utilisation:
 * - Motivation des joueurs
 * - Visualisation du contexte compétitif
 */

import React from 'react';
import { QuizAttempt, Quiz, User } from '../types';

interface LeaderboardProps {
  attempts: QuizAttempt[];
  quizzes: Quiz[];
  users: Record<string, User>;
}

const Leaderboard: React.FC<LeaderboardProps> = ({ attempts, quizzes, users }) => {
  // Sort attempts by percentage score
  const sortedAttempts = [...attempts].sort((a, b) => {
    const scoreA = a.score / a.totalPoints;
    const scoreB = b.score / b.totalPoints;
    return scoreB - scoreA;
  }).slice(0, 10);

  const getQuizName = (id: string) => quizzes.find(q => q.id === id)?.title || 'Deleted Quiz';

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-extrabold text-slate-900">Tableau d'Honneur</h1>
        <p className="text-slate-500">Les esprits les plus brillants de JavaQuiz Master</p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
          <h2 className="font-bold text-slate-800 text-lg flex items-center space-x-2">
            <svg className="h-5 w-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
            <span>Top 10 des Tentatives Globales</span>
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                <th className="px-8 py-5">Rang</th>
                <th className="px-8 py-5">Joueur</th>
                <th className="px-8 py-5">Quiz</th>
                <th className="px-8 py-5 text-right">Score</th>
                <th className="px-8 py-5 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sortedAttempts.length > 0 ? sortedAttempts.map((attempt, idx) => {
                const user = users[attempt.userId];
                const percentage = Math.round((attempt.score / attempt.totalPoints) * 100);
                return (
                  <tr key={attempt.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-8 py-5">
                      <span className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                        idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                        idx === 1 ? 'bg-slate-200 text-slate-700' :
                        idx === 2 ? 'bg-orange-100 text-orange-700' :
                        'text-slate-400'
                      }`}>
                        {idx + 1}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center space-x-3">
                        <div className="h-9 w-9 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                          {user?.username.substring(0, 2).toUpperCase()}
                        </div>
                        <span className="font-bold text-slate-700">{user?.username || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-slate-500 text-sm font-medium">{getQuizName(attempt.quizId)}</span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex flex-col items-end">
                        <span className="font-bold text-indigo-600">{percentage}%</span>
                        <span className="text-xs text-slate-400">{attempt.score}/{attempt.totalPoints}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right text-slate-400 text-xs">
                      {new Date(attempt.completedAt).toLocaleDateString()}
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-slate-400 italic">
                    Aucune tentative enregistrée pour le moment. Soyez le premier!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;

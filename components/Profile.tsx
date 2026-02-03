
/**
 * COMPOSANT: Profile.tsx
 * 
 * PROFIL PERSONNEL DE L'UTILISATEUR
 * 
 * Affiche:
 * 1. Avatar et informations basiques (pseudo, niveau)
 * 2. Statistiques agrégées (quiz joués, score moyen, etc)
 * 3. Historique complet des tentatives
 * 4. Visualisation du progrès avec barres de pourcentage
 */

import React from 'react';
import { User, QuizAttempt, Quiz } from '../types';

interface ProfileProps {
  user: User;
  attempts: QuizAttempt[];
  quizzes: Quiz[];
}

const Profile: React.FC<ProfileProps> = ({ user, attempts, quizzes }) => {
  const userQuizzes = quizzes.filter(q => q.authorId === user.id);
  const avgPercentage = attempts.length > 0 
    ? Math.round(attempts.reduce((acc, a) => acc + (a.score / a.totalPoints), 0) / attempts.length * 100)
    : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-700">
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xl shadow-slate-200/50 flex flex-col md:flex-row items-center gap-8">
        <div className="h-32 w-32 rounded-3xl bg-indigo-600 flex items-center justify-center text-white text-4xl font-bold shadow-lg shadow-indigo-200">
          {user.username.substring(0, 2).toUpperCase()}
        </div>
        <div className="flex-grow text-center md:text-left">
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">{user.username}</h1>
          <p className="text-slate-500 mt-1 font-medium italic">Member since {new Date().toLocaleDateString()}</p>
          <div className="mt-6 flex flex-wrap justify-center md:justify-start gap-3">
             <span className="px-4 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-widest border border-indigo-100">
              Niveau {Math.floor(user.stats.totalQuizzesPlayed / 5) + 1} Joueur
             </span>
             <span className="px-4 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold uppercase tracking-widest border border-emerald-100">
              {userQuizzes.length} Quiz Créés
             </span>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm text-center">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Quiz Joués</p>
          <p className="text-4xl font-black text-slate-800">{attempts.length}</p>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm text-center">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Maîtrise Moyenne</p>
          <p className="text-4xl font-black text-indigo-600">{avgPercentage}%</p>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm text-center">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Points Total</p>
          <p className="text-4xl font-black text-slate-800">{user.stats.totalScore}</p>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center space-x-2">
          <svg className="h-6 w-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <span>Historique d'Activité</span>
        </h2>
        
        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg overflow-hidden">
          {attempts.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    <th className="px-8 py-5">Titre du Quiz</th>
                    <th className="px-8 py-5">Score</th>
                    <th className="px-8 py-5 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {attempts.map(attempt => {
                    const q = quizzes.find(quiz => quiz.id === attempt.quizId);
                    const percentage = Math.round((attempt.score / attempt.totalPoints) * 100);
                    return (
                      <tr key={attempt.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-8 py-5">
                          <span className="font-bold text-slate-700">{q?.title || 'Deleted Quiz'}</span>
                          <span className="block text-xs text-slate-400">{q?.category}</span>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex items-center space-x-2">
                            <div className="w-16 bg-slate-100 h-2 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${percentage > 70 ? 'bg-emerald-500' : percentage > 40 ? 'bg-orange-500' : 'bg-red-500'}`} 
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="font-bold text-slate-800">{percentage}%</span>
                          </div>
                        </td>
                        <td className="px-8 py-5 text-right text-slate-400 text-xs">
                          {new Date(attempt.completedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center text-slate-400">
              Aucun quiz n'a été joué pour le moment.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;

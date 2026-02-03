/**
 * COMPOSANT: Dashboard.tsx
 * 
 * LE HUB PRINCIPAL
 * 
 * Vue affichée après login. Elle montre:
 * 1. Liste de tous les quiz disponibles
 * 2. Filtrage par titre/description
 * 3. Filtrage par catégorie
 * 4. Boutons pour jouer/éditer/supprimer
 * 5. Bouton pour créer un nouveau quiz
 * 
 * C'est le point central entre la création et le jeu.
 */

import React, { useState } from 'react';
import { Quiz } from '../types';
import { deleteQuiz } from '../store';

interface DashboardProps {
  quizzes: Quiz[];
  onPlay: (quiz: Quiz) => void;
  onCreate: () => void;
  onEdit: (quiz: Quiz) => void;
  currentUserId: string;
  refreshQuizzes: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  quizzes, 
  onPlay, 
  onCreate, 
  onEdit, 
  currentUserId,
  refreshQuizzes 
}) => {
  // ═══════════════════════════════════════════════════════════════
  // ÉTAT LOCAL: FILTRES
  // ═══════════════════════════════════════════════════════════════
  
  /**
   * filter: Texte de recherche saisi par l'utilisateur
   * Utilisé pour chercher par titre ou description
   */
  const [filter, setFilter] = useState('');
  
  /**
   * category: Catégorie sélectionnée pour filtrer
   * Exemple: "All", "Programmation", "Sciences"
   */
  const [category, setCategory] = useState('All');

  // ═══════════════════════════════════════════════════════════════
  // DONNÉES DÉRIVÉES
  // ═══════════════════════════════════════════════════════════════

  /**
   * categories: Array unique de toutes les catégories
   * 
   * Technique:
   * 1. quizzes.map(q => q.category) = ['Prog', 'Sciences', 'Prog', ...]
   * 2. new Set(...) = déduplique les valeurs
   * 3. ... déstructure le Set en array
   * 4. Ajouter 'All' au début pour "afficher tout"
   * 
   * Résultat: ['All', 'Programmation', 'Sciences']
   */
  const categories = ['All', ...new Set(quizzes.map(q => q.category))];

  /**
   * filteredQuizzes: Quiz qui correspondent aux deux filtres
   * 
   * LOGIQUE:
   * - matchesFilter: le titre OU la description contient le texte
   * - matchesCategory: soit 'All' soit la catégorie choisie
   * - Retourner les quiz qui réussissent TOUS les deux tests
   */
  const filteredQuizzes = quizzes.filter(q => {
    const matchesFilter = q.title.toLowerCase().includes(filter.toLowerCase()) || 
                          q.description.toLowerCase().includes(filter.toLowerCase());
    const matchesCategory = category === 'All' || q.category === category;
    return matchesFilter && matchesCategory;
  });

  // ═══════════════════════════════════════════════════════════════
  // HANDLERS
  // ═══════════════════════════════════════════════════════════════

  /**
   * handleDelete(id): Supprimer un quiz de l'utilisateur actuel
   * 
   * Sécurité: Seul le créateur du quiz peut le supprimer
   * (vérification dans le rendu: quiz.authorId === currentUserId)
   * 
   * Confirmation: Demander à l'utilisateur avant de supprimer
   */
  const handleDelete = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce quiz?')) {
      deleteQuiz(id);          // Supprimer de localStorage
      refreshQuizzes();        // Recharger l'affichage
    }
  };

  // ═══════════════════════════════════════════════════════════════
  // RENDU
  // ═══════════════════════════════════════════════════════════════

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* HEADER: Titre + Bouton créer */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Explorez les Quiz</h1>
          <p className="text-slate-500 mt-1">Testez-vous ou créez quelque chose de nouveau.</p>
        </div>
        <button 
          onClick={onCreate}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-indigo-200 transition-all active:scale-95 flex items-center justify-center space-x-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          <span>Créer un Quiz</span>
        </button>
      </div>

      {/* FILTRES: Recherche + Catégorie */}
      <div className="flex flex-col sm:flex-row gap-4">
        
        {/* Champ de recherche */}
        <div className="relative flex-grow">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text" 
            placeholder="Chercher des quiz par titre ou description..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white transition-all"
          />
        </div>
        
        {/* Dropdown catégorie */}
        <select 
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white min-w-[150px]"
        >
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* AFFICHAGE DES QUIZ */}
      {filteredQuizzes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredQuizzes.map((quiz) => (
            <div key={quiz.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col overflow-hidden group">
              
              {/* HEADER DE LA CARTE: Bande colorée */}
              <div className="h-3 bg-indigo-600 w-full" />
              
              {/* CONTENU */}
              <div className="p-6 flex-grow">
                
                {/* Catégorie + Nombre de questions */}
                <div className="flex justify-between items-start mb-4">
                  <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full uppercase tracking-wider">
                    {quiz.category}
                  </span>
                  <span className="text-slate-400 text-sm">{quiz.questions.length} Q</span>
                </div>
                
                {/* Titre */}
                <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-indigo-600 transition-colors">
                  {quiz.title}
                </h3>
                
                {/* Description (max 2 lignes) */}
                <p className="text-slate-500 text-sm line-clamp-2 mb-4">
                  {quiz.description}
                </p>
              </div>
              
              {/* FOOTER: Boutons d'action */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                
                {/* Bouton Play */}
                <button 
                  onClick={() => onPlay(quiz)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center space-x-1"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  <span>Play Quiz</span>
                </button>
                
                {/* Boutons Edit/Delete (uniquement pour l'auteur) */}
                {quiz.authorId === currentUserId && (
                  <div className="flex space-x-2">
                    {/* Bouton Éditer */}
                    <button 
                      onClick={() => onEdit(quiz)}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    
                    {/* Bouton Supprimer */}
                    <button 
                      onClick={() => handleDelete(quiz.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* ÉTAT VIDE: Aucun quiz ne correspond */
        <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center">
          <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-slate-700">No quizzes found</h3>
          <p className="text-slate-500 mt-2 max-w-sm mx-auto">Try adjusting your filters or create a brand new quiz to get started.</p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

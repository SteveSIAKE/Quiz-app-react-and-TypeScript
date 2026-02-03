
/**
 * COMPOSANT: QuizEditor.tsx
 * 
 * OUTIL DE CRÉATION/ÉDITION DE QUIZ
 * 
 * Deux modes:
 * 1. CRÉATION: quiz = null → formulaire vide
 * 2. ÉDITION: quiz = Quiz → charger les données existantes
 * 
 * Fonctionnalités:
 * - Création manuelle: ajouter questions une par une
 * - Génération IA: saisir un sujet → Gemini crée 5 questions
 * - Support des 3 types de questions
 * - Interface pour éditer chaque question
 * - Sauvegarde et validation
 */

import React, { useState } from 'react';
import { Quiz, Question, QuestionType } from '../types';
import { saveQuiz } from '../store';
import { generateQuizAI } from '../geminiService';

interface QuizEditorProps {
  quiz: Quiz | null;
  userId: string;
  onSave: () => void;
  onCancel: () => void;
}

const QuizEditor: React.FC<QuizEditorProps> = ({ quiz, userId, onSave, onCancel }) => {
  const [title, setTitle] = useState(quiz?.title || '');
  const [description, setDescription] = useState(quiz?.description || '');
  const [category, setCategory] = useState(quiz?.category || 'Général');
  const [questions, setQuestions] = useState<Question[]>(quiz?.questions || []);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiTopic, setAiTopic] = useState('');

  const handleAddQuestion = (type: QuestionType) => {
    const newQ: Question = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      prompt: '',
      correctAnswer: '',
      points: 10,
      options: type === QuestionType.MCQ ? ['', '', '', ''] : undefined
    };
    setQuestions([...questions, newQ]);
  };

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, ...updates } : q));
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handleAIGenerate = async () => {
    if (!aiTopic.trim()) return;
    setIsGenerating(true);
    try {
      const data = await generateQuizAI(aiTopic);
      setTitle(data.title);
      setDescription(data.description);
      setCategory(data.category);
      setQuestions(data.questions.map((q: any) => ({
        ...q,
        id: Math.random().toString(36).substr(2, 9)
      })));
      setAiTopic('');
    } catch (error) {
      alert("Échec de la génération du quiz. Veuillez vérifier votre connexion API.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    if (!title || questions.length === 0) {
      alert("Veuillez entrer un titre et ajouter au moins une question.");
      return;
    }
    const newQuiz: Quiz = {
      id: quiz?.id || Math.random().toString(36).substr(2, 9),
      title,
      description,
      category,
      authorId: userId,
      questions,
      createdAt: quiz?.createdAt || Date.now()
    };
    saveQuiz(newQuiz);
    onSave();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20 animate-in slide-in-from-right duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">{quiz ? 'Éditer Quiz' : 'Créer un Quiz'}</h2>
          <p className="text-slate-500">Créez une expérience stimulante pour les autres.</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={onCancel} className="px-6 py-2 rounded-xl text-slate-500 hover:bg-slate-100 font-semibold transition-all">Annuler</button>
          <button onClick={handleSave} className="px-8 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 transition-all active:scale-95">Sauvegarder Quiz</button>
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-8 text-white shadow-xl shadow-indigo-200">
        <h3 className="text-xl font-bold mb-4 flex items-center space-x-2">
          <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd"/></svg>
          <span>Créateur IA Rapide</span>
        </h3>
        <p className="text-indigo-100 mb-6 text-sm opacity-90">Tapez un sujet et Gemini créera instantanément un quiz professionnel avec 5 questions.</p>
        <div className="flex gap-3">
          <input 
            type="text" 
            placeholder="Ex: Flux Java Avancés, Exploration Spatiale, Histoire de l'Art..."
            value={aiTopic}
            onChange={(e) => setAiTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAIGenerate()}
            className="flex-grow p-4 rounded-2xl bg-white/10 border-2 border-white/20 text-white placeholder:text-white/50 focus:outline-none focus:bg-white/20 transition-all"
          />
          <button 
            onClick={handleAIGenerate}
            disabled={isGenerating || !aiTopic}
            className="bg-white text-indigo-700 px-8 py-4 rounded-2xl font-bold hover:bg-indigo-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 whitespace-nowrap"
          >
            {isGenerating ? (
              <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : null}
            <span>{isGenerating ? 'Génération...' : 'Générer avec IA'}</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-6">
        <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-4">Informations Basiques</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Titre</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Introduction aux Algorithmes"
              className="w-full p-4 rounded-2xl border-2 border-slate-100 focus:outline-none focus:border-indigo-600 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Catégorie</label>
            <input 
              type="text" 
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Ex: Programmation"
              className="w-full p-4 rounded-2xl border-2 border-slate-100 focus:outline-none focus:border-indigo-600 transition-all"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Description</label>
          <textarea 
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Qu'est-ce que les joueurs devraient attendre de ce quiz?"
            className="w-full p-4 rounded-2xl border-2 border-slate-100 focus:outline-none focus:border-indigo-600 transition-all resize-none"
          />
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-bold text-slate-800">Questions ({questions.length})</h3>
          <div className="flex space-x-2">
            {(['MCQ', 'TRUE_FALSE', 'SHORT_ANSWER'] as QuestionType[]).map(type => (
              <button 
                key={type}
                onClick={() => handleAddQuestion(type)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-sm font-bold transition-all"
              >
                + {type === 'MCQ' ? 'Ch.M.' : type === 'TRUE_FALSE' ? 'V/F' : 'Réponse'} 
              </button>
            ))}
          </div>
        </div>

        {questions.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-20 text-center">
            <p className="text-slate-400">Ajoutez votre première question manuellement ou utilisez le Créateur IA Rapide ci-dessus.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {questions.map((q, idx) => (
              <div key={q.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8 animate-in slide-in-from-bottom duration-300 relative group">
                <button 
                  onClick={() => removeQuestion(q.id)}
                  className="absolute top-6 right-6 p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                </button>

                <div className="flex items-center space-x-3 mb-6">
                  <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500 text-sm">{idx + 1}</span>
                  <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full uppercase tracking-wider">{q.type.replace('_', ' ')}</span>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Présentation</label>
                    <input 
                      type="text"
                      value={q.prompt}
                      onChange={(e) => updateQuestion(q.id, { prompt: e.target.value })}
              placeholder="Ex: Quelle est la capitale de la France?"
                      className="w-full p-4 rounded-2xl border-2 border-slate-100 focus:outline-none focus:border-indigo-600 transition-all bg-slate-50/50"
                    />
                  </div>

                  {q.type === QuestionType.MCQ && (
                    <div className="grid sm:grid-cols-2 gap-4">
                      {q.options?.map((opt, optIdx) => (
                        <div key={optIdx} className="space-y-1">
                          <label className="text-xs font-bold text-slate-400">Option {optIdx + 1}</label>
                          <input 
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const newOpts = [...(q.options || [])];
                              newOpts[optIdx] = e.target.value;
                              updateQuestion(q.id, { options: newOpts });
                            }}
                            className="w-full p-3 rounded-xl border-2 border-slate-100 focus:border-indigo-600 outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Réponse Correcte</label>
                      {q.type === QuestionType.MCQ ? (
                        <select 
                          value={q.correctAnswer}
                          onChange={(e) => updateQuestion(q.id, { correctAnswer: e.target.value })}
                          className="w-full p-3 rounded-xl border-2 border-slate-100 focus:border-indigo-600 outline-none bg-white"
                        >
                          <option value="">Sélectionnez l'option correcte...</option>
                          {q.options?.map((opt, i) => opt ? <option key={i} value={opt}>{opt}</option> : null)}
                        </select>
                      ) : q.type === QuestionType.TRUE_FALSE ? (
                        <div className="flex space-x-2">
                          {['True', 'False'].map(v => (
                            <button
                              key={v}
                              onClick={() => updateQuestion(q.id, { correctAnswer: v })}
                              className={`flex-grow py-3 rounded-xl font-bold transition-all ${
                                q.correctAnswer === v ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {v}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <input 
                          type="text"
                          value={q.correctAnswer}
                          onChange={(e) => updateQuestion(q.id, { correctAnswer: e.target.value })}
                          placeholder="Réponse attendue..."
                          className="w-full p-3 rounded-xl border-2 border-slate-100 focus:border-indigo-600 outline-none"
                        />
                      )}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Points</label>
                      <input 
                        type="number"
                        value={q.points}
                        onChange={(e) => updateQuestion(q.id, { points: parseInt(e.target.value) || 0 })}
                        className="w-full p-3 rounded-xl border-2 border-slate-100 focus:border-indigo-600 outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizEditor;

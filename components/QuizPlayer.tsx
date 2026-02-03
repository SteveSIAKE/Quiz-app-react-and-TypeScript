/**
 * COMPOSANT: QuizPlayer.tsx
 * 
 * L'EXPÉRIENCE DE JEU INTERACTIVE
 * 
 * Ce composant gère tout ce qui concerne le jeu:
 * 1. Affiche une question à la fois (avec navigation)
 * 2. Support des 3 types de questions (MCQ, True/False, Short Answer)
 * 3. Chronomètre avec limite de temps
 * 4. Calcul du score en temps réel
 * 5. Affichage détaillé des résultats à la fin
 * 
 * FLUX:
 * - Affichage des questions
 * - L'utilisateur répond
 * - Navigation Previous/Next
 * - À la fin: calcul du score
 * - Affichage des résultats avec feedback
 */

import React, { useState, useEffect } from 'react';
import { Quiz, User, QuizAttempt, QuestionType } from '../types';
import { saveAttempt } from '../store';

interface QuizPlayerProps {
  quiz: Quiz;
  user: User;
  onComplete: () => void;
  onCancel: () => void;
}

const QuizPlayer: React.FC<QuizPlayerProps> = ({ quiz, user, onComplete, onCancel }) => {
  // État du jeu
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60 * quiz.questions.length); // 60s par question

  // Chronomètre: décrémenter chaque seconde jusqu'à 0
  useEffect(() => {
    if (isFinished || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(); // Fin du temps = soumettre automatiquement
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isFinished, timeLeft]);

  const currentQuestion = quiz.questions[currentIdx];

  // Enregistrer la réponse de l'utilisateur
  const handleAnswer = (val: string) => {
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: val }));
  };

  // Calculer le score et créer une tentative
  const handleSubmit = () => {
    let finalScore = 0;
    
    // Comparer chaque réponse avec la bonne réponse (case-insensitive)
    quiz.questions.forEach(q => {
      const userAns = (answers[q.id] || '').trim().toLowerCase();
      const correctAns = q.correctAnswer.trim().toLowerCase();
      if (userAns === correctAns) {
        finalScore += q.points;
      }
    });

    // Créer l'objet tentative pour stockage
    const attempt: QuizAttempt = {
      id: Math.random().toString(36).substr(2, 9),
      quizId: quiz.id,
      userId: user.id,
      score: finalScore,
      totalPoints: quiz.questions.reduce((acc, q) => acc + q.points, 0),
      completedAt: Date.now(),
      answers
    };

    // Sauvegarder et afficher les résultats
    saveAttempt(attempt);
    setScore(finalScore);
    setIsFinished(true);
  };

  const nextQuestion = () => {
    if (currentIdx < quiz.questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  if (isFinished) {
    const totalPossible = quiz.questions.reduce((acc, q) => acc + q.points, 0);
    const percentage = Math.round((score / totalPossible) * 100);

    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden animate-in zoom-in duration-300">
        {/* RÉSULTATS: Header */}
        <div className="bg-indigo-600 p-8 text-center text-white">
          <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white/30">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold">Quiz Complété!</h2>
          <p className="mt-2 text-indigo-100 opacity-90">Excellent travail, {user.username}!</p>
        </div>
        
        {/* RÉSULTATS: Contenu */}
        <div className="p-8 space-y-8">
          
          {/* Score et Pourcentage */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-6 rounded-2xl text-center">
              <p className="text-slate-500 text-sm font-medium uppercase tracking-wider mb-1">Score</p>
              <p className="text-3xl font-bold text-slate-800">{score} / {totalPossible}</p>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl text-center">
              <p className="text-slate-500 text-sm font-medium uppercase tracking-wider mb-1">Pourcentage</p>
              <p className="text-3xl font-bold text-indigo-600">{percentage}%</p>
            </div>
          </div>

          {/* Détails des réponses */}
          <div className="space-y-4">
            <h4 className="font-bold text-slate-700">Résultats Détaillés</h4>
            <div className="space-y-3">
              {quiz.questions.map((q, idx) => {
                const isCorrect = (answers[q.id] || '').trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
                return (
                  <div key={q.id} className={`p-4 rounded-xl border flex items-start space-x-3 ${isCorrect ? 'border-green-100 bg-green-50' : 'border-red-100 bg-red-50'}`}>
                    <div className={`mt-1 p-1 rounded-full ${isCorrect ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                      {isCorrect ? (
                        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                      ) : (
                        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Q{idx+1}: {q.prompt}</p>
                      <p className="text-xs text-slate-500 mt-1">Votre réponse: <span className="font-bold">{answers[q.id] || 'Saute'}</span></p>
                      {!isCorrect && <p className="text-xs text-green-600 mt-0.5 font-semibold">Correct: {q.correctAnswer}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bouton Retour */}
          <button 
            onClick={onComplete}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-indigo-100 active:scale-95"
          >
            Retour au Tableau de Bord
          </button>
        </div>
      </div>
    );
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const progress = ((currentIdx + 1) / quiz.questions.length) * 100;

  return (
    <div className="max-w-3xl mx-auto animate-in slide-in-from-bottom duration-500">
      {/* BARRE INFO: Position + Timer */}
      <div className="mb-8 flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <button 
          onClick={() => confirm('Vous êtes sûr de vouloir quitter?') && onCancel()}
          className="text-slate-400 hover:text-red-500 font-medium text-sm flex items-center space-x-1"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
          <span>Quitter</span>
        </button>
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Question</span>
          <span className="text-xl font-bold text-slate-800">{currentIdx + 1} / {quiz.questions.length}</span>
        </div>
        <div className={`flex flex-col items-end px-4 py-2 rounded-xl ${timeLeft < 30 ? 'bg-red-50 text-red-600' : 'bg-indigo-50 text-indigo-600'}`}>
          <span className="text-xs font-bold uppercase tracking-widest opacity-70">Temps Restant</span>
          <span className="text-xl font-bold font-mono">{formatTime(timeLeft)}</span>
        </div>
      </div>

      {/* BARRE DE PROGRESSION */}
      <div className="h-2 bg-slate-200 rounded-full mb-8 overflow-hidden">
        <div 
          className="h-full bg-indigo-600 transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* QUESTION */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-10">
        <div className="mb-8">
          <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full mb-4 uppercase tracking-wider">
            {currentQuestion.type.replace('_', ' ')}
          </span>
          <h2 className="text-2xl font-bold text-slate-800 leading-tight">
            {currentQuestion.prompt}
          </h2>
        </div>

        {/* RÉPONSES: MCQ */}
        <div className="space-y-4">
          {currentQuestion.type === QuestionType.MCQ && currentQuestion.options?.map((opt, i) => (
            <button
              key={i}
              onClick={() => handleAnswer(opt)}
              className={`w-full text-left p-6 rounded-2xl border-2 transition-all group flex items-center justify-between ${
                answers[currentQuestion.id] === opt 
                  ? 'border-indigo-600 bg-indigo-50' 
                  : 'border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
                  answers[currentQuestion.id] === opt ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600'
                }`}>
                  {String.fromCharCode(65 + i)}
                </div>
                <span className={`text-lg font-medium ${answers[currentQuestion.id] === opt ? 'text-indigo-900' : 'text-slate-700'}`}>
                  {opt}
                </span>
              </div>
              {answers[currentQuestion.id] === opt && (
                <div className="bg-indigo-600 text-white rounded-full p-1">
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                </div>
              )}
            </button>
          ))}

          {/* RÉPONSES: True/False */}
          {currentQuestion.type === QuestionType.TRUE_FALSE && (
            <div className="grid grid-cols-2 gap-6">
              {['True', 'False'].map(val => (
                <button
                  key={val}
                  onClick={() => handleAnswer(val)}
                  className={`p-10 rounded-2xl border-2 transition-all flex flex-col items-center justify-center space-y-4 ${
                    answers[currentQuestion.id] === val 
                      ? 'border-indigo-600 bg-indigo-50' 
                      : 'border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
                  }`}
                >
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center ${
                    answers[currentQuestion.id] === val ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {val === 'True' ? (
                      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
                    ) : (
                      <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                    )}
                  </div>
                  <span className={`text-xl font-bold ${answers[currentQuestion.id] === val ? 'text-indigo-900' : 'text-slate-600'}`}>
                    {val}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* RÉPONSES: Short Answer */}
          {currentQuestion.type === QuestionType.SHORT_ANSWER && (
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-400 uppercase tracking-wider px-1">Votre Réponse</label>
              <input 
                type="text"
                autoFocus
                placeholder="Tapez votre réponse ici..."
                value={answers[currentQuestion.id] || ''}
                onChange={(e) => handleAnswer(e.target.value)}
                className="w-full p-6 text-xl border-2 border-slate-100 rounded-2xl focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50/50 bg-slate-50 transition-all"
              />
            </div>
          )}
        </div>

        {/* NAVIGATION: Boutons Précédent/Suivant */}
        <div className="mt-12 flex items-center justify-between">
          <button 
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx(prev => prev - 1)}
            className={`px-6 py-3 rounded-xl font-bold flex items-center space-x-2 transition-all ${
              currentIdx === 0 ? 'opacity-0 pointer-events-none' : 'text-indigo-600 hover:bg-indigo-50'
            }`}
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
            <span>Précédent</span>
          </button>
          
          <button 
            onClick={nextQuestion}
            className="px-10 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 transition-all active:scale-95 flex items-center space-x-2"
          >
            <span>{currentIdx === quiz.questions.length - 1 ? 'Terminer le Quiz' : 'Question Suivante'}</span>
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizPlayer;

// interface QuizPlayerProps {
//   quiz: Quiz;
//   user: User;
//   onComplete: () => void;
//   onCancel: () => void;
// }

// const QuizPlayer: React.FC<QuizPlayerProps> = ({ quiz, user, onComplete, onCancel }) => {
//   const [currentIdx, setCurrentIdx] = useState(0);
//   const [answers, setAnswers] = useState<Record<string, string>>({});
//   const [isFinished, setIsFinished] = useState(false);
//   const [score, setScore] = useState(0);
//   const [timeLeft, setTimeLeft] = useState(60 * quiz.questions.length); // 60s per question

//   useEffect(() => {
//     if (isFinished || timeLeft <= 0) return;
//     const timer = setInterval(() => {
//       setTimeLeft(prev => {
//         if (prev <= 1) {
//           clearInterval(timer);
//           handleSubmit();
//           return 0;
//         }
//         return prev - 1;
//       });
//     }, 1000);
//     return () => clearInterval(timer);
//   }, [isFinished, timeLeft]);

//   const currentQuestion = quiz.questions[currentIdx];

//   const handleAnswer = (val: string) => {
//     setAnswers(prev => ({ ...prev, [currentQuestion.id]: val }));
//   };

//   const handleSubmit = () => {
//     let finalScore = 0;
//     quiz.questions.forEach(q => {
//       const userAns = (answers[q.id] || '').trim().toLowerCase();
//       const correctAns = q.correctAnswer.trim().toLowerCase();
//       if (userAns === correctAns) {
//         finalScore += q.points;
//       }
//     });

//     const attempt: QuizAttempt = {
//       id: Math.random().toString(36).substr(2, 9),
//       quizId: quiz.id,
//       userId: user.id,
//       score: finalScore,
//       totalPoints: quiz.questions.reduce((acc, q) => acc + q.points, 0),
//       completedAt: Date.now(),
//       answers
//     };

//     saveAttempt(attempt);
//     setScore(finalScore);
//     setIsFinished(true);
//   };

//   const nextQuestion = () => {
//     if (currentIdx < quiz.questions.length - 1) {
//       setCurrentIdx(prev => prev + 1);
//     } else {
//       handleSubmit();
//     }
//   };

//   if (isFinished) {
//     const totalPossible = quiz.questions.reduce((acc, q) => acc + q.points, 0);
//     const percentage = Math.round((score / totalPossible) * 100);

//     return (
//       <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden animate-in zoom-in duration-300">
//         <div className="bg-indigo-600 p-8 text-center text-white">
//           <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white/30">
//             <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
//             </svg>
//           </div>
//           <h2 className="text-3xl font-bold">Quiz Complété!</h2>
//           <p className="mt-2 text-indigo-100 opacity-90">Excellent travail, {user.username}!</p>
//         </div>
        
//         <div className="p-8 space-y-8">
//           <div className="grid grid-cols-2 gap-4">
//             <div className="bg-slate-50 p-6 rounded-2xl text-center">
//               <p className="text-slate-500 text-sm font-medium uppercase tracking-wider mb-1">Score</p>
//               <p className="text-3xl font-bold text-slate-800">{score} / {totalPossible}</p>
//             </div>
//             <div className="bg-slate-50 p-6 rounded-2xl text-center">
//               <p className="text-slate-500 text-sm font-medium uppercase tracking-wider mb-1">Pourcentage</p>
//               <p className="text-3xl font-bold text-indigo-600">{percentage}%</p>
//             </div>
//           </div>

//           <div className="space-y-4">
//             <h4 className="font-bold text-slate-700">Résultats Détaillés</h4>
//             <div className="space-y-3">
//               {quiz.questions.map((q, idx) => {
//                 const isCorrect = (answers[q.id] || '').trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
//                 return (
//                   <div key={q.id} className={`p-4 rounded-xl border flex items-start space-x-3 ${isCorrect ? 'border-green-100 bg-green-50' : 'border-red-100 bg-red-50'}`}>
//                     <div className={`mt-1 p-1 rounded-full ${isCorrect ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
//                       {isCorrect ? (
//                         <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
//                       ) : (
//                         <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
//                       )}
//                     </div>
//                     <div>
//                       <p className="text-sm font-semibold text-slate-800">Q{idx+1}: {q.prompt}</p>
//                       <p className="text-xs text-slate-500 mt-1">Votre réponse: <span className="font-bold">{answers[q.id] || 'Saute'}</span></p>
//                       {!isCorrect && <p className="text-xs text-green-600 mt-0.5 font-semibold">Correct: {q.correctAnswer}</p>}
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>

//           <button 
//             onClick={onComplete}
//             className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-indigo-100 active:scale-95"
//           >
//             Retour au Tableau de Bord
//           </button>
//         </div>
//       </div>
//     );
//   }

//   const formatTime = (seconds: number) => {
//     const m = Math.floor(seconds / 60);
//     const s = seconds % 60;
//     return `${m}:${s.toString().padStart(2, '0')}`;
//   };

//   const progress = ((currentIdx + 1) / quiz.questions.length) * 100;

//   return (
//     <div className="max-w-3xl mx-auto animate-in slide-in-from-bottom duration-500">
//       <div className="mb-8 flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
//         <button 
//           onClick={() => confirm('Vous êtes sûr de vouloir quitter?') && onCancel()}
//           className="text-slate-400 hover:text-red-500 font-medium text-sm flex items-center space-x-1"
//         >
//           <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
//           <span>Quitter</span>
//         </button>
//         <div className="flex flex-col items-center">
//           <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Question</span>
//           <span className="text-xl font-bold text-slate-800">{currentIdx + 1} / {quiz.questions.length}</span>
//         </div>
//         <div className={`flex flex-col items-end px-4 py-2 rounded-xl ${timeLeft < 30 ? 'bg-red-50 text-red-600' : 'bg-indigo-50 text-indigo-600'}`}>
//           <span className="text-xs font-bold uppercase tracking-widest opacity-70">Temps Restant</span>
//           <span className="text-xl font-bold font-mono">{formatTime(timeLeft)}</span>
//         </div>
//       </div>

//       <div className="h-2 bg-slate-200 rounded-full mb-8 overflow-hidden">
//         <div 
//           className="h-full bg-indigo-600 transition-all duration-300 ease-out"
//           style={{ width: `${progress}%` }}
//         />
//       </div>

//       <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-10">
//         <div className="mb-8">
//           <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full mb-4 uppercase tracking-wider">
//             {currentQuestion.type.replace('_', ' ')}
//           </span>
//           <h2 className="text-2xl font-bold text-slate-800 leading-tight">
//             {currentQuestion.prompt}
//           </h2>
//         </div>

//         <div className="space-y-4">
//           {currentQuestion.type === QuestionType.MCQ && currentQuestion.options?.map((opt, i) => (
//             <button
//               key={i}
//               onClick={() => handleAnswer(opt)}
//               className={`w-full text-left p-6 rounded-2xl border-2 transition-all group flex items-center justify-between ${
//                 answers[currentQuestion.id] === opt 
//                   ? 'border-indigo-600 bg-indigo-50' 
//                   : 'border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
//               }`}
//             >
//               <div className="flex items-center space-x-4">
//                 <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${
//                   answers[currentQuestion.id] === opt ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600'
//                 }`}>
//                   {String.fromCharCode(65 + i)}
//                 </div>
//                 <span className={`text-lg font-medium ${answers[currentQuestion.id] === opt ? 'text-indigo-900' : 'text-slate-700'}`}>
//                   {opt}
//                 </span>
//               </div>
//               {answers[currentQuestion.id] === opt && (
//                 <div className="bg-indigo-600 text-white rounded-full p-1">
//                   <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
//                 </div>
//               )}
//             </button>
//           ))}

//           {currentQuestion.type === QuestionType.TRUE_FALSE && (
//             <div className="grid grid-cols-2 gap-6">
//               {['True', 'False'].map(val => (
//                 <button
//                   key={val}
//                   onClick={() => handleAnswer(val)}
//                   className={`p-10 rounded-2xl border-2 transition-all flex flex-col items-center justify-center space-y-4 ${
//                     answers[currentQuestion.id] === val 
//                       ? 'border-indigo-600 bg-indigo-50' 
//                       : 'border-slate-100 hover:border-indigo-200 hover:bg-slate-50'
//                   }`}
//                 >
//                   <div className={`w-14 h-14 rounded-full flex items-center justify-center ${
//                     answers[currentQuestion.id] === val ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'
//                   }`}>
//                     {val === 'True' ? (
//                       <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
//                     ) : (
//                       <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
//                     )}
//                   </div>
//                   <span className={`text-xl font-bold ${answers[currentQuestion.id] === val ? 'text-indigo-900' : 'text-slate-600'}`}>
//                     {val}
//                   </span>
//                 </button>
//               ))}
//             </div>
//           )}

//           {currentQuestion.type === QuestionType.SHORT_ANSWER && (
//             <div className="space-y-2">
//               <label className="text-sm font-semibold text-slate-400 uppercase tracking-wider px-1">Votre Réponse</label>
//               <input 
//                 type="text"
//                 autoFocus
//                 placeholder="Tapez votre réponse ici..."
//                 value={answers[currentQuestion.id] || ''}
//                 onChange={(e) => handleAnswer(e.target.value)}
//                 className="w-full p-6 text-xl border-2 border-slate-100 rounded-2xl focus:outline-none focus:border-indigo-600 focus:ring-4 focus:ring-indigo-50/50 bg-slate-50 transition-all"
//               />
//             </div>
//           )}
//         </div>

//         <div className="mt-12 flex items-center justify-between">
//           <button 
//             disabled={currentIdx === 0}
//             onClick={() => setCurrentIdx(prev => prev - 1)}
//             className={`px-6 py-3 rounded-xl font-bold flex items-center space-x-2 transition-all ${
//               currentIdx === 0 ? 'opacity-0 pointer-events-none' : 'text-indigo-600 hover:bg-indigo-50'
//             }`}
//           >
//             <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
//             <span>Précédent</span>
//           </button>
          
//           <button 
//             onClick={nextQuestion}
//             className="px-10 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 transition-all active:scale-95 flex items-center space-x-2"
//           >
//             <span>{currentIdx === quiz.questions.length - 1 ? 'Terminer le Quiz' : 'Question Suivante'}</span>
//             <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default QuizPlayer;

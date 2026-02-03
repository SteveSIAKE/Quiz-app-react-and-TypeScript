/**
 * FICHIER: types.ts
 * 
 * Ce fichier contient TOUTES les définitions TypeScript du projet.
 * C'est la source de vérité pour la structure des données.
 * 
 * AVANTAGES:
 * - Type checking complète à la compilation
 * - Autocomplétion IDE
 * - Documentation du code via les types
 * - Réutilisable dans tout le projet
 */

/**
 * ENUM: QuestionType
 * 
 * Énumère les trois types de questions possibles dans un quiz.
 * Les enums offrent une meilleure expérience que les strings simples
 * car TypeScript valide les valeurs au compile-time.
 * 
 * Types:
 * - MCQ: Multiple Choice Question (choix multiples avec 4 options)
 * - TRUE_FALSE: Question oui/non simple
 * - SHORT_ANSWER: Réponse ouverte texte libre
 */
export enum QuestionType {
  MCQ = 'MCQ',
  TRUE_FALSE = 'TRUE_FALSE',
  SHORT_ANSWER = 'SHORT_ANSWER'
}

/**
 * INTERFACE: Question
 * 
 * Structure d'UNE question dans un quiz.
 * Contient tous les champs nécessaires pour joueur et éditer.
 * 
 * Champs:
 * - id: Identifiant unique (généré avec Math.random())
 * - type: Le type de question (MCQ, TRUE_FALSE, etc)
 * - prompt: Le texte de la question
 * - options: Array de 4 choix (obligatoire pour MCQ, undefined sinon)
 * - correctAnswer: La réponse correcte (string normalisée)
 * - points: Points attribués si correcte (par défaut 10)
 * 
 * Exemple:
 * {
 *   id: "abc123",
 *   type: QuestionType.MCQ,
 *   prompt: "Quelle est la capitale de la France?",
 *   options: ["Paris", "Londres", "Berlin", "Madrid"],
 *   correctAnswer: "Paris",
 *   points: 10
 * }
 */
export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  options?: string[]; // For MCQ
  correctAnswer: string;
  points: number;
}

/**
 * INTERFACE: Quiz
 * 
 * Structure d'un QUIZ COMPLET.
 * Un quiz = titre + description + collection de questions.
 * 
 * Champs:
 * - id: Identifiant unique du quiz
 * - title: Titre affiché (ex: "Java Avancé")
 * - description: Texte court décrivant le contenu
 * - category: Classification (ex: "Programmation", "Sciences")
 * - authorId: ID de l'utilisateur qui a créé ce quiz
 * - questions: Array de Question (peut être vide au départ)
 * - createdAt: Timestamp Unix pour tri chronologique
 * 
 * Exemple:
 * {
 *   id: "quiz_001",
 *   title: "Streams Java",
 *   description: "Quiz sur les streams et l'API Collection",
 *   category: "Java",
 *   authorId: "user_123",
 *   questions: [...],
 *   createdAt: 1704067200000
 * }
 */
export interface Quiz {
  id: string;
  title: string;
  description: string;
  category: string;
  authorId: string;
  questions: Question[];
  createdAt: number;
}

/**
 * INTERFACE: QuizAttempt
 * 
 * Enregistre UNE TENTATIVE d'un utilisateur de répondre à un quiz.
 * Créée quand le joueur termine et valide ses réponses.
 * 
 * Champs:
 * - id: Identifiant unique de la tentative
 * - quizId: Référence au quiz joué
 * - userId: Référence à l'utilisateur
 * - score: Points obtenues (ex: 30/50)
 * - totalPoints: Points possibles du quiz
 * - completedAt: Timestamp de fin (pour classement)
 * - answers: Map {questionId -> réponseUtilisateur}
 * 
 * Utilité:
 * - Historique des jeux
 * - Statistiques utilisateur
 * - Classement global
 * 
 * Exemple:
 * {
 *   id: "attempt_001",
 *   quizId: "quiz_001",
 *   userId: "user_123",
 *   score: 35,
 *   totalPoints: 50,
 *   completedAt: 1704067500000,
 *   answers: {
 *     "q1": "Paris",
 *     "q2": "True",
 *     "q3": "algo de tri"
 *   }
 * }
 */
export interface QuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  score: number;
  totalPoints: number;
  completedAt: number;
  answers: Record<string, string>;
}

/**
 * INTERFACE: User
 * 
 * Profil d'un joueur dans l'application.
 * Créé lors du signup et mis à jour à chaque tentative.
 * 
 * Champs:
 * - id: Identifiant unique
 * - username: Pseudo affiché (unique)
 * - password: Hash du mot de passe (stocké localement - PAS sûr en prod!)
 * - stats: Objet avec statistiques agrégées
 *   - totalQuizzesPlayed: Nombre de quiz complétés
 *   - totalScore: Somme de tous les points obtenus
 *   - averageScore: Moyenne des scores
 * 
 * Exemple:
 * {
 *   id: "user_123",
 *   username: "alice_dev",
 *   password: "hashedpwd123",
 *   stats: {
 *     totalQuizzesPlayed: 15,
 *     totalScore: 480,
 *     averageScore: 32.0
 *   }
 * }
 */
export interface User {
  id: string;
  username: string;
  password?: string;
  stats: {
    totalQuizzesPlayed: number;
    totalScore: number;
    averageScore: number;
  };
}

/**
 * TYPE: AppState
 * 
 * Union type qui énumère TOUS LES ÉCRANS POSSIBLES.
 * Utilisé dans App.tsx pour router entre les vues.
 * 
 * États:
 * - AUTH: Écran de login/signup initial
 * - DASHBOARD: Vue principale avec liste des quiz
 * - PLAYING: Mode jeu interactif
 * - EDITING: Création/modification de quiz
 * - PROFILE: Profil personnel avec stats
 * - LEADERBOARD: Classement global
 * 
 * Utilisation:
 * const [view, setView] = useState<AppState>('DASHBOARD');
 * // TypeScript vérifie que 'DASHBOARD' est valide
 */
export type AppState = 'AUTH' | 'DASHBOARD' | 'PLAYING' | 'EDITING' | 'PROFILE' | 'LEADERBOARD';

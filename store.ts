/**
 * FICHIER: store.ts
 * 
 * COUCHE DE PERSISTANCE DES DONNÉES
 * 
 * Cette couche gère TOUTE la communication avec le stockage.
 * Utilise localStorage (stockage navigateur) comme "base de données".
 * 
 * AVANTAGES du pattern:
 * - Un seul endroit pour les opérations de sauvegarde
 * - Facile à remplacer localStorage par une API serveur
 * - Réduit la duplication de code dans les composants
 * - Logique centralisée pour mettre à jour les stats
 * 
 * STRUCTURE:
 * - 3 clés localStorage: USERS_KEY, QUIZZES_KEY, ATTEMPTS_KEY
 * - Chaque clé stocke un JSON stringifié
 */

import { User, Quiz, QuizAttempt } from './types';

// ═══════════════════════════════════════════════════════════════
// CLÉS DE STOCKAGE (constantes pour éviter les typos)
// ═══════════════════════════════════════════════════════════════

const USERS_KEY = 'jq_users';        // Stocke: { [userId]: User }
const QUIZZES_KEY = 'jq_quizzes';    // Stocke: { [quizId]: Quiz }
const ATTEMPTS_KEY = 'jq_attempts';  // Stocke: QuizAttempt[]

// ═══════════════════════════════════════════════════════════════
// UTILISATEURS
// ═══════════════════════════════════════════════════════════════

/**
 * saveUser(user): Sauvegarde ou met à jour un utilisateur
 * 
 * Étapes:
 * 1. Récupère tous les users existants
 * 2. Ajoute/remplace l'utilisateur dans la collection
 * 3. Stringifie et stocke dans localStorage
 * 
 * Utilité:
 * - Création de compte
 * - Mise à jour des stats après chaque tentative
 */
export const saveUser = (user: User) => {
  const users = getUsers();
  users[user.id] = user; // Ajoute ou remplace
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

/**
 * getUsers(): Récupère TOUS les utilisateurs
 * 
 * Retourne: Objet { userId1: User, userId2: User, ... }
 * 
 * Logique de fallback:
 * - Si la clé n'existe pas en localStorage → retourne {}
 * - Cela permet de ne pas avoir d'erreur au premier lancement
 */
export const getUsers = (): Record<string, User> => {
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : {};
};

// ═══════════════════════════════════════════════════════════════
// QUIZ
// ═══════════════════════════════════════════════════════════════

/**
 * saveQuiz(quiz): Sauvegarde un quiz créé ou modifié
 * 
 * Utilisé par:
 * - QuizEditor quand on clique "Sauvegarder Quiz"
 * - Générateur IA après création automatique
 */
export const saveQuiz = (quiz: Quiz) => {
  const quizzes = getQuizzes();
  quizzes[quiz.id] = quiz;
  localStorage.setItem(QUIZZES_KEY, JSON.stringify(quizzes));
};

/**
 * deleteQuiz(quizId): Supprime un quiz par ID
 * 
 * Utilisé par:
 * - Dashboard quand un auteur supprime son quiz
 * 
 * Important: Seul l'auteur peut supprimer (vérifié dans Dashboard.tsx)
 */
export const deleteQuiz = (quizId: string) => {
  const quizzes = getQuizzes();
  delete quizzes[quizId]; // Supprime la clé de l'objet
  localStorage.setItem(QUIZZES_KEY, JSON.stringify(quizzes));
};

/**
 * getQuizzes(): Récupère TOUS les quiz
 * 
 * Retourne: { quizId1: Quiz, quizId2: Quiz, ... }
 * 
 * Format d'objet (pas d'array):
 * - Recherche par ID est O(1)
 * - Suppression est facile (delete obj[key])
 * - Itération est possible (.map, .values(), etc)
 */
export const getQuizzes = (): Record<string, Quiz> => {
  const data = localStorage.getItem(QUIZZES_KEY);
  return data ? JSON.parse(data) : {};
};

// ═══════════════════════════════════════════════════════════════
// TENTATIVES (Quiz Attempts)
// ═══════════════════════════════════════════════════════════════

/**
 * saveAttempt(attempt): Enregistre une tentative et MET À JOUR LES STATS
 * 
 * Deux opérations critiques:
 * 
 * 1. Ajouter la tentative à l'historique
 * 2. Mettre à jour les statistiques de l'utilisateur
 * 
 * Détail du calcul des stats:
 * 
 * Avant:  totalScore = 300, totalQuizzesPlayed = 10, avgScore = 30
 * Tentative rapporte: score = 35
 * 
 * Après:
 * - totalQuizzesPlayed += 1  // 11 quiz joués
 * - totalScore += 35         // 335 points total
 * - averageScore = 335 / 11  // 30.45 points par quiz en moyenne
 * 
 * C'est pourquoi cette fonction DOIT appeler saveUser() à la fin.
 */
export const saveAttempt = (attempt: QuizAttempt) => {
  // Étape 1: Ajouter la tentative
  const attempts = getAttempts();
  attempts.push(attempt);
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(attempts));
  
  // Étape 2: Mettre à jour les stats utilisateur
  const users = getUsers();
  const user = users[attempt.userId];
  
  if (user) {
    // Mise à jour des champs de stats
    user.stats.totalQuizzesPlayed += 1;
    user.stats.totalScore += attempt.score;
    
    // Recalcul de la moyenne (formule mathématique)
    // avgScore = somme / nombre = totalScore / totalQuizzesPlayed
    user.stats.averageScore = user.stats.totalScore / user.stats.totalQuizzesPlayed;
    
    // Persister les changements
    saveUser(user);
  }
};

/**
 * getAttempts(): Récupère TOUTES les tentatives de TOUS les utilisateurs
 * 
 * Retourne: Array de QuizAttempt
 * 
 * Format d'array (pas d'objet):
 * - Ordre chronologique important pour affichage
 * - Facile de filtrer par userId, quizId, etc
 * - Tri par score pour leaderboard
 */
export const getAttempts = (): QuizAttempt[] => {
  const data = localStorage.getItem(ATTEMPTS_KEY);
  return data ? JSON.parse(data) : [];
};

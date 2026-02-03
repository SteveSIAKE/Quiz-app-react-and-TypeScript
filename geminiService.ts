/**
 * FICHIER: geminiService.ts
 * 
 * INTÉGRATION AVEC L'IA GOOGLE GEMINI
 * 
 * Ce fichier gère la communication avec le modèle Gemini
 * pour générer automatiquement des quiz à partir d'un sujet.
 * 
 * WORKFLOW:
 * 1. Utilisateur saisit un sujet (ex: "Java Streams")
 * 2. Envoyer requête structurée à Gemini
 * 3. Gemini retourne JSON avec 5 questions
 * 4. Parser le JSON et retourner à QuizEditor
 * 
 * AVANTAGE:
 * - Les créateurs peuvent générer des quiz en 2 secondes
 * - Contenu varié et professionnel
 * - Réduit le travail manuel
 */

import { GoogleGenAI, Type } from "@google/genai";
import { QuestionType } from "./types";

// ═══════════════════════════════════════════════════════════════
// INITIALISATION DU CLIENT GEMINI
// ═══════════════════════════════════════════════════════════════

/**
 * Crée une instance GoogleGenAI avec la clé API
 * 
 * La clé vient de process.env.API_KEY
 * En développement, à définir dans .env.local
 * 
 * Important: JAMAIS commiter la clé API directement!
 * Utiliser des variables d'environnement.
 */
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

// ═══════════════════════════════════════════════════════════════
// GÉNÉRATEUR DE QUIZ IA
// ═══════════════════════════════════════════════════════════════

/**
 * generateQuizAI(topic): Génère un quiz complet à partir d'un sujet
 * 
 * PARAMÈTRE:
 * - topic: String (ex: "Algorithmes de tri", "Biologie cellulaire")
 * 
 * RETOURNE: Object avec structure
 * {
 *   title: "...",
 *   description: "...",
 *   category: "...",
 *   questions: [
 *     { type, prompt, options?, correctAnswer, points },
 *     ...
 *   ]
 * }
 * 
 * ÉTAPES INTERNES:
 * 
 * 1. CONSTRUIRE LA REQUÊTE
 * - Utiliser modèle "gemini-3-flash-preview" (version rapide et économique)
 * - Prompt structural: "Create a professional quiz..."
 * - Spécifier: 5 questions, mix de types
 * 
 * 2. SCHEMA DE RÉPONSE (important!)
 * - responseMimeType: "application/json"
 * - responseSchema: Définit EXACTEMENT la structure attendue
 * - Type.OBJECT, Type.ARRAY, Type.STRING, Type.NUMBER
 * - Validation strikte: Gemini doit retourner ce format
 * 
 * 3. EXÉCUTER L'APPEL API
 * - await ai.models.generateContent(...)
 * 
 * 4. PARSER LE JSON
 * - response.text est déjà du JSON valide (forcé par schema)
 * - JSON.parse() le convertit en objet JavaScript
 * 
 * ERREURS POSSIBLES:
 * - API_KEY invalide → Exception (géré dans QuizEditor avec try/catch)
 * - Pas de connexion réseau → Exception
 * - Quota API dépassé → Exception
 * 
 * EXEMPLE D'UTILISATION:
 * try {
 *   const quiz = await generateQuizAI("Java Streams");
 *   console.log(quiz.title); // "Advanced Java Streams"
 * } catch (error) {
 *   alert("Erreur API Gemini");
 * }
 */
export const generateQuizAI = async (topic: string) => {
  // Exécuter l'appel API (c'est une opération asynchrone)
  const response = await ai.models.generateContent({
    // ───────────────────────────────────────────────────────
    // CHOIX DU MODÈLE
    // ───────────────────────────────────────────────────────
    // "gemini-3-flash-preview" = ultra rapide et bon rapport qualité/coût
    // Alternative: "gemini-pro" = plus puissant mais plus lent
    model: "gemini-3-flash-preview",
    
    // ───────────────────────────────────────────────────────
    // LE PROMPT (instructions pour Gemini)
    // ───────────────────────────────────────────────────────
    // Demande structurée qui spécifie:
    // - Créer un quiz "professional" (qualité)
    // - Sur le sujet donné
    // - Exactement 5 questions (constrain la taille)
    // - Mix de types (variation)
    contents: `Create a professional quiz about ${topic}. Include exactly 5 questions with a mix of MCQ, True/False, and Short Answer types.`,
    
    // ───────────────────────────────────────────────────────
    // CONFIGURATION DE LA RÉPONSE
    // ───────────────────────────────────────────────────────
    config: {
      // Format de réponse: JSON (pas du texte brut)
      responseMimeType: "application/json",
      
      // SCHEMA DE RÉPONSE
      // C'est LA partie critique qui force Gemini à retourner
      // EXACTEMENT la structure dont on a besoin
      responseSchema: {
        type: Type.OBJECT, // Racine = objet
        
        // PROPRIÉTÉS ATTENDUES
        properties: {
          // Champ 1: Titre du quiz
          title: { type: Type.STRING },
          
          // Champ 2: Description
          description: { type: Type.STRING },
          
          // Champ 3: Catégorie
          category: { type: Type.STRING },
          
          // Champ 4: Array de questions
          questions: {
            type: Type.ARRAY, // C'est un array
            
            // Chaque élément de l'array est une question
            items: {
              type: Type.OBJECT,
              
              // Structure d'UNE question
              properties: {
                // Type: MCQ, TRUE_FALSE, ou SHORT_ANSWER
                type: { 
                  type: Type.STRING, 
                  description: "MCQ, TRUE_FALSE, or SHORT_ANSWER" 
                },
                
                // Le texte de la question
                prompt: { type: Type.STRING },
                
                // Choix multiples (optionnel)
                // Exemple: ["Paris", "Londres", "Berlin", "Madrid"]
                options: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "Required only for MCQ"
                },
                
                // La bonne réponse (toujours string)
                correctAnswer: { type: Type.STRING },
                
                // Points attribués si correcte
                points: { type: Type.NUMBER }
              },
              
              // Ces champs DOIVENT être présents dans la réponse
              required: ["type", "prompt", "correctAnswer", "points"]
            }
          }
        },
        
        // Ces champs sont OBLIGATOIRES dans la réponse
        required: ["title", "description", "category", "questions"]
      }
    }
  });

  // Retourner l'objet parsé
  // response.text est du JSON valide (grâce au schema)
  return JSON.parse(response.text);
};

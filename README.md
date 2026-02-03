# 🎓 JavaQuiz Master - Plateforme Interactive de Quiz

Une application React moderne pour créer, jouer et partager des quiz sur divers sujets, avec intégration IA pour la génération automatique de contenu.

---

## 📋 Table des Matières

1. [Vue d'ensemble du projet](#vue-densemble)
2. [Étapes de développement](#étapes-de-développement)
3. [Architecture et structure](#architecture)
4. [Installation et démarrage](#installation)
5. [Guide des fonctionnalités](#fonctionnalités)

---

## <a name="vue-densemble"></a>🏗️ Vue d'ensemble du projet

**JavaQuiz Master** est une plateforme complète de quiz construite avec:
- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite (ultra-rapide)
- **Styling**: Tailwind CSS
- **IA**: Google Gemini API (génération de quiz)
- **Stockage**: LocalStorage (pour prototype/démo)

### Points clés de l'architecture:
- **Modèle de données déclaratif** avec TypeScript
- **Gestion d'état centralisée** via React hooks
- **Composants réutilisables** et bien isolés
- **Intégration IA native** pour créer des quiz en secondes

---

## <a name="étapes-de-développement"></a>📦 Étapes de Développement

### **Phase 1: Fondations (types.ts)**
```
Création de l'architecture TypeScript pour tout le projet.
- Définition des interfaces et enums
- Types pour User, Quiz, Question, QuizAttempt
- Gestion d'état AppState (AUTH, DASHBOARD, PLAYING, etc.)
```
**Fichier**: [types.ts](types.ts)

### **Phase 2: Couche de Persistance (store.ts)**
```
Système de sauvegarde et récupération des données.
- Utilise localStorage comme base de données
- Opérations CRUD pour Users, Quizzes, Attempts
- Mise à jour automatique des statistiques utilisateur
- Isolation des clés de stockage avec des constantes
```
**Fichier**: [store.ts](store.ts)

### **Phase 3: Intégration IA (geminiService.ts)**
```
Connexion à Google Gemini pour générer du contenu.
- Requête structurée au modèle Gemini-3-Flash
- Extraction de JSON pour les quiz générés
- Validation du schéma de réponse
- Gestion des erreurs et timeout API
```
**Fichier**: [geminiService.ts](geminiService.ts)

### **Phase 4: Orchestration (App.tsx)**
```
Composant root qui connecte tout le système.
- Routing et navigation entre vues
- Gestion de l'utilisateur et authentification
- Synchronisation des données entre composants
- Persistance de la session utilisateur
```
**Fichier**: [App.tsx](App.tsx)

### **Phase 5: Composants UI (components/)**

#### **5a. AuthForm** - Authentification
```
Écran de login/signup initial
- Validation des identifiants
- Création de compte avec hachage de mot de passe
- Gestion des erreurs d'authentification
```
**Fichier**: [components/AuthForm.tsx](components/AuthForm.tsx)

#### **5b. Navbar** - Navigation
```
Barre de navigation persistante
- Menu de navigation entre Dashboard/Leaderboard/Profile
- Affichage des stats utilisateur
- Bouton de déconnexion
```
**Fichier**: [components/Navbar.tsx](components/Navbar.tsx)

#### **5c. Dashboard** - Hub principal
```
Vue centrale après connexion
- Affichage de tous les quiz disponibles
- Filtrage par titre/description et catégorie
- Boutons pour jouer/éditer/supprimer
- Création de nouveaux quiz
```
**Fichier**: [components/Dashboard.tsx](components/Dashboard.tsx)

#### **5d. QuizPlayer** - Expérience de jeu
```
Interface de réponse aux questions
- Gestion des types de questions (MCQ, True/False, Short Answer)
- Chronomètre avec limite de temps
- Calcul du score en temps réel
- Écran de résultats avec détails
```
**Fichier**: [components/QuizPlayer.tsx](components/QuizPlayer.tsx)

#### **5e. QuizEditor** - Création de contenu
```
Outil pour créer/modifier des quiz
- Interface pour ajouter des questions manuellement
- Intégration Gemini pour génération rapide
- Support de 3 types de questions
- Validation et sauvegarde
```
**Fichier**: [components/QuizEditor.tsx](components/QuizEditor.tsx)

#### **5f. Profile** - Profil utilisateur
```
Tableau de bord personnel
- Statistiques de jeu (score, niveau, moyenne)
- Historique des tentatives
- Liste des quiz créés par l'utilisateur
- Visualisation des performances
```
**Fichier**: [components/Profile.tsx](components/Profile.tsx)

#### **5g. Leaderboard** - Classement global
```
Top 10 des meilleures performances
- Tri par pourcentage de réussite
- Affichage des informations du joueur
- Nom du quiz et date
- Badges pour top 3
```
**Fichier**: [components/Leaderboard.tsx](components/Leaderboard.tsx)

---

## <a name="architecture"></a>🎯 Architecture Technique

### Structure des Fichiers
```
├── types.ts                    # Définitions TypeScript
├── store.ts                    # Gestion localStorage
├── geminiService.ts            # API Gemini
├── App.tsx                     # Composant root
├── components/
│   ├── AuthForm.tsx           # Authentification
│   ├── Navbar.tsx             # Navigation
│   ├── Dashboard.tsx          # Vue principale
│   ├── QuizPlayer.tsx         # Jeu interactif
│   ├── QuizEditor.tsx         # Création de quiz
│   ├── Profile.tsx            # Profil utilisateur
│   └── Leaderboard.tsx        # Classement
├── index.tsx                  # Point d'entrée React
├── vite.config.ts             # Configuration Vite
└── tsconfig.json              # Configuration TypeScript
```

### Flux de Données
```
App (state root)
├── Authentification (localStorage)
├── Quizzes (localStorage)
├── Attempts (localStorage)
└── Utilisateur actif

Composants enfants reçoivent:
- User data
- Quiz data
- Callbacks pour mutations
```

---

## <a name="installation"></a>⚡ Installation et Démarrage

### Prérequis
- Node.js 18+
- npm ou yarn

### Étapes d'installation

1. **Installer les dépendances**
   ```bash
   npm install
   ```

2. **Configurer l'API Gemini**
   - Créer un fichier `.env.local` à la racine
   - Ajouter votre clé API:
   ```
   VITE_GEMINI_API_KEY=votre_clé_api_gemini
   ```
   - Obtenir une clé sur [Google AI Studio](https://aistudio.google.com)

3. **Lancer le serveur de développement**
   ```bash
   npm run dev
   ```
   - L'app est accessible sur `http://localhost:5173`

4. **Build pour production**
   ```bash
   npm run build
   ```

---

## <a name="fonctionnalités"></a>🚀 Guide des Fonctionnalités

### 1️⃣ Authentification
- Créer un compte avec pseudo + mot de passe
- Les données sont sauvegardées localement
- Persistance de session sur rechargement

### 2️⃣ Création de Quiz
**Méthode manuelle**: Ajouter questions par questions
**Méthode IA**: Saisir un sujet → Gemini génère 5 questions

### 3️⃣ Types de Questions
- **MCQ (Multiple Choice)**: 4 options avec une réponse correcte
- **True/False**: Question simple oui/non
- **Short Answer**: Réponse texte libre

### 4️⃣ Système de Jeu
- Timer automatique (60s par question)
- Résultats immédiats après completion
- Stockage des tentatives

### 5️⃣ Profil & Statistiques
- Score total et pourcentage moyen
- Niveau calculé (1 niveau = 5 quiz joués)
- Historique complet des tentatives

### 6️⃣ Classement Global
- Top 10 des meilleures tentatives
- Triés par pourcentage de réussite
- Badges pour les 3 premiers

---

## 🔧 Technos Clés

| Tech | Utilisation |
|------|------------|
| **React 19** | Framework UI moderne |
| **TypeScript** | Type safety complet |
| **Vite** | Build ultra-rapide (HMR) |
| **Tailwind CSS** | Styling utility-first |
| **Google Gemini** | Génération de contenu IA |
| **LocalStorage** | Persistance de données |

---

## 📝 Notes pour les Juniors

Chaque fichier contient des commentaires détaillés expliquant:
- Le but de chaque fonction
- La logique des calculs
- Les patterns utilisés
- Les bonnes pratiques React

**Sections clés à étudier**:
1. Comment les types TypeScript structurent le code
2. Comment les hooks React gèrent l'état
3. Comment les callbacks remontent les événements
4. Comment l'intégration IA fonctionne

---

## 🎨 Design System

L'app utilise une palette cohérente:
- **Primaire**: Indigo-600
- **Succès**: Émeraude
- **Alerte**: Rouge
- **Arrière-plan**: Slate (gris neutre)

Tous les composants sont réutilisables et responsifs avec Tailwind CSS.

---

Bon exploration du code! 🚀

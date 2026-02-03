# 🎯 JavaQuiz Master - Résumé Rapide

## Fichiers Principaux (Ordre de Lecture)

### 1. **types.ts** - Architecture de Données
- `QuestionType` enum (MCQ, TRUE_FALSE, SHORT_ANSWER)
- `Question` interface (structure d'une question)
- `Quiz` interface (collection de questions)
- `QuizAttempt` interface (résultats d'une tentative)
- `User` interface (profil utilisateur)
- `AppState` type (écrans de l'app)

**À comprendre**: La structure de chaque donnée

---

### 2. **store.ts** - Persistance
Opérations CRUD sur localStorage:
- `saveUser()` / `getUsers()`
- `saveQuiz()` / `getQuizzes()` / `deleteQuiz()`
- `saveAttempt()` / `getAttempts()`

**À comprendre**: Comment les données sont stockées et mises à jour

---

### 3. **geminiService.ts** - IA
- `generateQuizAI(topic)` → génère 5 questions avec Gemini

**À comprendre**: Appel API avec schéma JSON

---

### 4. **App.tsx** - Orchestre Tout
- Gère `currentUser`, `view`, `quizzes`, `attempts`
- Fait le routing entre les 6 écrans
- Passe les callbacks aux composants

**À comprendre**: Flux de données et navigation

---

### 5. **Composants** (dans components/)
1. **AuthForm.tsx** - Login/Signup
2. **Navbar.tsx** - Barre de navigation
3. **Dashboard.tsx** - Liste des quiz + filtres
4. **QuizPlayer.tsx** - Mode jeu interactif
5. **QuizEditor.tsx** - Création/édition de quiz
6. **Profile.tsx** - Profil utilisateur
7. **Leaderboard.tsx** - Top 10

---

## Architecture Visuelle

```
LOGIN → DASHBOARD ← PLAYQUIZ
  ↓         ↓
  └─ EDITING
           ↓
      PROFILE/LEADERBOARD
```

---

## Flux Clés

### Authentification
```
AuthForm → handleAuth() → App stocke user → DASHBOARD
```

### Jeu
```
Dashboard → play() → QuizPlayer → submit() → save stats → Profile
```

### Création
```
Dashboard → create() → QuizEditor (IA ou manuel) → save → DASHBOARD
```

---

## Technos

| Tech | Rôle |
|------|------|
| **React 19** | Framework UI |
| **TypeScript** | Type safety |
| **Vite** | Builder ultra-rapide |
| **Tailwind** | Styling |
| **Gemini API** | IA quiz generation |
| **LocalStorage** | Persistance |

---

## Concepts React À Maîtriser

1. **useState** - État local
2. **useEffect** - Initialisation et side effects
3. **useCallback** - Optimisation des callbacks
4. **Props & Callbacks** - Communication parent-enfant
5. **Conditional Rendering** - Affichage basé sur l'état

---

## Résumé par Fichier

### types.ts
```
QuestionType enum (3 types)
↓
Question interface
↓
Quiz interface (+ questions)
↓
QuizAttempt interface (résultat)
↓
User interface (profil + stats)
↓
AppState type (routing)
```

### store.ts
```
USERS_KEY    → Record<userId, User>
QUIZZES_KEY  → Record<quizId, Quiz>
ATTEMPTS_KEY → QuizAttempt[]

Les stats utilisateur se mettent à jour dans saveAttempt()
```

### geminiService.ts
```
generateQuizAI(topic)
├─ Crée prompt structuré
├─ Défini schema JSON strict
├─ Appelle Gemini API
└─ Retourne Quiz object
```

### App.tsx
```
État global:
- currentUser
- view ('AUTH' | 'DASHBOARD' | 'PLAYING' | 'EDITING' | 'PROFILE' | 'LEADERBOARD')
- activeQuiz
- quizzes array
- attempts array

Lifecycle:
- useEffect: restaure user + charge data
- handleAuth: connecte
- startQuiz: lance jeu
- finishQuiz: revient + actualise data
```

### AuthForm.tsx
```
useState: isLogin, username, password, error
handleSubmit:
- Valide champs
- Si login: compare credentials
- Si register: crée user + saveUser()
- onAuth() → App connecte
```

### Dashboard.tsx
```
Filtres:
- filter (texte)
- category (dropdown)

Affichage:
- Grid de quiz cards
- Play button
- Edit/Delete (si auteur)
```

### QuizPlayer.tsx
```
État:
- currentIdx (question actuelle)
- answers (réponses utilisateur)
- timeLeft (chronomètre)
- isFinished (fin de jeu)

Affichage:
- Une question à la fois
- 3 types d'input (MCQ, True/False, Short Answer)
- Previous/Next buttons
- Timer
- Résultats avec feedback
```

### QuizEditor.tsx
```
Deux modes:
- Création: quiz = null
- Édition: quiz = Quiz existant

Fonctionnalités:
- Ajouter questions manuellement
- Générer avec IA (Gemini)
- Éditer chaque question
```

### Profile.tsx
```
Affiche:
- Avatar + infos utilisateur
- Statistiques (quizzes joués, score moyen, niveau)
- Historique des tentatives
- Barres de progression
```

### Leaderboard.tsx
```
Affiche:
- Top 10 des tentatives (triées par %)
- Badges pour top 3
- Infos du joueur + quiz
```

---

## Points Clés À Retenir

1. **Types d'abord** - TypeScript valide tout
2. **State management centralisé** - App est la source de vérité
3. **Callbacks remontent** - Les enfants communiquent via callbacks
4. **Validation partout** - Avant de sauvegarder
5. **Séparation des concerns** - store ≠ components ≠ API

---

## Prochaines Étapes pour Apprendre

1. Parcourir `DEVELOPMENT_GUIDE.md` pour les concepts
2. Lire `types.ts` pour comprendre la structure
3. Lire `App.tsx` pour voir l'orchestration
4. Puis lire chaque composant
5. Essayer d'ajouter une feature (ex: "Meilleur Score")

---

Bon apprentissage! 🚀

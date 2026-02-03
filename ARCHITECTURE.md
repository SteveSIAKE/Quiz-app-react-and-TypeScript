# 📐 Architecture et Structure du Code

## Vue d'Ensemble du Projet

```
JavaQuiz Master/
├── src/
│   ├── types.ts                      # 🏗️  Définitions TypeScript
│   ├── store.ts                      # 💾 Persistance localStorage
│   ├── geminiService.ts              # 🤖 API Gemini
│   ├── App.tsx                       # 🎮 Composant root (orchestration)
│   ├── index.tsx                     # ⚡ Point d'entrée React
│   ├── components/
│   │   ├── AuthForm.tsx              # 🔐 Login/Signup
│   │   ├── Navbar.tsx                # 🧭 Navigation
│   │   ├── Dashboard.tsx             # 📊 Liste quiz + filtres
│   │   ├── QuizPlayer.tsx            # 🎯 Mode jeu
│   │   ├── QuizEditor.tsx            # ✏️  Création quiz
│   │   ├── Profile.tsx               # 👤 Profil utilisateur
│   │   └── Leaderboard.tsx           # 🏆 Classement
│   ├── vite.config.ts                # ⚙️  Configuration Vite
│   └── tsconfig.json                 # 🔧 Configuration TypeScript
├── package.json                      # 📦 Dépendances
└── README.md                         # 📖 Documentation (celle-ci!)
```

---

## Diagramme de Flux de Données

### 1. Application State Tree (App.tsx)

```
App
├── currentUser: User | null          (Utilisateur connecté)
├── view: AppState                    (Écran actuel)
├── activeQuiz: Quiz | null           (Quiz en jeu/édition)
├── quizzes: Quiz[]                   (Tous les quiz)
└── attempts: QuizAttempt[]           (Tous les résultats)

Enfants:
├── Navbar (si connecté)
├── main
│   ├── AuthForm (si view = 'AUTH')
│   ├── Dashboard (si view = 'DASHBOARD')
│   ├── QuizPlayer (si view = 'PLAYING')
│   ├── QuizEditor (si view = 'EDITING')
│   ├── Profile (si view = 'PROFILE')
│   └── Leaderboard (si view = 'LEADERBOARD')
└── footer
```

### 2. Flux d'une Tentative de Quiz

```
1. Dashboard affiché
   ↓
2. Utilisateur clique "Play Quiz"
   ↓
   Dashboard.onPlay(quiz)
   ↓
   App.startQuiz(quiz)
   ↓
   activeQuiz = quiz
   view = 'PLAYING'
   ↓
3. QuizPlayer monte avec quiz
   ↓
4. Utilisateur répond aux questions
   ↓
   handleAnswer() met à jour answers{}
   ↓
5. Utilisateur clique "Terminer"
   ↓
   handleSubmit():
   - Calcule score = somme points corrects
   - Crée QuizAttempt object
   - Appelle saveAttempt()
   ↓
   saveAttempt():
   - Ajoute à attempts array dans localStorage
   - Met à jour user.stats:
     * totalQuizzesPlayed += 1
     * totalScore += attempt.score
     * averageScore = totalScore / totalQuizzesPlayed
   - Appelle saveUser()
   ↓
6. setIsFinished(true) affiche résultats
   ↓
7. Utilisateur clique "Retour"
   ↓
   onComplete() → App.finishQuiz()
   ↓
   activeQuiz = null
   view = 'DASHBOARD'
   refreshData()
   ↓
8. Dashboard s'actualise avec nouvelles stats
```

### 3. Cycle Création de Quiz

```
Option A: Création Manuelle
┌─────────────────────┐
│ Dashboard           │
│ "Créer un Quiz"     │
└──────────┬──────────┘
           │ onCreate()
           ↓
    ┌─────────────────┐
    │ QuizEditor      │
    │ quiz = null     │
    └────────┬────────┘
             │
    Ajouter questions manuellement:
    ├─ handleAddQuestion(MCQ)
    ├─ updateQuestion()
    ├─ removeQuestion()
    │
    └─ handleSave()
       ├─ Crée Quiz object
       ├─ Appelle saveQuiz()
       └─ localStorage.setItem(QUIZZES_KEY, ...)

Option B: Création IA
┌──────────────────────────┐
│ QuizEditor               │
│ Saisir sujet "Java"      │
└──────────┬───────────────┘
           │ "Générer avec IA"
           ↓
    ┌──────────────────┐
    │ geminiService    │
    │ generateQuizAI() │
    └────────┬─────────┘
             │ HTTP POST
             ↓
    ┌──────────────────┐
    │ Google Gemini    │
    │ API              │
    └────────┬─────────┘
             │ JSON Response
             ↓
    Questions générées
    setTitle(), setQuestions()
    │
    └─ handleSave() (même que Option A)
```

---

## Dépendances Entre Fichiers

### Graph de Dépendances

```
package.json
    ↓
    ├─ React, React-DOM
    └─ @google/genai (Gemini SDK)

index.tsx
    ↓
    App.tsx
    ├─ components/
    │  ├─ AuthForm.tsx ──→ types.ts ──→ store.ts
    │  ├─ Navbar.tsx ──→ types.ts
    │  ├─ Dashboard.tsx ──→ types.ts ──→ store.ts
    │  ├─ QuizPlayer.tsx ──→ types.ts ──→ store.ts
    │  ├─ QuizEditor.tsx ──→ types.ts ──→ store.ts ──→ geminiService.ts
    │  ├─ Profile.tsx ──→ types.ts
    │  └─ Leaderboard.tsx ──→ types.ts
    ├─ types.ts
    ├─ store.ts
    └─ geminiService.ts ──→ types.ts
```

---

## État & Flux Parent-Enfant

### Props vs State

```
App (Root)
│
├─ state: currentUser, view, quizzes, attempts
│
├─ props → Navbar
│  ├─ user: User (lecture)
│  ├─ setView: () => {} (callback)
│  └─ onLogout: () => {} (callback)
│
├─ props → Dashboard
│  ├─ quizzes: Quiz[] (lecture)
│  ├─ onPlay: (quiz) => {} (callback)
│  ├─ onCreate: () => {} (callback)
│  ├─ onEdit: (quiz) => {} (callback)
│  └─ refreshQuizzes: () => {} (callback)
│
├─ props → QuizPlayer
│  ├─ quiz: Quiz (lecture)
│  ├─ user: User (lecture)
│  ├─ onComplete: () => {} (callback)
│  └─ onCancel: () => {} (callback)
│
└─ props → QuizEditor
   ├─ quiz: Quiz | null (lecture)
   ├─ userId: string (lecture)
   ├─ onSave: () => {} (callback)
   └─ onCancel: () => {} (callback)
```

### Local Component State (Ne pas remonter)

```
AuthForm
├─ isLogin: boolean (toggle login/signup)
├─ username: string (input form)
├─ password: string (input form)
└─ error: string (message erreur)

Dashboard
├─ filter: string (recherche)
└─ category: string (filtre catégorie)

QuizPlayer
├─ currentIdx: number (question actuelle)
├─ answers: Record<string, string> (réponses)
├─ timeLeft: number (chronomètre)
└─ isFinished: boolean (jeu fini)

QuizEditor
├─ title: string
├─ description: string
├─ category: string
├─ questions: Question[]
├─ isGenerating: boolean (Gemini loading)
└─ aiTopic: string (input sujet IA)
```

---

## Patterns de Communication

### 1. Enfant → Parent (Callbacks)

```typescript
// Parent (App.tsx)
const startQuiz = (quiz: Quiz) => {
  setActiveQuiz(quiz);
  setView('PLAYING');
};

<Dashboard onPlay={startQuiz} />
```

```typescript
// Enfant (Dashboard.tsx)
<button onClick={() => onPlay(quiz)}>Play</button>
```

### 2. Parent → Enfant (Props)

```typescript
// Parent
<Dashboard quizzes={quizzes} currentUserId={currentUser?.id} ... />
```

```typescript
// Enfant
interface DashboardProps {
  quizzes: Quiz[];
  currentUserId: string;
}

const Dashboard: React.FC<DashboardProps> = ({ quizzes, currentUserId }) => {
  // ...
};
```

### 3. LocalStorage (Persistance)

```typescript
// Écrire
localStorage.setItem(key, JSON.stringify(data));

// Lire
const data = JSON.parse(localStorage.getItem(key) || '{}');
```

### 4. API Externe (Gemini)

```typescript
// Appel async
const data = await generateQuizAI(topic);

// setState avec résultat
setQuestions(data.questions);
```

---

## Cycle de Vie d'un Rendu React

### Quand le Composant Change

```
User Interaction
├─ onClick, onChange, onSubmit
└─ setState() appelé
   ↓
   Re-render du composant
   ↓
   JSX recalculé
   ↓
   React compare ancien vs nouveau (virtual DOM)
   ↓
   Si différent → DOM réel mis à jour
   ↓
   useEffect des dépendances changées s'exécute
   ↓
   Affichage mis à jour
```

### Cycle d'une Tentative

```
1. Component Mount (QuizPlayer)
   ↓
   useEffect() lance le chronomètre
   ↓
2. User Interaction
   - change réponse → handleAnswer() → setAnswers()
   - clique "Suivant" → setCurrentIdx()
   ↓
   Re-render avec nouvel état
   ↓
3. Fin du Quiz
   - handleSubmit() → setIsFinished(true)
   ↓
   Re-render avec écran résultats
   ↓
4. Component Cleanup (QuizPlayer démonte)
   ↓
   useEffect cleanup: clearInterval(timer)
```

---

## Tableau Récapitulatif des Fichiers

| Fichier | Responsabilité | Dépendances |
|---------|-----------------|-------------|
| **types.ts** | Structures de données | Aucune |
| **store.ts** | CRUD localStorage | types.ts |
| **geminiService.ts** | API Gemini | types.ts, @google/genai |
| **App.tsx** | Orchestre tout | Tous |
| **AuthForm.tsx** | Login/Signup | types.ts, store.ts |
| **Navbar.tsx** | Navigation | types.ts |
| **Dashboard.tsx** | Liste + filtres | types.ts, store.ts |
| **QuizPlayer.tsx** | Mode jeu | types.ts, store.ts |
| **QuizEditor.tsx** | Création | types.ts, store.ts, geminiService.ts |
| **Profile.tsx** | Profil utilisateur | types.ts |
| **Leaderboard.tsx** | Classement | types.ts |

---

## Améliorations Futures (Extension du Projet)

### 1. Backend API
```
Au lieu de localStorage:
├─ POST /auth/login → obtenir JWT token
├─ GET /quizzes → fetch depuis serveur
├─ POST /quiz → créer
├─ DELETE /quiz/:id → supprimer
└─ POST /attempt → sauvegarder résultat
```

### 2. State Management (Si trop complexe)
```
Au lieu de useState dans App:
├─ Redux store
├─ Zustand store
└─ Jotai atoms
```

### 3. Real-time Features
```
WebSocket pour:
├─ Multiplayer quiz
├─ Live leaderboard
└─ Notifications
```

### 4. Validation & Formik
```
Pour les formulaires complexes:
├─ Formik pour state form
├─ Yup pour validation
└─ React Hook Form (alternatif)
```

---

Voilà! Vous avez maintenant une vue complète de l'architecture. 🎯

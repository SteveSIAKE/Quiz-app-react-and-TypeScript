# 📚 Glossaire & Terminologie

## Termes React & TypeScript

### React Basics

| Terme | Définition | Exemple |
|-------|-----------|---------|
| **Component** | Fonction qui retourne du JSX (interface) | `const Dashboard: React.FC = () => { ... }` |
| **Props** | Paramètres passés à un composant | `<Dashboard quizzes={quizzes} />` |
| **State** | Données que le composant gère | `const [count, setCount] = useState(0)` |
| **Render** | Affichage du composant à l'écran | Automatique quand state/props changent |
| **Re-render** | Actualisation après changement state/props | Optimisé par React (ne change que le diff) |
| **JSX** | Syntaxe HTML-like en JavaScript | `<div>Hello {name}</div>` |
| **Virtual DOM** | Représentation en mémoire du DOM | React compares ancien vs nouveau |

### Hooks

| Hook | Utilité | Exemple |
|------|---------|---------|
| **useState** | Gérer état local | `const [isOpen, setIsOpen] = useState(false)` |
| **useEffect** | Side effects (fetch, init, cleanup) | `useEffect(() => { loadData() }, [])` |
| **useCallback** | Mémoriser une fonction | `useCallback(() => { ... }, [deps])` |
| **useContext** | Accéder contexte global | `const user = useContext(UserContext)` |
| **useReducer** | État complexe avec actions | `const [state, dispatch] = useReducer(reducer, initial)` |

### Patterns

| Pattern | Description |
|---------|-------------|
| **Lifting State Up** | Passer state au parent commun |
| **Prop Drilling** | Passer props à travers plusieurs niveaux |
| **Render Props** | Passer une fonction comme prop |
| **Higher-Order Component (HOC)** | Fonction qui retourne un composant |
| **Compound Components** | Composants qui collaborent ensemble |

### TypeScript

| Terme | Définition | Exemple |
|-------|-----------|---------|
| **Interface** | Contrat pour la forme d'un objet | `interface User { id: string; name: string; }` |
| **Type** | Alias pour un type de valeur | `type Status = 'active' \| 'inactive'` |
| **Enum** | Ensemble de constantes nommées | `enum Color { Red = 'RED', Blue = 'BLUE' }` |
| **Generic** | Type paramétrisé | `<T>` ou `Array<T>` |
| **Union Type** | Une valeur parmi plusieurs | `string \| number` |
| **Optional Property** | Propriété optionnelle avec `?` | `password?: string` |

---

## Termes Métier du Projet

### Quiz & Questions

| Terme | Définition |
|-------|-----------|
| **Quiz** | Ensemble de questions sur un sujet |
| **Question** | Une question avec réponse correcte |
| **Attempt** | Tentative d'un utilisateur de répondre à un quiz |
| **Score** | Nombre de points obtenus (somme des points corrects) |
| **Percentage** | Score / TotalPoints * 100 |
| **MCQ** | Multiple Choice Question (4 options) |
| **True/False** | Question oui/non simple |
| **Short Answer** | Question texte libre |

### Utilisateur & Statistiques

| Terme | Définition | Exemple |
|-------|-----------|---------|
| **User** | Profil d'un joueur | `{id, username, password, stats}` |
| **Stats** | Statistiques agrégées | `{totalQuizzesPlayed, totalScore, averageScore}` |
| **totalQuizzesPlayed** | Nombre de quiz complétés | 5 quizzes joués |
| **totalScore** | Somme de tous les points | 150 points total |
| **averageScore** | Moyenne par quiz | 150 / 5 = 30 points par quiz |
| **Level** | Niveau du joueur | `Math.floor(totalQuizzesPlayed / 5) + 1` |

### Navigation & État

| Terme | Définition | Exemple |
|-------|-----------|---------|
| **AppState** | État de navigation actuel | 'AUTH' \| 'DASHBOARD' \| 'PLAYING' \| etc |
| **View** | Écran affiché | Voir AppState |
| **currentUser** | Utilisateur connecté | `{id: '123', username: 'alice', ...}` |
| **activeQuiz** | Quiz en cours de jeu/édition | Quiz objet ou null |
| **Routing** | Navigation entre écrans | setView('DASHBOARD') |

---

## Architecture & Design Patterns

### Concepts

| Concept | Explication |
|---------|-------------|
| **Separation of Concerns** | Chaque fichier responsable d'une chose |
| **Single Source of Truth** | Un seul endroit pour chaque état |
| **DRY (Don't Repeat Yourself)** | Pas de duplication de code |
| **KISS (Keep It Simple, Stupid)** | Privilégier la simplicité |
| **SOLID Principles** | Single, Open/Closed, Liskov, Interface, Dependency |

### Structure

| Terme | Définition |
|-------|-----------|
| **Layer** | Niveau d'abstraction (presentation, logic, data) |
| **Presentation Layer** | Composants React (ce qu'on voit) |
| **Logic Layer** | Hooks, calculs, orchestration |
| **Data Layer** | localStorage, APIs (où vivent les données) |
| **Module** | Fichier ou dossier avec responsabilité claire |

---

## Termes Techniques

### LocalStorage

| Terme | Définition | Exemple |
|-------|-----------|---------|
| **localStorage** | Stockage navigateur (5-10MB) | `localStorage.setItem('key', 'value')` |
| **Persistence** | Données survivent rechargement page | Clé de succès du projet |
| **Serialization** | Convertir objet en string JSON | `JSON.stringify({a: 1})` |
| **Deserialization** | Convertir string JSON en objet | `JSON.parse('{"a": 1}')` |
| **Key** | Identifiant unique pour chaque donnée | `'jq_users'`, `'jq_quizzes'` |

### API & Async

| Terme | Définition | Exemple |
|-------|-----------|---------|
| **API** | Interface de programmation (Application Programming Interface) | Gemini API |
| **async/await** | Syntaxe pour code asynchrone | `const data = await fetch(...)` |
| **Promise** | Objet représentant opération async | `.then()` ou `await` |
| **fetch** | Fonction pour requêtes HTTP | `fetch('https://...')` |
| **Schema** | Structure des données attendues | JSON schema avec types |
| **Response** | Réponse de l'API | JSON objet retourné |

### Performance & Optimisation

| Terme | Définition | Impact |
|-------|-----------|--------|
| **Re-render** | Recalcul du composant | Peut être coûteux |
| **Memoization** | Mettre en cache un résultat | `useCallback`, `useMemo` |
| **Dependency Array** | Liste des dépendances useEffect | `[userId]` relance si userId change |
| **Cleanup Function** | Nettoyer avant re-run effect | `return () => { clearInterval() }` |
| **Virtual DOM** | DOM en mémoire de React | Plus rapide que DOM réel |

---

## Conventions de Nommage du Projet

### Fichiers

```
types.ts              → Définitions TypeScript
store.ts              → Persistance localStorage
service.ts            → Services externes (API)
Component.tsx         → Composants React (PascalCase)
helper.ts             → Fonctions utilitaires
index.tsx             → Point d'entrée
```

### Variables & Fonctions

```typescript
// État
const [isLoading, setIsLoading] = useState(false);  // boolean = "is"
const [count, setCount] = useState(0);             // nombre = pas de préfixe
const [items, setItems] = useState([]);            // array = pluriel
const [user, setUser] = useState(null);            // objet = singulier

// Callbacks
const handleSubmit = () => { };                     // "handle" + action
const onAuth = (user) => { };                      // "on" + event
const startQuiz = () => { };                       // verbe + nom

// Booleans
const isLoading = false;                           // "is"
const hasError = false;                            // "has"
const canDelete = true;                            // "can"
const shouldRender = true;                         // "should"

// Fonctions utilitaires
const formatDate = (date) => { };                  // décrit la transformation
const calculateScore = (answers) => { };          // verbe
const filterByCategory = (items) => { };          // filter + critère
```

### Constantes

```typescript
const USERS_KEY = 'jq_users';        // UPPER_SNAKE_CASE
const MAX_RETRIES = 3;               // Valeurs fixes
const DEFAULT_TIMEOUT = 5000;        // En milliseconds
```

---

## Abréviations Utilisées dans le Code

| Abréviation | Signification |
|------------|--------------|
| **e** | Event (dans `(e: React.FormEvent)`) |
| **q** | Question |
| **a** | Attempt (tentative) |
| **idx** | Index (position dans array) |
| **ts** | TypeScript |
| **tsx** | TypeScript + JSX (React) |
| **MCQ** | Multiple Choice Question |
| **UI** | User Interface |
| **UX** | User Experience |
| **CRUD** | Create, Read, Update, Delete |
| **JWT** | JSON Web Token |
| **API** | Application Programming Interface |
| **JSON** | JavaScript Object Notation |
| **DOM** | Document Object Model |
| **HMR** | Hot Module Replacement (Vite) |

---

## Termes d'Erreurs Courants

| Erreur | Cause | Solution |
|--------|-------|---------|
| **Cannot read property 'x' of undefined** | Variable non initialisée | Ajouter `?.` ou vérifier `if (var)` |
| **TypeError: Expected X got Y** | Type incorrect | Vérifier types TypeScript |
| **Infinite loop in useEffect** | Dépendances manquantes | Ajouter `[]` ou lister les dépendances |
| **State not updating** | Mutation directe de l'état | Créer nouvel objet avec `{...}` |
| **Component not re-rendering** | État correct mais pas d'affichage | Vérifier return/JSX |

---

## Glossaire par Domaine

### React
- Component, Props, State, Render, Hook, useEffect, useState, useCallback, JSX, Virtual DOM

### TypeScript
- Interface, Type, Enum, Generic, Union, Optional (?), Record

### Données
- User, Quiz, Question, QuizAttempt, QuestionType (MCQ, TRUE_FALSE, SHORT_ANSWER)

### État
- currentUser, view (AppState), activeQuiz, quizzes, attempts

### Opérations
- handleAuth, startQuiz, editQuiz, finishQuiz, saveAttempt, generateQuizAI

### Affichage
- Dashboard, QuizPlayer, QuizEditor, Profile, Leaderboard, AuthForm, Navbar

### Persistance
- localStorage, saveUser, saveQuiz, saveAttempt, getUsers, getQuizzes, getAttempts

---

## Ressources de Référence Rapide

### Vérifier un type
```typescript
type MyType = 'OPTION_A' | 'OPTION_B';
// Autocomplétion ✅ si on respecte le type
// Erreur ❌ si typage invalide
```

### Vérifier une structure
```typescript
interface MyInterface {
  id: string;
  name: string;
  tags?: string[];  // optionnel
}
// TypeScript crie si une propriété manque
```

### Déboguer l'état
```typescript
useEffect(() => {
  console.log('État actuel:', { currentUser, view, quizzes });
}, [currentUser, view, quizzes]);
```

### Tracer un callback
```typescript
const handleSubmit = (data) => {
  console.log('handleSubmit appelé avec:', data);
  // ... logique
};
```

---

Bon apprentissage! 📚🚀

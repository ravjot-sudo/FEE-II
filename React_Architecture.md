# React Architecture — OneCompiler Dashboard

## File structure

| File | Responsibility |
|---|---|
| `index.html` | HTML foundation containing `<div id="root"></div>`. |
| `index.jsx` | Entry point: imports React, ReactDOM and App; mounts the application. |
| `App.jsx` | Main component: dashboard logic, state, effects, JSX and inline styles. |
| `package.json` | Project metadata, dependencies and scripts. |

Only index.jsx and App.jsx were supplied. index.html and package.json describe a typical setup and may be managed by OneCompiler.

## Execution flow

```text
Browser loads index.html
        ↓
index.jsx locates the root element
        ↓
ReactDOM.createRoot() creates a rendering root
        ↓
root.render(<App />) renders the main component
        ↓
App reads state and returns JSX
        ↓
React commits the necessary DOM changes
        ↓
Effects run; the user can interact with the dashboard
        ↓
Events update state → React re-renders → UI updates
```

## index.jsx — Entry point

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

document.body.style.margin = '0';
document.body.style.padding = '0';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

- React: library for building component-based interfaces.
- ReactDOM: renders React in the browser DOM.
- App: imports the default export from App.jsx.
- getElementById: locates the HTML container.
- createRoot: creates the React rendering root.
- render: displays the application.
- StrictMode: enables extra development checks; may repeat renders and effect setup/cleanup in development.

## App.jsx — Main application

Your actual dashboard contains these sections:

| Section | Examples |
|---|---|
| Imports | React, useState, useEffect |
| Constants | WALLPAPER_PRESETS, QUICK_LINKS |
| State | currentUser, registeredUsers, now, secondsLeft, showTodo |
| Effects | Save users/session to localStorage, clock interval, timer interval |
| Event handlers | handleLogin, handleRegister, handleAddTodo, toggleTodo, deleteTodo |
| JSX | Authentication modal, clock, profile, wallpaper, task list, quick links and timer |
| Inline styles | styles.root, styles.card, styles.clockTime |

## State and event flow — your to-do list

```text
User types a task
  → onChange calls setTodoInput
  → React updates the input state
  → User submits the form
  → handleAddTodo creates a task
  → Updates guestTodos or registeredUsers
  → React re-renders the task list
  → For logged-in users, useEffect saves registeredUsers to localStorage
```

`useState` stores changing values. `useEffect` synchronizes with external systems, such as browser storage and timers. JSX describes the UI. Event handlers respond to actions. Props pass data from parents to child components.

## Why split into files?

Your current App.jsx contains around 1,500 lines. A possible future structure is:

```text
index.jsx
App.jsx
components/
  Auth.jsx
  Clock.jsx
  Profile.jsx
  Todo.jsx
  Timer.jsx
  Links.jsx
  Wallpaper.jsx
styles.js
```

App.jsx can import these components and pass data/functions through props. Each component handles a distinct responsibility, improving readability, maintenance, reuse and debugging. Separate files are optional, not a React requirement. This is a proposed structure, not a refactoring of your existing code.

## Viva answers

- Entry point: index.jsx starts React and mounts App into the root HTML element.
- Root component: App.jsx contains the main user interface and application logic.
- DOM: browser representation of an HTML document.
- Re-render: React evaluates components again after a state or prop update and commits necessary DOM changes.
- localStorage: browser storage that persists across page refreshes.
- Component architecture: dividing a UI into independent, reusable parts.

## Important limitation

Your current login is a frontend demonstration: passwords are stored in plain text in localStorage. Do not use it for real accounts. Production authentication needs a secure backend and appropriate password hashing/session management. Guest tasks are in React state and are not persisted in your current code.

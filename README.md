# Zorvyn — Fintech Dashboard UI

A clean, interactive, and responsive finance dashboard built with vanilla web technologies. Designed for a modern, frictionless user experience. 

## 🚀 Overview

Zorvyn is an interactive client-side application built without external frameworks to demonstrate sound architectural practices, responsive UI/UX principles, and state management logic.

### Live Preview
Since this application runs entirely in the browser using static files, you can simply clone it and open `index.html` in your web browser. A local web server is recommended for the best experience.

## ✨ Features

- **Dashboard View**: High-level summary of total balance, income, and expenses with animated trend charts built via Chart.js.
- **Transactions Manager**: View, filter, sort, edit, and delete transactions.
- **Insights Tab**: Automated calculations identifying highest spending categories, monthly comparisons, and intelligent budget tips.
- **Role-Based UI (RBAC Simulation)**: Switch seamlessly between Admin (full CRUD rights) and Viewer (read-only mode) natively simulated via state management.
- **Data Persistence**: Transactions are saved natively to LocalStorage—refreshing the page preserves changes!
- **Data Export**: Easily export your transaction history locally as a CSV file.
- **First-Class Dark Mode**: Complete bespoke dark mode theme utilizing CSS variables with smooth transitions.
- **Login Portal**: A polished, premium sign-in interface representing the onboarding pathway.

## 🛠 Tech Stack

- **HTML5 & Vanilla JS (ES6)**: Clean semantic DOM structure, logical component splitting via pure JavaScript.
- **CSS3 (Custom Properties & Animations)**: Extensively styled without a CSS framework (like Tailwind or Bootstrap). Focus is on a premium aesthetic (glassmorphism accents, soft shadows, custom layout grids) leveraging native CSS variables.
- **Chart.js**: Utilized via CDN for highly responsive line, bar, pie, and doughnut visualizations. 

## 📥 Setup Instructions

You have a few ways to run this application:

**1. Using Node.js (Recommended)**
```bash
npx http-server -p 8080 -c-1
```
Open `http://localhost:8080/` in your browser.

**2. VS Code Live Server**
- Open the project folder in VS Code
- Right-click `index.html` and select **"Open with Live Server"**

**3. Direct File Open**
- Simply double click `index.html` on your computer (Chart.js works perfectly fine via CDN over file protocol).

## 🧩 Approach & Architecture

### State Management
Application state is handled via a centralized `state` object running in `app.js`.
```javascript
const state = {
  currentPage: 'dashboard',
  currentRole: 'admin', 
  theme: 'light',
  sortColumn: null,
  sortDirection: 'asc',
  transactions: [ ... ]
};
```
Whenever data mutates (e.g. adding or deleting a transaction), functions update the core state tree, reflect changes into `localStorage`, and selectively re-render required DOM components.

### Styling & CSS Custom Variables
CSS custom properties (`:root`) govern the entire design system. Toggle `[data-theme="dark"]` on the HTML tag, and cascading variables flawlessly flip backgrounds, accents, and shadows across the application. Wait times and media queries exist for fluidity across Mobile, Tablet, and Desktop contexts.

## 🧪 Evaluation Checks
✔️ **Clean & Readable UI** – Typography structured around Google's 'Inter', subtle borders, and modern spacing principles.
✔️ **Handling edge-cases** – Try searching a non-existent transaction. You get a beautifully styled empty-state view.
✔️ **Role-based changes** – Viewing as 'Admin' unlocks Delete/Edit actions & 'Add' buttons. Switch your role in the top-right navbar dropdown to see them vanish gracefully.

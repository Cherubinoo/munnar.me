Frontend structure (React-style)
================================

This folder is organized as a typical React SPA using a component-based
and page-based structure.

Structure:

- `package.json` – Frontend dependencies and scripts (to be filled when you run a real React setup).
- `src/`
  - `main.jsx` – Application entry point.
  - `App.jsx` – Root component that defines routes and layout.
  - `components/` – Reusable UI components (buttons, cards, navbars, etc.).
    - `Navbar.jsx`
    - `Footer.jsx`
    - `DestinationCard.jsx`
  - `pages/` – Route-level components (screens).
    - `HomePage.jsx`
    - `AboutPage.jsx`
  - `styles/` – Global and component-specific styles.
    - `globals.css`

When you build new features:

1. Create a **page** in `src/pages/` (for example `LoginPage.jsx`).
2. Create small **components** in `src/components/` and use them inside the page.
3. Import the page and component into `App.jsx` and wire up routes.


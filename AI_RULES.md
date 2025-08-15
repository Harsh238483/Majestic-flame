# AI Development Rules

This document outlines the technical stack and coding conventions for this project. Following these rules ensures consistency, maintainability, and adherence to the established architecture.

## Tech Stack Overview

This is a modern web application built with the following technologies:

-   **Framework**: React, built and served with Vite for a fast development experience.
-   **Language**: TypeScript for type safety and improved developer experience.
-   **UI Components**: A comprehensive set of accessible and composable components from **shadcn/ui**.
-   **Styling**: **Tailwind CSS** for all utility-first styling, configured in `tailwind.config.ts`.
-   **Routing**: **React Router** (`react-router-dom`) for all client-side routing, managed in `src/App.tsx`.
-   **Backend & Auth**: **Supabase** for the database, authentication, and other backend services.
-   **Data Fetching**: **TanStack Query** for managing server state, caching, and data synchronization with Supabase.
-   **State Management**: React Context API for simple, global client-side state (e.g., Auth, Cart).
-   **Animations**: **Framer Motion** for UI animations and **React Three Fiber** for 3D graphics.
-   **Icons**: **Lucide React** for a consistent and clean icon set.

## Library Usage and Coding Conventions

### 1. UI and Components

-   **Primary Rule**: **ALWAYS** use components from `shadcn/ui` (`@/components/ui/*`) for building the UI. This includes buttons, cards, forms, dialogs, etc.
-   **Custom Components**: If a `shadcn/ui` component is not suitable, create a new, reusable component in `src/components/`. Style it using Tailwind CSS.
-   **Styling**: Use **Tailwind CSS** utility classes for all styling. Avoid writing custom CSS files. All design tokens (colors, spacing, fonts) are defined in `tailwind.config.ts`.
-   **Icons**: Use the `lucide-react` library for all icons to maintain visual consistency.

### 2. Routing

-   All page routes must be defined within the `<Routes>` component in `src/App.tsx`.
-   Use the `Link` component from `react-router-dom` for internal navigation.
-   Page components should be placed in the `src/pages/` directory.

### 3. State Management

-   **Server State**: Use **TanStack Query** (`@tanstack/react-query`) for all data fetching, caching, and mutation operations related to the Supabase backend.
-   **Global Client State**: Use the React Context API for managing global state that is not fetched from the server (e.g., `AuthContext`, `CartContext`, `ThemeContext`).
-   **Local Component State**: Use the `useState` and `useReducer` hooks for state that is local to a single component.

### 4. Backend and Data

-   All interactions with the backend (database, authentication, storage) **MUST** go through the Supabase client.
-   Import the singleton Supabase client from `src/integrations/supabase/client.ts`. Do not create new instances of the client.
-   Use Supabase's JavaScript library methods for queries, mutations, and auth.

### 5. Animations

-   For UI animations (e.g., page transitions, component fade-ins), use the `framer-motion` library.
-   For complex 3D graphics or backgrounds, use `@react-three/fiber` and `@react-three/drei`.

### 6. User Feedback

-   Use the custom `useToast` hook from `@/hooks/use-toast.ts` to display toast notifications for events like successful form submissions, errors, or other important user feedback.

By following these guidelines, we can ensure the codebase remains clean, consistent, and easy to manage.
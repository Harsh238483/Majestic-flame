# AI Development Rules

This document outlines the tech stack and coding conventions for this project to ensure consistency and maintainability when making changes with an AI assistant.

## Tech Stack

-   **Framework**: React with Vite for a fast development experience.
-   **Language**: TypeScript for type safety.
-   **Backend**: Supabase is used for the database, authentication, and other backend services.
-   **UI Components**: Built with `shadcn/ui`, which uses Radix UI primitives and Tailwind CSS.
-   **Styling**: Tailwind CSS is the primary styling solution.
-   **Routing**: `react-router-dom` handles all client-side navigation.
-   **State Management**: React Context is used for global state (e.g., Auth, Cart). For server state, `@tanstack/react-query` is preferred.
-   **3D Graphics**: `@react-three/fiber` and `@react-three/drei` are used for creating 3D elements.
-   **Animations**: `framer-motion` is used for UI animations.

## Library Usage Rules

-   **UI Components**: Always prefer using existing `shadcn/ui` components from `src/components/ui`. If a component needs to be customized, create a new component in `src/components` that wraps or extends the base `shadcn/ui` component.
-   **Styling**: Use Tailwind CSS utility classes directly in your components. Avoid writing custom CSS files.
-   **Backend Interaction**: All communication with the backend must go through the Supabase client located at `src/integrations/supabase/client.ts`. Do not use `fetch` or other methods for interacting with the Supabase API directly.
-   **Type Definitions**: If you add or modify Supabase tables, views, or functions, ensure the corresponding TypeScript types in `src/integrations/supabase/types.ts` are updated to reflect the schema changes.
-   **Routing**: Define all application routes within `src/App.tsx`. Use the `Link` component and `useNavigate` hook from `react-router-dom` for navigation.
-   **3D Elements**: For any 3D graphics, use the components and hooks provided by `@react-three/fiber` and `@react-three/drei`.
-   **File Structure**:
    -   Pages go in `src/pages`.
    -   Reusable components go in `src/components`.
    -   Custom hooks go in `src/hooks`.
    -   Context providers go in `src/contexts`.
    -   Service files (like API helpers) go in `src/services`.
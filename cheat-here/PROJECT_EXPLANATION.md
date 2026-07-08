# Project Explanation

## 1. Project Overview

CheatHere is a student-focused web application designed to make academic work faster, easier, and less stressful. It combines several practical tools that students commonly need while writing essays, reports, and research assignments. The core idea is to provide a polished, fast, and free toolkit for Harvard referencing, citation generation, reference organization, and AI-assisted writing analysis.

At its heart, the project is not just a single feature but a small ecosystem of academic support tools. It is built as a modern React-based web app with a strong emphasis on usability, visual design, and instant results. The product is positioned as a helpful utility for students who need to format citations correctly, save references for later, and check whether a piece of writing may appear AI-assisted.

## 2. What the Product Does

The application helps students with three main areas:

- Citation and referencing: Users can generate citations in common academic styles such as Harvard, APA, MLA, and Chicago.
- Reference management: Users can save lists of references and manage them inside the app.
- AI detection: Users can paste text into an AI detector to get an estimate of how likely the writing is to be AI-assisted.

The product is meant to reduce friction in academic workflows. Instead of manually formatting references or switching between multiple websites, users can do most of the work in one place.

## 3. Main Features

### Referencing Tool

The central tool is the Referencer, which allows users to create citations from information such as:

- URLs
- DOIs
- ISBNs
- YouTube links
- Other source inputs

The tool is built to quickly transform source information into formatted academic references. It is designed to feel immediate and lightweight, giving students a useful result in seconds.

### Saved Reference Lists

Users can save citation lists and revisit them later. This makes it possible to build a collection of sources over time rather than generating each reference in isolation. The dashboard allows users to view saved lists, copy references, remove entries, and load lists back into the referencer for further editing.

### AI Detector

The app includes an AI detector page where users can paste text and receive a score indicating AI-likeness versus human-likeness. The interface is designed to feel like a modern analysis tool, with progress states and detection results shown clearly.

### Landing Experience

The homepage presents the product as a toolkit with a strong visual identity. It highlights the value proposition of the app and introduces the main features through a polished landing experience.

## 4. User Journey

A typical user journey might look like this:

1. A student arrives on the landing page and sees the main features offered.
2. They navigate to the Referencer to generate a citation from a source link or identifier.
3. They copy or save the generated reference into a list for their assignment.
4. Later, they return to the dashboard to manage their saved references.
5. If they want, they can also paste a draft into the AI detector to check for AI-style signals before submission.

The experience is intended to feel fast, simple, and focused on student needs rather than being overly complex.

## 5. Technical Architecture

The project is a frontend-first web application built with React and TypeScript. It uses Vite for development and build tooling, and React Router for navigation between pages.

The application is organized into a set of feature-oriented folders:

- Pages for the main routes such as the landing page, referencer page, dashboard page, and AI detector page.
- Components for UI sections, modals, cards, navigation, and visual elements.
- A tools folder that contains the core referencer engine and its related components.
- A context folder for shared state such as authentication.
- A lib folder for utilities such as citation logic, reference list handling, and integrations.

The app is designed around reusable UI components and modular feature folders rather than a single monolithic page.

## 6. Technologies Used

The stack includes:

- React for the user interface
- TypeScript for type safety and maintainability
- Vite for fast development and bundling
- React Router for page navigation
- Framer Motion for animations and transitions
- Tailwind CSS for styling
- React Icons for interface icons
- PostHog for product analytics and tracking
- Supabase for backend-style data storage and authentication-related functionality
- Netlify Functions for serverless backend logic
- Cheerio for web scraping or content extraction
- Transformers from Hugging Face for AI-related model functionality

The app combines frontend experience with some server-side or serverless logic, especially around content lookup and reference processing.

## 7. How the Project Works

The frontend handles the user experience, visual presentation, and interaction flow. When a user engages with the referencer, the app uses the citation engine and related logic to process input and produce a formatted reference.

When users save lists, those references are persisted through the app’s support layer and can later be fetched, updated, or displayed in the dashboard. The app uses session-based flow and storage for some navigation states, such as loading a saved list back into the referencer.

The AI detector uses a worker-based approach to process text locally or through a model workflow, then returns a probability-style result to the UI. This shows that the project includes more than a simple form; it also includes an interactive AI-assisted analysis experience.

## 8. Product Positioning and Value

The project is positioned as a practical, free, and accessible academic tool for students. Its value comes from combining several helpful capabilities into one polished experience. Rather than acting as a generic website, it is designed to feel like a specialized student toolkit that saves time and reduces the risk of formatting mistakes.

In short, CheatHere is a modern web application that helps students generate citations, manage references, and assess writing patterns in one place. It is built to feel fast, visually polished, and extremely useful for academic work.

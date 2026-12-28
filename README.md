

# SKYBOOK
### AVIATION KNOWLEDGE SYSTEM

**Learn. Understand. Remember. Fly.**

SKYBOOK is a personal aviation learning and knowledge management platform designed to help aviation students and professionals organize, study, and retain essential aviation knowledge in one place.

It combines a bilingual aviation dictionary, study tools, personal notes, reference materials, photo collections, and a PDF library in a single responsive application.

---

## Overview

SKYBOOK provides a structured environment for building aviation knowledge — from essential terminology and aircraft systems to operational references and personal study materials.

The application is designed to work locally in the browser without requiring an account, registration, or backend server.

**Core principles:**
- Aviation-focused learning environment.
- English and Russian language support.
- Local-first data storage.
- Offline-friendly access to saved materials.
- Personal knowledge management.
- Import and export through JSON backups.
- Responsive desktop, tablet, and mobile interface.

## Features

### Aviation Terminology
A bilingual aviation dictionary with:
- English terms and Russian translations.
- Definitions in both languages.
- Practical usage examples.
- Categories and tags.
- Search and filtering.
- Favorites.
- Create, edit, and delete functionality.

### Procedures
A structured knowledge section for aviation procedures and instructional materials, with organized topics and bilingual explanations.

### Flashcards
A learning system for memorizing aviation terminology and concepts:
- English–Russian cards.
- Interactive card flipping.
- Knowledge review.
- Difficult-term practice.
- Learning progress and statistics.

### Notes
A personal aviation notebook for:
- Training notes.
- Study summaries.
- Important explanations.
- Bilingual learning materials.
- Organized categories.

### Reference Library
A centralized collection of aviation reference materials, tables, classifications, and useful documentation.

### Photo Library
An organized visual reference collection with:
- Images.
- Descriptions.
- Categories.
- Tags.

### PDF Library
A personal document library with:
- Local PDF importing.
- In-app document viewing.
- Organized saved materials.
- Access to imported documents without uploading them to an external server.

### Settings & Backup
Tools for managing personal data:
- JSON export.
- JSON import.
- Backup and restoration.
- Local application preferences.
- Personal knowledge management.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Vue 3 | User interface |
| Vite | Development and build tool |
| Pinia | Application state management |
| Vue Router | Navigation |
| SCSS | Styling |
| IndexedDB | Local data storage |
| idb | IndexedDB interface |
| PDF.js | PDF document viewing |
| Lucide Vue Next | Interface icons |
| JSON | Data import and export |

## Design

SKYBOOK uses a **Dark Aviation** visual identity.

The interface is built around a dark navy color palette, aviation-inspired details, clear typography, and a responsive sidebar navigation system.

Design priorities:
- Clean information hierarchy.
- Comfortable long-term reading.
- Consistent navigation.
- Responsive layouts.
- Clear visual distinction between learning materials and reference information.

## Architecture & Data Storage

SKYBOOK follows a local-first architecture.

- No backend server is required.
- No user registration is required.
- Personal application data is stored locally in the browser using IndexedDB.
- JSON files are used for backup, restoration, and data transfer.
- Imported documents and images are managed locally by the application.

**Important:** Browser-local data is not automatically synchronized between devices. Regular backups are recommended. Clearing browser site data may remove locally stored information.

## Installation

### Requirements
- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/MushexAvetisyan/SKYBOOK.git
```

### 2. Open the project directory

```bash
cd SKYBOOK
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

### 5. Build for production

```bash
npm run build
```

The production build is generated in the `dist` directory.

## Project Structure

```text
skybook/
├── public/
├── src/
│   ├── assets/
│   │   └── styles/
│   ├── components/
│   │   └── layout/
│   ├── db/
│   ├── router/
│   ├── stores/
│   ├── views/
│   ├── App.vue
│   └── main.js
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Educational & Safety Disclaimer

SKYBOOK is an independent educational and personal knowledge management project.

Its materials are intended to support learning and knowledge organization. They do not replace:
- Official aviation regulations.
- Approved aircraft documentation.
- Airline manuals and standard operating procedures.
- Approved safety and emergency training.
- Instructions issued by authorized aviation authorities.

Operational and safety-related information must always be checked against current, officially approved documentation.

Translations and educational explanations must not be treated as substitutes for approved procedures.

## Project Goal

The goal of SKYBOOK is to create a comprehensive personal aviation knowledge system — a place where aviation terminology, learning materials, reference documents, and professional knowledge can be organized and developed over time.

**One platform. One knowledge base. A lifetime of learning.**

---

**SKYBOOK — Learn. Understand. Remember. Fly.**


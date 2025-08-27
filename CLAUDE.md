# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `npm run dev` - Start development server (default port 5173)
- `npm run build` - Build for production (TypeScript compilation + Vite build)
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## Project Overview

This is a React-based slide editor application with rich text editing capabilities, built using modern web technologies. The application allows users to create slides with various elements including shapes, text, and images with full transformation controls.

## Core Architecture

### State Management (Jotai + Immer)
- **Central State**: All application state managed through Jotai atoms in `src/state/atoms.ts`
- **Document Model**: Hierarchical structure (Document → Slides → Elements) defined in `src/domain/models.ts`
- **Immutable Updates**: Immer with patches enabled for undo/redo functionality
- **Key Atoms**:
  - `documentAtom` - Main document state
  - `currentSlideIdAtom` - Active slide tracking
  - `selectionAtom` - Element selection state
  - Text editing atoms for rich text functionality

### Canvas System (React-Konva)
- **Canvas Stage**: Primary rendering through `CanvasStage.tsx` using Konva.js
- **Element Rendering**: `LayerElements.tsx` handles rendering of all slide elements (text, shapes, images)
- **Transformation**: `TransformerOverlay.tsx` provides resize/rotate handles with special text handling
- **Text Elements**: Support word wrapping, proper scaling behavior, and rich text editing

### Data Flow Architecture
- **Domain Actions**: `src/domain/actions.ts` contains all state mutation functions
- **Immer Integration**: All updates use `produceWithPatches` for automatic undo/redo history
- **Patch-Based History**: Undo/redo system tracks forward/backward patches
- **React Integration**: Components subscribe to atoms for reactive updates

### Text Editing System
- **Double-click Activation**: Text elements enter edit mode on double-click
- **Rich Text Toolbar**: `TextToolbar.tsx` provides font family, size, color, weight, alignment controls
- **Smart Positioning**: Toolbar automatically positions above/below text to avoid overlap
- **Real-time Updates**: Changes reflect immediately in canvas through atom synchronization

## Key Technical Implementations

### Element Transformation Handling
Text elements have special transformation logic that maintains font size during resize operations (unlike shapes which scale proportionally). This prevents text from appearing pixelated during resize.

### Canvas Event System
- Click/tap handling for selection
- Double-click for text editing activation
- Drag handling for element positioning
- Transform end events for size/position updates

### Immer Patches Requirement
The application requires `enablePatches()` to be called in `main.tsx` for the undo/redo system to function. This enables Immer to generate forward and inverse patches for all state mutations.

## Component Hierarchy

```
App.tsx (main application + toolbar buttons)
├── CanvasStage.tsx (Konva Stage wrapper)
│   ├── LayerElements.tsx (renders all slide elements)
│   ├── TransformerOverlay.tsx (selection/resize handles)
│   └── TextToolbar.tsx (rich text editing, positioned absolutely)
└── useHotkeys.ts (keyboard shortcuts for undo/redo)
```

## Element Types & Properties

All elements extend a base type with position (x,y), size (w,h), z-index, rotation, opacity, and lock state. Text elements additionally support font properties, alignment, and word wrapping. Shape elements support fill colors, strokes, and corner radius.
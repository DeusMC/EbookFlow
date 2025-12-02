# PageTurn - eBook Reader App

## Overview
PageTurn is a mobile eBook reader application built with Expo and React Native. It provides a distraction-free reading experience with support for PDF documents, customizable reading settings, bookmarking, and progress tracking.

## Current State
The app is fully functional with the following features implemented:
- Library management with import functionality
- PDF document viewing with simulated content
- Customizable reading experience (font size, theme, line spacing, margins)
- Bookmarking system
- Reading progress tracking
- Dark/Light/Sepia theme modes
- User profile customization

## Project Architecture

### Navigation Structure
- **MainTabNavigator**: Bottom tab navigation with 2 tabs
  - LibraryTab: Book management and reading
  - SettingsTab: App preferences

### Screen Stack
- **Library Stack**:
  - LibraryScreen: Grid view of imported books
  - BookDetailScreen: Book metadata and reading controls
  - ReaderScreen: Full-screen reading experience
  - HighlightsScreen: Bookmarks and highlights management

- **Settings Stack**:
  - SettingsScreen: User profile and app settings

### Key Files
- `/constants/theme.ts`: Design tokens including ReadingThemes for reader
- `/constants/storage.ts`: Storage keys and data types
- `/hooks/useStorage.ts`: Data persistence hooks
- `/screens/`: All screen components
- `/components/`: Reusable UI components

## Data Storage
Uses AsyncStorage for local persistence:
- Books metadata and reading progress
- User reading preferences
- Bookmarks and highlights
- User profile settings

## Design Guidelines
The app follows iOS 26 liquid glass design principles with:
- Minimal, distraction-free UI
- Three reading themes: Light, Sepia, Dark
- Customizable typography settings
- Smooth animations and transitions

## Recent Changes
- December 2, 2025: Initial MVP implementation
  - Created complete navigation structure
  - Implemented Library screen with book grid
  - Built Reader screen with settings modal
  - Added BookDetail and Highlights screens
  - Created Settings screen with profile customization
  - Added data persistence layer

## User Preferences
- No specific preferences recorded yet

## Technical Notes
- Uses expo-document-picker for file import
- Stores files locally using expo-file-system
- Reading content is currently simulated (placeholder text)
- Real PDF rendering would require react-native-pdf (development build)

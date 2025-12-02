# eBook Reader App - Design Guidelines

## Architecture Decisions

### Authentication
**No Authentication Required** - This is a local-first utility app for personal reading.

**Profile/Settings Screen Required:**
- User-customizable avatar (generate 3 book-themed preset avatars: minimal book icon, reading person silhouette, abstract library symbol)
- Display name field (for personalization)
- App preferences (theme, default font settings, reading preferences)

### Navigation
**Tab Navigation (3 tabs):**
- **Library** (left): Browse and manage eBook collection
- **Reader** (center): Active reading view - primary action
- **Settings** (right): Reading preferences and app settings

Each screen belongs to its respective tab stack. Book detail and reader views are pushed onto the Library stack.

---

## Screen Specifications

### 1. Library Screen
**Purpose:** Browse, search, and manage the eBook collection

**Layout:**
- **Header:** Transparent custom header
  - Left: Avatar button (opens profile)
  - Center: "Library" title
  - Right: Import button icon
  - Search bar below title (collapsible on scroll)
- **Content:** Scrollable grid of book covers
  - 2-column grid on phones, 3-column on tablets
  - Book cards show cover, title, author, reading progress
  - Empty state with "Import your first book" message
- **Safe Area Insets:**
  - Top: `headerHeight + Spacing.xl`
  - Bottom: `tabBarHeight + Spacing.xl`

**Components:**
- Search bar with filter options (All, Reading, Finished)
- Book cover cards with progress indicators
- Sort/filter button (Recent, Title, Author)
- Floating action button (bottom-right) for quick import

---

### 2. Book Detail Screen
**Purpose:** Preview book metadata before opening

**Layout:**
- **Header:** Default navigation with back button
  - Right: More options (Share, Delete)
- **Content:** Scrollable
  - Book cover (large, centered)
  - Title, author, file format badge
  - Reading progress (percentage, last read date)
  - "Continue Reading" / "Start Reading" button
  - Table of contents preview (first 5 chapters)
  - File info (pages, size, format)
- **Safe Area Insets:**
  - Top: `Spacing.xl`
  - Bottom: `insets.bottom + Spacing.xl`

---

### 3. Reader Screen
**Purpose:** Distraction-free reading experience

**Layout:**
- **Header:** Hidden by default, tap center to reveal
  - Semi-transparent overlay
  - Left: Back button
  - Center: Book title (truncated)
  - Right: TOC button
- **Content:** Page view (scrollable for PDF, paginated for ePub)
  - Clean typography optimized for reading
  - Customizable margins and line spacing
  - No other UI elements when header hidden
- **Footer:** Hidden by default, revealed with header
  - Reading progress slider
  - Page indicator (e.g., "45 / 234" or "23%")
- **Floating Elements:** None when reading
- **Safe Area Insets:**
  - Top: `insets.top + Spacing.xl` (when header hidden)
  - Bottom: `insets.bottom + Spacing.xl` (when footer hidden)
  - Dynamic based on header visibility

**Interaction:**
- Tap center of screen: Toggle header/footer
- Tap left/right edges: Previous/next page
- Long press text: Highlight menu (color selection, note, copy)
- Pinch gesture: Zoom (PDF only)
- Swipe gestures: Page turn with smooth animation

---

### 4. Reading Settings Modal
**Purpose:** Customize reading experience without leaving book

**Layout:** Native modal (slides from bottom)
- **Header:** Modal header
  - Left: Cancel
  - Center: "Reading Settings"
  - Right: Done
- **Content:** Scrollable form
  - Font family picker (serif, sans-serif, system)
  - Font size slider (with live preview)
  - Brightness slider
  - Theme toggle (Light, Sepia, Dark)
  - Line spacing options
  - Margin size options
  - Page turn animation toggle
- **Submit/Cancel:** In header

**Safe Area Insets:**
- Top: `Spacing.xl`
- Bottom: `insets.bottom + Spacing.xl`

---

### 5. Table of Contents Modal
**Purpose:** Navigate chapters quickly

**Layout:** Native modal (slides from bottom, 70% height)
- **Header:** Modal header
  - Left: Close
  - Center: "Table of Contents"
- **Content:** Scrollable list
  - Chapter titles with page numbers
  - Current chapter highlighted
  - Nested subsections indented
  - Tap to jump to chapter
- **Safe Area Insets:**
  - Top: `Spacing.xl`
  - Bottom: `insets.bottom + Spacing.xl`

---

### 6. Highlights & Notes Screen
**Purpose:** Review all bookmarks and annotations

**Layout:**
- **Header:** Default navigation
  - Left: Back
  - Center: "Highlights"
  - Right: Filter by color
- **Content:** Scrollable list
  - Grouped by chapter
  - Each highlight shows: colored tag, highlighted text, note (if any), page number
  - Tap to navigate to that page in reader
- **Safe Area Insets:**
  - Top: `Spacing.xl`
  - Bottom: `insets.bottom + Spacing.xl`

---

### 7. Settings Screen
**Purpose:** App-wide preferences and account info

**Layout:**
- **Header:** Transparent custom header
  - Center: "Settings" title
- **Content:** Scrollable form with grouped sections
  - **Profile:** Avatar, display name
  - **Reading Defaults:** Default theme, font, size
  - **Storage:** Cache size, clear cache button
  - **About:** Version, privacy policy, terms (placeholder URLs)
- **Safe Area Insets:**
  - Top: `headerHeight + Spacing.xl`
  - Bottom: `tabBarHeight + Spacing.xl`

---

## Design System

### Color Palette
**Reading Themes (user-selectable):**
- **Light Mode:**
  - Background: `#FFFFFF`
  - Text: `#1A1A1A`
  - UI Elements: `#F5F5F5`
- **Sepia Mode:**
  - Background: `#F4ECD8`
  - Text: `#5C4A2F`
  - UI Elements: `#E8DCC0`
- **Dark Mode:**
  - Background: `#1A1A1A`
  - Text: `#E8E8E8`
  - UI Elements: `#2A2A2A`

**Accent Colors:**
- Primary: `#4A90E2` (blue for interactive elements)
- Success: `#6FCF97` (progress indicators)
- Warning: `#F2C94C`
- Error: `#EB5757`

**Highlight Colors (user-selectable):**
- Yellow: `#FFF59D` (opacity 0.4)
- Green: `#A5D6A7` (opacity 0.4)
- Blue: `#90CAF9` (opacity 0.4)
- Pink: `#F48FB1` (opacity 0.4)

### Typography
**Reading Content:**
- Primary Font: Georgia (serif, optimal for long reading)
- Alternative: System San Francisco (sans-serif option)
- Base Size: 18px (user-adjustable 14-24px)
- Line Height: 1.6 (user-adjustable 1.4-2.0)
- Letter Spacing: 0.2px

**UI Text:**
- Headers: SF Pro Display, 24px, semibold
- Body: SF Pro Text, 16px, regular
- Captions: SF Pro Text, 14px, regular
- Labels: SF Pro Text, 12px, medium

### Visual Design
**Icons:** Use Feather icons from @expo/vector-icons for all UI elements (book, bookmark, search, settings, brightness, font-size, etc.)

**Touchable Feedback:**
- Library cards: Scale to 0.98 on press, subtle shadow
- Buttons: Opacity 0.7 on press
- Reader tap zones: No visual feedback (immersive experience)

**Shadows:** Minimal use
- Book cover cards: `shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 4`
- Floating import button: `shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2`
- Avoid shadows in reader view for distraction-free experience

**Assets Required:**
1. **3 Preset Avatars** (book-themed, minimalist style):
   - Abstract open book icon
   - Reading person silhouette
   - Stack of books symbol
2. **Placeholder Book Covers** (3 generic covers for empty states/demos):
   - Classic literature style
   - Modern minimalist
   - Technical/educational

**Animations:**
- Page turn: Smooth curl animation (300ms ease-out)
- Header/footer reveal: Fade + slide (200ms)
- Theme change: Cross-dissolve (400ms)
- All transitions optimized for 60fps reading smoothness
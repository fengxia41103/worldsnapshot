---
title: World Snapshot redesign following DATA USA patterns
type: plan
jira: none
status: implemented
owner: fengxia
branch: feat-dashboard-next
---

# World Snapshot Redesign Plan
## Following DATA USA Design Patterns

### Current State Analysis
**Current App Structure:**
- Country list with A-Z index navigation
- Indicator list with group by (source/topic)
- Country detail pages with 24 predefined indicator graphs
- Filter drawer with active countries and keywords

**DATA USA Patterns:**
- Homepage with large category cards showing counts
- Search-first approach with prominent search bar
- Browse by dimension (Geography, Industry, Occupation, etc.)
- Clean card-based layouts with thumbnails
- Minimal navigation (Reports, About, Data)
- Profile pages for each entity

---

## Phase 1: Homepage Redesign

### New Homepage Component
**File:** `src/views/Home/index.jsx`

**Layout:**
```
┌─────────────────────────────────────────┐
│  World Snapshot                         │
│  The definitive place to explore        │
│  World Bank economic data               │
│                                         │
│  [Search Bar]                           │
│                                         │
│  ┌──────────┐  ┌──────────┐           │
│  │  300+    │  │  17,000+ │           │
│  │Countries │  │Indicators│           │
│  └──────────┘  └──────────┘           │
│                                         │
│  Browse through economic indicators     │
│  and country profiles                   │
│                                         │
│  Recent Popular Countries:              │
│  [USA] [China] [India] [Brazil]        │
│                                         │
│  Popular Indicators:                    │
│  [GDP] [Population] [Inflation]        │
└─────────────────────────────────────────┘
```

**Features:**
- Hero section with tagline
- Large search bar (global search)
- Two main category cards: Countries & Indicators
- Show counts from Redux store
- Popular/recent items section
- Minimal navigation: Home, Browse, About

---

## Phase 2: Navigation Redesign

### Simplified Top Navigation
**File:** `src/layouts/TopBar/index.jsx`

**Structure:**
```
[World Snapshot Logo] [Browse ▾] [About]
```

**Browse Dropdown:**
- Countries (300+)
- Indicators (17,000+)
- By Topic
- By Source

---

## Phase 3: Search Implementation

### Global Search Component
**File:** `src/components/common/GlobalSearch/index.jsx`

**Features:**
- Search across countries and indicators
- Real-time filtering
- Grouped results (Countries / Indicators)
- Navigate to `/search?q=term`

**Search Results Page:**
**File:** `src/views/SearchResults/index.jsx`

**Layout:**
```
┌─────────────────────────────────────────┐
│  Search: "population"                   │
│                                         │
│  Filters: [All] [Countries] [Indicators]│
│                                         │
│  Countries (5)                          │
│  ├─ USA                                 │
│  ├─ China                               │
│  └─ ...                                 │
│                                         │
│  Indicators (23)                        │
│  ├─ Population, total                   │
│  ├─ Population growth                   │
│  └─ ...                                 │
└─────────────────────────────────────────┘
```

---

## Phase 4: Country List Redesign

### Card-Based Country List
**File:** `src/components/wb/WorldBankCountryList/index.jsx`

**Changes:**
- Remove A-Z index navigation
- Add search/filter at top
- Display as grid of cards (not table)
- Each card shows:
  - Country flag icon (or placeholder)
  - Country name
  - ISO code
  - Region badge
  - Income level badge

**Layout:**
```
┌─────────────────────────────────────────┐
│  Countries (300)                        │
│  [Search...] [Filter by Region ▾]      │
│                                         │
│  ┌──────┐ ┌──────┐ ┌──────┐           │
│  │ USA  │ │China │ │India │           │
│  │ US   │ │ CN   │ │ IN   │           │
│  │East  │ │East  │ │South │           │
│  │Asia  │ │Asia  │ │Asia  │           │
│  └──────┘ └──────┘ └──────┘           │
└─────────────────────────────────────────┘
```

---

## Phase 5: Indicator List Redesign

### Card-Based Indicator List
**File:** `src/components/wb/WorldBankIndicatorList/index.jsx`

**Changes:**
- Remove group by radio buttons from drawer
- Add filter chips at top (Topic, Source)
- Display as list with cards (not table)
- Each card shows:
  - Indicator name
  - Description (truncated)
  - Topic badge
  - Source badge

**Layout:**
```
┌─────────────────────────────────────────┐
│  Indicators (17,000)                    │
│  [Search...] [Topic ▾] [Source ▾]      │
│                                         │
│  ┌─────────────────────────────────────┐│
│  │ GDP per capita                      ││
│  │ Gross domestic product divided...   ││
│  │ [Economy] [World Bank]              ││
│  └─────────────────────────────────────┘│
│  ┌─────────────────────────────────────┐│
│  │ Population, total                   ││
│  │ Total population is based on...     ││
│  │ [Demographics] [World Bank]         ││
│  └─────────────────────────────────────┘│
└─────────────────────────────────────────┘
```

---

## Phase 6: Country Detail Page Redesign

### Profile-Style Country Page
**File:** `src/components/wb/WorldBankCountryDetail/index.jsx`

**Changes:**
- Hero section with country name and key stats
- Remove predefined 24 graphs
- Add indicator selector/search
- Show selected indicators as graphs
- Comparison mode: select other countries

**Layout:**
```
┌─────────────────────────────────────────┐
│  United States                          │
│  Region: North America | Income: High   │
│                                         │
│  [Compare with...] [Add Indicator]     │
│                                         │
│  Selected Indicators:                   │
│  ┌─────────────────────────────────────┐│
│  │ GDP per capita                      ││
│  │ [Graph]                             ││
│  └─────────────────────────────────────┘│
│  ┌─────────────────────────────────────┐│
│  │ Population, total                   ││
│  │ [Graph]                             ││
│  └─────────────────────────────────────┘│
└─────────────────────────────────────────┘
```

---

## Phase 7: Visual Design System

### Color Palette (DATA USA inspired)
```javascript
const theme = {
  primary: '#2E5266',      // Dark blue
  secondary: '#6E8898',    // Medium blue
  accent: '#D3A625',       // Gold
  background: '#FFFFFF',   // White
  surface: '#F5F5F5',      // Light gray
  text: {
    primary: '#2C3E50',
    secondary: '#7F8C8D',
  },
  success: '#27AE60',
  error: '#E74C3C',
}
```

### Typography
- Headings: Bold, large
- Body: Regular, readable (16px base)
- Counts: Extra large, bold

### Components
- Cards: White background, subtle shadow, rounded corners
- Badges: Small, colored, rounded
- Buttons: Minimal, flat design
- Search: Large, prominent, with icon

---

## Phase 8: State Management Updates

### Redux Store Changes
**File:** `src/models/worldbank/index.js`

**Add:**
```javascript
// User preferences
selectedIndicators: [],  // User-selected indicators to display
recentCountries: [],     // Recently viewed countries
recentIndicators: [],    // Recently viewed indicators
```

**New Actions:**
- `addSelectedIndicator(indicatorId)`
- `removeSelectedIndicator(indicatorId)`
- `addRecentCountry(countryCode)`
- `addRecentIndicator(indicatorId)`

---

## Phase 9: Routing Updates

### New Route Structure
**File:** `src/routes.js`

```javascript
const routes = [
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { path: "/", element: <Home /> },                    // NEW
      { path: "search", element: <SearchResults /> },      // NEW
      { path: "browse/countries", element: <CountryList /> },
      { path: "browse/indicators", element: <IndicatorList /> },
      { path: "country/:code", element: <CountryProfile /> },
      { path: "indicator/:id", element: <IndicatorDetail /> },
      { path: "topics/:topic", element: <IndicatorsByTopic /> },
      { path: "sources/:source", element: <IndicatorsBySource /> },
      { path: "about", element: <About /> },
    ],
  },
];
```

---

## Phase 10: Component Hierarchy

### New Component Structure
```
src/
├── views/
│   ├── Home/                    # NEW - Homepage with cards
│   ├── SearchResults/           # NEW - Global search results
│   ├── CountryProfile/          # RENAMED from CountryDetail
│   └── IndicatorDetail/         # NEW - Single indicator view
├── components/
│   ├── common/
│   │   ├── GlobalSearch/        # NEW - Search bar
│   │   ├── CategoryCard/        # NEW - Large count cards
│   │   ├── EntityCard/          # NEW - Country/Indicator cards
│   │   ├── Badge/               # NEW - Topic/Source badges
│   │   └── FilterChips/         # NEW - Filter UI
│   └── wb/
│       ├── CountryCard/         # NEW - Country card component
│       ├── IndicatorCard/       # NEW - Indicator card component
│       ├── IndicatorSelector/   # NEW - Select indicators
│       └── ComparisonSelector/  # NEW - Select countries to compare
```

---

## Implementation Priority

### Sprint 1: Foundation (Week 1)
1. Create new Home view with category cards
2. Update routing
3. Implement global search component
4. Create SearchResults view

### Sprint 2: Lists (Week 2)
5. Redesign CountryList with cards
6. Redesign IndicatorList with cards
7. Create Badge and FilterChips components
8. Update navigation

### Sprint 3: Details (Week 3)
9. Redesign CountryProfile page
10. Create IndicatorSelector component
11. Create ComparisonSelector component
12. Update state management

### Sprint 4: Polish (Week 4)
13. Apply visual design system
14. Add animations/transitions
15. Optimize performance
16. Add loading states
17. Error handling improvements

---

## Key Differences from Current Implementation

### Remove:
- ❌ A-Z index navigation
- ❌ Predefined 24 indicator graphs
- ❌ Filter drawer (replace with inline filters)
- ❌ Group by radio buttons

### Add:
- ✅ Homepage with category cards
- ✅ Global search
- ✅ Card-based layouts
- ✅ User-selected indicators
- ✅ Badge system for categories
- ✅ Recent/popular items
- ✅ Cleaner navigation

### Keep:
- ✅ Redux state management
- ✅ World Bank API integration
- ✅ Multi-country comparison
- ✅ Graph visualization
- ✅ Topic/Source filtering

---

## Technical Considerations

### Performance
- Virtualize long lists (react-window)
- Lazy load images/thumbnails
- Debounce search input
- Cache API responses

### Accessibility
- Keyboard navigation
- ARIA labels
- Focus management
- Screen reader support

### Mobile Responsive
- Stack cards on mobile
- Collapsible filters
- Touch-friendly targets
- Responsive typography

---

## Migration Strategy

### Gradual Rollout
1. Create new routes alongside old ones
2. Add feature flag for new UI
3. Test with subset of users
4. Migrate data/state
5. Deprecate old routes

### Data Migration
- No database changes needed
- Redux store structure updates
- LocalStorage for user preferences

---

## Success Metrics

### User Experience
- Reduced time to find indicators
- Increased engagement with search
- More indicator comparisons
- Better mobile usage

### Technical
- Faster page loads
- Reduced bundle size
- Better Lighthouse scores
- Fewer API calls

---

## Next Steps

1. Review and approve this plan
2. Create detailed component specs
3. Set up new directory structure
4. Begin Sprint 1 implementation
5. Regular progress reviews

---

**Estimated Timeline:** 4 weeks (4 sprints)
**Team Size:** 1-2 developers
**Risk Level:** Medium (significant UI changes)

---

## Outcome

Shipped 2026-12-27. Phases 1 and 3-6, 9 and 10 landed with the curated dashboard
(`docs/plans/completed/curated-dashboard-plan.md`, PR #8). The rest landed on `feat-dashboard-next`.

- [x] Phase 1 Home: hero, search, counts, theme cards, recently viewed, popular countries and
  indicators.
- [x] Phase 2 Navigation: top bar Browse menu (Countries, Indicators, Topics, Sources) and About.
  New `/browse/topics` and `/browse/sources` index pages. The side navigation stays.
- [x] Phase 3 Search: `/search?q=` plus the Ctrl+K palette.
- [x] Phase 4-5 Card lists with filters, "Show more" and debounced search.
- [x] Phase 6 Country profile with ranks and pinned indicators.
- [x] Phase 7 DATA USA palette (`src/theme/brand.js`).
- [x] Phase 8 `selectedIndicators`, `recentCountries`, `recentIndicators`, saved in localStorage.
- [x] Phase 9-10 Routes including `/about`.

Deviations:

- No feature flag or gradual rollout: the old UI was replaced in one PR.
- No `react-window`: lists page with "Show more" instead, which keeps the DOM small without a
  new dependency.
- Error, success and secondary-text colors are darker than the plan's values for contrast.
- Component names follow the existing code (`IndicatorChartCard`, `GroupIndex`) rather than the
  plan's `EntityCard`, `Badge`, `FilterChips`.

Follow-up: none required. Success metrics (time to find, Lighthouse) were not measured.

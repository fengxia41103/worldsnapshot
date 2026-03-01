# Agents Documentation

This document describes the architectural agents (components and modules) in the World Snapshot application - a React-based data visualization platform for economic indicators.

## Application Architecture

**Pattern:** Component-Based Architecture with Class Components  
**Data Flow:** Props drilling with local state management  
**API Integration:** Fetch API with debouncing  
**Rendering:** React 16 class components

## Core Agents

### RootBox (`src/rootbox.jsx`)
**Type:** Root Container Component  
**Pattern:** Stateful Class Component

The main application controller managing country selection and graph configuration.

**State:**
```javascript
{
  countryCode: [],        // Selected countries for comparison
  indicators: [],         // World Bank indicators metadata
  graphs: [...]          // 24 predefined graph configurations
}
```

**Responsibilities:**
- Manages selected countries
- Stores indicator metadata
- Defines 24 economic indicator graphs
- Coordinates data flow to child components
- Handles country and indicator selection

**Predefined Graphs (24):**
1. GNI per capita (Atlas method)
2. GDP per person employed
3. Labor force total
4. Life expectancy at birth
5. Inflation (GDP deflator)
6. Inflation (consumer prices)
7. Real interest rate
8. Fertility rate
9. Population ages 0-14
10. Population ages 15-64
11. Health expenditure (% GDP)
12. Health expenditure per capita
13. Rural population
14. Urban population
15. Population in slums
16. Revenue excluding grants
17. External debt (PPG)
18. Bank non-performing loans
19. Bank capital to assets
20. Broad money growth
21. Exports (% GDP)
22. Imports (% GDP)
23. FDI net inflows
24. Stock market metrics

**Child Components:**
- `CountryBox`: Country selection interface
- `WbIndicators`: Indicator metadata loader
- `WbGraphContainer`: Graph rendering per indicator
- `GDELTBox`: GDELT news integration (optional)

### CountryBox (`src/country.jsx`)
**Type:** Container Component  
**Pattern:** Wrapper around IndexBox

Country selection interface with A-Z index navigation.

**API Endpoint:**
```
http://api.worldbank.org/v2/en/countries?format=json&per_page=1000
```

**Features:**
- A-Z alphabetical index
- Country list grouped by first letter
- Multi-select capability
- Active country highlighting

**Data Transformation:**
```javascript
getItems: (data) => data[1]  // Extract countries from API response
itemMapToIndex: (i) => i.iso2Code.charAt(0)  // Group by first letter
getItemValue: (i) => ({ iso2Code, name })  // Extract country data
```

**Props Passed to IndexBox:**
- `indexes`: A-Z array
- `indexItemUrl`: API endpoint
- `getItems`: Data extractor
- `isIndexActive`: Active index checker
- `isItemActive`: Active item checker
- `itemMapToIndex`: Grouping function
- `getItemValue`: Value extractor
- `getItemRender`: Render function

### IndexBox (`src/index.jsx`)
**Type:** Generic List Component  
**Pattern:** Reusable Index Navigation

A-Z index navigation with item filtering and selection.

**State:**
```javascript
{
  items: [],      // All items from API
  index: "S"      // Currently active index letter
}
```

**Sub-Components:**
- `IndexList`: A-Z navigation bar
- `ItemList`: Filtered items for active index

**Features:**
- Alphabetical index navigation
- Floating action button (mobile)
- Item filtering by index
- Active state management
- Generic item rendering

**Usage Pattern:**
```javascript
<IndexBox
  indexes={['A', 'B', 'C', ...]}
  indexItemUrl="api/endpoint"
  getItems={(data) => extractItems(data)}
  itemMapToIndex={(item) => item.name[0]}
  getItemValue={(item) => item.id}
  getItemRender={(item) => <div>{item.name}</div>}
/>
```

### WbIndicators (`src/wb-indicator.jsx`)
**Type:** Data Loader Component  
**Pattern:** Conditional Rendering

Loads World Bank indicator metadata.

**API Endpoint:**
```
http://api.worldbank.org/v2/indicators?format=json&per_page=17000
```

**Behavior:**
- Checks if indicators already loaded
- If not loaded, renders `AjaxContainer` to fetch
- Calls `handleUpdate` callback with data
- Returns null after loading (no UI)

**Purpose:** Populate indicator metadata for graph configuration

### WbGraphContainer (`src/wb-graph.jsx`)
**Type:** Graph Data Manager  
**Pattern:** Stateful Data Transformer

Fetches and transforms World Bank indicator data for visualization.

**State:**
```javascript
{
  data: [],           // Raw API data
  unifiedData: [],    // Transformed 2D array
  start: "1960",      // Start year
  end: "2015"         // End year
}
```

**API URL Construction:**
```javascript
getUrl(countryCode, indicator) {
  const baseUrl = "http://api.worldbank.org/v2/en/countries/";
  const path = `${countryCode}/indicators/${indicator}`;
  const query = `?date=${start}:${end}&format=json&per_page=1000`;
  return baseUrl + path + query;
}
```

**Data Transformation Pipeline:**

1. **_cleanData(data):** Normalize API response
```javascript
{
  uniqueKey: country + i,
  country: countryCode,
  year: date,
  value: parseFloat(value) || 0,
  category: countryCode,
  text: `${country}-${date}`
}
```

2. **_unifiedData(data):** Convert to 2D array
```javascript
// Uses d3.nest() to group by year and category
// Fills missing values with null
// Returns: { categories: [...], datatable: [[year, val1, val2, ...], ...] }
```

**Behavior:**
- Monitors `countryCode` prop changes
- Fetches data for each country
- Accumulates data in state
- Transforms to unified format
- Passes to `GraphFactory`

### GraphFactory (`src/graph.jsx`)
**Type:** Graph Rendering Orchestrator  
**Pattern:** Factory Pattern

Selects and renders appropriate graph engine based on configuration.

**State:**
```javascript
{
  graphType: "bar",           // bar, line, pie, table
  graphEngine: "highchart"    // highchart, d3, google, metrics, etc.
}
```

**Supported Graph Types:**
- `bar`: Bar/column charts
- `line`: Line charts
- `pie`: Pie charts (one per year)
- `table`: Data table

**Supported Graph Engines:**
- Highcharts (`graph-highchart.jsx`)
- Google Charts (`graph-googlechart.jsx`)
- D3Plus (`graph-d3.jsx`)
- Chart.js (`graph-chartjs.jsx`)
- C3 (`graph-c3.jsx`)
- Plotly (`graph-plotly.jsx`)
- Dygraphs (`graph-dygraphs.jsx`)
- Metrics Graphics (`graph-metrics.jsx`)

**Rendering Logic:**
```javascript
switch (graphType) {
  case "pie":
    // Group data by year, render one pie per year
    return <D3PlusGraphBox data={dataByYear} />;
  
  case "table":
    return <GraphDatatable data={data} />;
  
  default:
    // Render selected engine
    switch (graphEngine) {
      case "highchart": return <HighchartGraphBox />;
      case "google": return <GoogleGraphBox />;
      // ... other engines
    }
}
```

**Features:**
- Engine selection dropdown
- Graph type selection
- Indicator info display
- Footer with data source

### AjaxContainer (`src/ajax.jsx`)
**Type:** Data Fetching Component  
**Pattern:** Fetch Wrapper with Debouncing

Generic AJAX request handler with loading state.

**State:**
```javascript
{
  loading: false  // Prevents duplicate requests
}
```

**Features:**
- Debounced fetching (200ms)
- Loading state management
- Error handling (silent)
- Progress indicator

**Behavior:**
```javascript
componentDidMount() {
  this.debounceGetData();  // Debounced fetch
}

_getData() {
  fetch(apiUrl)
    .then(resp => resp.json())
    .then(json => handleUpdate(json))
    .catch(error => {});  // Silent error handling
}
```

**Props:**
- `apiUrl`: API endpoint
- `handleUpdate`: Callback with response data

**Rendering:** Shows `ProgressBox` while loading

## Graph Engine Agents

### HighchartGraphBox (`src/graph-highchart.jsx`)
**Type:** Highcharts Wrapper  
**Pattern:** Lifecycle-based Rendering

Renders Highcharts visualizations.

**Features:**
- Bar, line, area charts
- Time series support
- Interactive tooltips
- Responsive sizing

**Lifecycle:**
```javascript
componentDidMount() {
  this._renderGraph();  // Initial render
}

componentDidUpdate() {
  this._renderGraph();  // Re-render on data change
}
```

### GoogleGraphBox (`src/graph-googlechart.jsx`)
**Type:** Google Charts Wrapper  
**Pattern:** DataTable-based

Renders Google Charts visualizations.

**Features:**
- Multiple chart types
- Google DataTable format
- Built-in interactivity

**Data Format:**
```javascript
// Converts unified data to Google DataTable
[
  ['Year', 'Country A', 'Country B'],
  ['2020', 50000, 45000],
  ['2021', 51000, 46000]
]
```

### D3PlusGraphBox (`src/graph-d3.jsx`)
**Type:** D3Plus Wrapper  
**Pattern:** D3-based Visualization

Renders D3Plus visualizations (especially pie charts).

**Features:**
- Pie charts
- Bar charts
- Advanced D3 features

### Other Graph Engines
- **ChartJSGraphBox**: Chart.js integration
- **C3GraphBox**: C3.js charts
- **PlotlyGraphBox**: Plotly.js scientific charts
- **DygraphsGraphBox**: Time series charts
- **MetricsGraphBox**: Metrics Graphics charts

### GraphDatatable (`src/graph-table.jsx`)
**Type:** Data Table Component  
**Pattern:** Table Rendering

Renders data as HTML table.

**Features:**
- Tabular data display
- Year columns
- Country rows

## UI Components

### Header (`src/header.jsx`)
**Type:** Header Component  
**Pattern:** Presentational

Application header with branding.

### Footer (`src/footer.jsx`)
**Type:** Footer Component  
**Pattern:** Presentational

Application footer with attribution.

### ProgressBox (`src/progress.jsx`)
**Type:** Loading Indicator  
**Pattern:** Presentational

Loading progress indicator.

### WbIndicatorInfo (`src/wb-indicator-info.jsx`)
**Type:** Info Display  
**Pattern:** Presentational

Displays indicator metadata and description.

## Utility Agents

### Helper (`src/helper.jsx`)
**Type:** Utility Module  
**Pattern:** Pure Functions

**Functions:**
- `randomId()`: Generates unique IDs for React keys

## Application Bootstrap

### Main (`src/main.jsx`)
**Type:** Entry Point  
**Pattern:** Composition

Application root component.

**Structure:**
```javascript
<Page>
  <Header />
  <RootBox />
  <Footer />
</Page>
```

**Rendering:**
```javascript
ReactDom.render(<Page />, document.getElementById("app"));
```

## Data Flow Architecture

### Initialization Flow
```
main.jsx
  → Page
    → RootBox (mounts)
      → WbIndicators (fetches indicators)
        → AjaxContainer
          → fetch API
            → handleUpdate
              → RootBox.setState({ indicators })
      → CountryBox
        → IndexBox
          → AjaxContainer (fetches countries)
            → IndexBox.setState({ items })
```

### User Interaction Flow
```
User selects country
  → CountryBox.setItem
    → RootBox.setCountryCode
      → RootBox.setState({ countryCode })
        → WbGraphContainer (re-renders)
          → AjaxContainer (fetches data per country)
            → WbGraphContainer.handleUpdate
              → WbGraphContainer.setState({ data, unifiedData })
                → GraphFactory
                  → HighchartGraphBox (renders chart)
```

### Data Transformation Flow
```
API Response
  → _cleanData (normalize)
    → [{country, year, value, category, text}, ...]
      → _unifiedData (2D array)
        → {categories: [...], datatable: [[year, val1, val2], ...]}
          → GraphFactory
            → Graph Engine (render)
```

## Component Hierarchy

```
Page
├── Header
├── RootBox
│   ├── CountryBox
│   │   └── IndexBox
│   │       ├── AjaxContainer
│   │       ├── IndexList
│   │       └── ItemList
│   ├── WbIndicators
│   │   └── AjaxContainer
│   ├── WbGraphContainer (×24)
│   │   ├── AjaxContainer (per country)
│   │   └── GraphFactory
│   │       ├── WbIndicatorInfo
│   │       ├── HighchartGraphBox
│   │       ├── GoogleGraphBox
│   │       ├── D3PlusGraphBox
│   │       ├── ChartJSGraphBox
│   │       ├── C3GraphBox
│   │       ├── PlotlyGraphBox
│   │       ├── DygraphsGraphBox
│   │       ├── MetricsGraphBox
│   │       └── GraphDatatable
│   └── GDELTBox (optional)
└── Footer
```

## Design Patterns

### 1. Component Composition
Complex UI built from simple, reusable components.

### 2. Props Drilling
Data passed down through component tree via props.

### 3. Callback Pattern
Child components communicate with parents via callback props.

### 4. Factory Pattern
`GraphFactory` selects appropriate graph engine dynamically.

### 5. Wrapper Pattern
`AjaxContainer` wraps fetch logic for reuse.

### 6. Generic Component Pattern
`IndexBox` is generic, configured via props.

### 7. Lifecycle Management
Class components use lifecycle methods for side effects.

## State Management Strategy

**Pattern:** Local Component State  
**No Global Store:** Each component manages its own state  
**Data Flow:** Unidirectional via props and callbacks

**State Locations:**
- `RootBox`: Country selection, indicators, graph configs
- `IndexBox`: Items list, active index
- `WbGraphContainer`: Raw data, unified data, date range
- `GraphFactory`: Graph type, graph engine
- `AjaxContainer`: Loading state

## API Integration

### World Bank API v2

**Base URL:** `http://api.worldbank.org/v2/en/`

**Endpoints:**
1. **Countries:** `/countries?format=json&per_page=1000`
2. **Indicators:** `/indicators?format=json&per_page=17000`
3. **Data:** `/countries/{code}/indicators/{indicator}?date={start}:{end}&format=json&per_page=1000`

**Response Format:**
```javascript
[
  { page: 1, pages: 1, per_page: 1000, total: 304 },  // Metadata
  [ /* actual data array */ ]                          // Data
]
```

**Data Extraction:**
```javascript
fetch(url)
  .then(resp => resp.json())
  .then(json => {
    const [metadata, data] = json;
    handleUpdate(data);
  });
```

## Performance Considerations

### 1. Debouncing
`AjaxContainer` debounces requests by 200ms to prevent duplicate calls.

### 2. Loading State
Prevents duplicate requests while loading.

### 3. Data Caching
`WbGraphContainer` accumulates data in state (no re-fetching).

### 4. Conditional Rendering
Components return null when no data to render.

### 5. Component Lifecycle
Uses `componentDidMount` for initial data fetch.

## Limitations & Technical Debt

1. **No Global State:** Props drilling can be cumbersome
2. **Class Components:** Older React pattern (pre-hooks)
3. **No Error Boundaries:** Errors can crash entire app
4. **Silent Error Handling:** Fetch errors are swallowed
5. **No TypeScript:** Runtime type checking only via PropTypes
6. **Multiple Graph Engines:** Increases bundle size
7. **Hardcoded Graphs:** 24 graphs defined in RootBox
8. **No Routing:** Single-page application without URL routing
9. **No Code Splitting:** All code loaded upfront
10. **Mixed Concerns:** Data fetching and rendering in same components

## External Dependencies

**Core:**
- `react`: UI library
- `react-dom`: DOM rendering
- `lodash`: Utility functions
- `classnames`: CSS class management
- `d3plus`: D3-based visualizations

**Graph Libraries:**
- `highcharts`: Highcharts
- `chart.js`: Chart.js
- `c3`: C3.js
- `plotly.js`: Plotly
- `dygraphs`: Dygraphs
- `metrics-graphics`: Metrics Graphics

**UI:**
- `react-bootstrap`: Bootstrap components
- `materialize-css`: Material Design CSS

## Future Refactoring Opportunities

1. **Migrate to Hooks:** Convert class components to functional components
2. **Add Redux:** Centralized state management
3. **Add React Router:** URL-based navigation
4. **Error Boundaries:** Graceful error handling
5. **TypeScript:** Static type checking
6. **Code Splitting:** Lazy load graph engines
7. **Single Graph Engine:** Reduce bundle size
8. **API Layer:** Separate data fetching logic
9. **Custom Hooks:** Reusable stateful logic
10. **Testing:** Unit and integration tests

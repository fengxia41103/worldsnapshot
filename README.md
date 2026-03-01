# World Snapshot - Application Design

A React-based data visualization platform for exploring and comparing economic indicators across countries using World Bank Open Data API.

> **Demo:** [A World Snapshot](http://worldsnapshot.s3-website-us-east-1.amazonaws.com/)

## Overview

**Purpose:** Provide visual snapshots of countries' economic and development status  
**Inspiration:** [DATA USA](https://datausa.io/)  
**Data Coverage:** 300+ countries, 17,000+ indicators, 1960-2015  
**Primary Use Case:** Economic research, country comparison, trend analysis

## Technology Stack

### Frontend Framework
- **React 16**: Component-based UI library
- **Class Components**: Stateful components with lifecycle methods
- **JSX**: JavaScript XML syntax

### Styling
- **Materialize CSS**: Material Design framework
- **Custom CSS**: Additional styling

### Data Visualization
**Multiple Chart Engines (8):**
1. **Highcharts**: Primary charting library
2. **Google Charts**: Google's visualization API
3. **D3Plus**: D3-based charts
4. **Chart.js**: Simple canvas charts
5. **C3.js**: D3-based reusable charts
6. **Plotly.js**: Scientific charts
7. **Dygraphs**: Time series charts
8. **Metrics Graphics**: Time series visualization

### Data Layer
- **Fetch API**: Native browser API for HTTP requests
- **Lodash**: Data manipulation utilities
- **D3.js**: Data transformation (via d3.nest)

### Build Tools
- **Webpack**: Module bundler
- **Babel**: JavaScript transpiler
- **npm**: Package manager

## Architecture Overview

### Design Pattern: Component-Based Architecture

```
┌─────────────────────────────────────────┐
│              Page (Root)                │
├─────────────────────────────────────────┤
│  Header                                 │
├─────────────────────────────────────────┤
│  RootBox (Application Controller)      │
│  ├─ CountryBox (Country Selection)     │
│  ├─ WbIndicators (Metadata Loader)     │
│  └─ WbGraphContainer ×24 (Graphs)      │
│     └─ GraphFactory (Engine Selector)  │
│        └─ [Chart Engine]                │
├─────────────────────────────────────────┤
│  Footer                                 │
└─────────────────────────────────────────┘
```

### Data Flow Pattern

**Unidirectional Data Flow:**
```
User Action → Component State Update → Props to Children → Re-render
```

**API Data Flow:**
```
Component Mount
  → AjaxContainer (fetch)
    → API Response
      → handleUpdate callback
        → Parent setState
          → Children re-render with new props
```

### State Management

**Pattern:** Local Component State (No Global Store)

**State Distribution:**
- `RootBox`: Selected countries, indicators metadata, graph configurations
- `IndexBox`: List items, active index letter
- `WbGraphContainer`: Raw data, transformed data, date range
- `GraphFactory`: Graph type, graph engine selection
- `AjaxContainer`: Loading state

## Application Structure

```
worldsnapshot/
├── src/
│   ├── main.jsx                  # Application entry point
│   ├── rootbox.jsx               # Main controller component
│   │
│   ├── country.jsx               # Country selection wrapper
│   ├── country-index.jsx         # Country index component
│   ├── index.jsx                 # Generic A-Z index component
│   │
│   ├── wb-indicator.jsx          # Indicator metadata loader
│   ├── wb-indicator-info.jsx     # Indicator info display
│   ├── wb-graph.jsx              # World Bank graph container
│   │
│   ├── ajax.jsx                  # Generic AJAX wrapper
│   ├── helper.jsx                # Utility functions
│   │
│   ├── graph.jsx                 # Graph factory component
│   ├── graph-highchart.jsx       # Highcharts implementation
│   ├── graph-googlechart.jsx     # Google Charts implementation
│   ├── graph-d3.jsx              # D3Plus implementation
│   ├── graph-chartjs.jsx         # Chart.js implementation
│   ├── graph-c3.jsx              # C3 implementation
│   ├── graph-plotly.jsx          # Plotly implementation
│   ├── graph-dygraphs.jsx        # Dygraphs implementation
│   ├── graph-metrics.jsx         # Metrics Graphics implementation
│   ├── graph-table.jsx           # Data table implementation
│   │
│   ├── header.jsx                # Application header
│   ├── footer.jsx                # Application footer
│   ├── progress.jsx              # Loading indicator
│   │
│   ├── gdelt.jsx                 # GDELT news integration (optional)
│   ├── dhs-graph.jsx             # DHS data graphs (commented out)
│   └── htmlgetter.jsx            # HTML content fetcher
│
├── index.html                    # HTML entry point
├── bundle.js                     # Webpack output
├── package.json                  # Dependencies
└── README.md                     # This file
```

## Core Features

### 1. Country Selection

**Component:** `CountryBox` + `IndexBox`

**Features:**
- A-Z alphabetical index navigation
- 300+ countries from World Bank API
- Multi-select capability
- Active country highlighting
- Floating action button (mobile)

**User Experience:**
1. Click letter in A-Z index
2. View countries starting with that letter
3. Click country to add to comparison
4. Selected countries highlighted
5. Graphs update automatically

**Implementation:**
```javascript
// Generic index component configured for countries
<IndexBox
  indexes={['A', 'B', 'C', ..., 'Z']}
  indexItemUrl="http://api.worldbank.org/v2/en/countries"
  getItems={(data) => data[1]}
  itemMapToIndex={(country) => country.iso2Code.charAt(0)}
  getItemValue={(country) => ({ iso2Code, name })}
  getItemRender={(country) => <div>{country.name}({country.iso2Code})</div>}
/>
```

### 2. Economic Indicator Visualization

**Component:** `WbGraphContainer` + `GraphFactory`

**24 Predefined Indicators:**

**Economic Indicators (7):**
1. GNI per capita (Atlas method)
2. GDP per person employed
3. Labor force total
4. Life expectancy at birth
5. Inflation (GDP deflator)
6. Inflation (consumer prices)
7. Real interest rate

**Demographic Indicators (5):**
8. Fertility rate
9. Population ages 0-14
10. Population ages 15-64
11. Rural population
12. Urban population
13. Population in slums

**Health Indicators (2):**
14. Health expenditure (% GDP)
15. Health expenditure per capita

**Financial Indicators (3):**
16. Bank non-performing loans
17. Bank capital to assets
18. Broad money growth

**Fiscal Indicators (2):**
19. Revenue excluding grants
20. External debt (PPG)

**Trade Indicators (4):**
21. Exports (% GDP)
22. Imports (% GDP)
23. FDI net inflows
24. Stock market metrics

**User Experience:**
1. Select countries from country selector
2. Scroll through 24 indicator graphs
3. Each graph compares selected countries
4. Switch between chart engines (dropdown)
5. View data tables as alternative

### 3. Multi-Engine Chart Rendering

**Component:** `GraphFactory`

**Supported Chart Types:**
- **Bar Charts**: Column comparisons
- **Line Charts**: Time series trends
- **Pie Charts**: Proportional data (one per year)
- **Data Tables**: Tabular view

**Engine Selection:**
Users can switch between 8 different chart engines via dropdown menu.

**Engine Characteristics:**
- **Highcharts**: Professional, interactive, default choice
- **Google Charts**: Simple, fast, Google-hosted
- **D3Plus**: Advanced D3 features, customizable
- **Chart.js**: Lightweight, canvas-based
- **C3.js**: D3-based, reusable patterns
- **Plotly**: Scientific, 3D capable
- **Dygraphs**: Optimized for time series
- **Metrics Graphics**: Clean time series

### 4. Data Transformation Pipeline

**Component:** `WbGraphContainer`

**Pipeline Stages:**

**Stage 1: API Fetch**
```javascript
// Fetch data for each selected country
fetch(`http://api.worldbank.org/v2/en/countries/${countryCode}/indicators/${indicator}?date=1960:2015`)
```

**Stage 2: Data Cleaning**
```javascript
_cleanData(apiResponse) {
  // Normalize to internal format
  return [{
    uniqueKey: `${country}${index}`,
    country: countryCode,
    year: date,
    value: parseFloat(value) || 0,  // Handle nulls
    category: countryCode,
    text: `${country}-${date}`
  }];
}
```

**Stage 3: Data Unification**
```javascript
_unifiedData(cleanedData) {
  // Convert to 2D array format
  // Uses d3.nest() to group by year and country
  // Fills missing values with null
  return {
    categories: ['USA', 'AUS', ...],
    datatable: [
      ['1960', 50000, 45000, ...],
      ['1961', 51000, 46000, ...],
      ...
    ]
  };
}
```

**Stage 4: Visualization**
```javascript
// Pass unified data to chart engine
<HighchartGraphBox
  data={unifiedData}
  title="GNI per capita"
  type="bar"
/>
```

### 5. Generic Index Navigation

**Component:** `IndexBox`

**Reusable Pattern:**
A generic A-Z index component that can be configured for any list.

**Configuration Props:**
- `indexes`: Array of index values (e.g., A-Z)
- `indexItemUrl`: API endpoint
- `getItems`: Extract items from API response
- `isIndexActive`: Determine active index
- `isItemActive`: Determine active item
- `itemMapToIndex`: Map item to index
- `getItemValue`: Extract item value
- `getItemRender`: Render item display

**Use Cases:**
- Country selection (current)
- Indicator browsing (potential)
- Any alphabetically organized list

## Data Sources

### 1. World Bank Open Data API

**Base URL:** `http://api.worldbank.org/v2/en/`

**Endpoints Used:**

**Countries:**
```
GET /countries?format=json&per_page=1000
```
Returns: ~300 countries with metadata

**Indicators:**
```
GET /indicators?format=json&per_page=17000
```
Returns: ~17,000 economic indicators with descriptions

**Indicator Data:**
```
GET /countries/{countryCode}/indicators/{indicatorId}?date={start}:{end}&format=json&per_page=1000
```
Returns: Time series data for specific country and indicator

**Response Format:**
```javascript
[
  {
    page: 1,
    pages: 1,
    per_page: 1000,
    total: 304
  },
  [
    // Actual data array
    { id: "USA", name: "United States", ... },
    { id: "AUS", name: "Australia", ... },
    ...
  ]
]
```

**Data Extraction:**
```javascript
const [metadata, actualData] = apiResponse;
```

### 2. DHS (Demographic and Health Surveys)

**Status:** Commented out in current version

**Potential Indicators:**
- Age-specific fertility rates
- HIV prevalence
- Health outcomes

**API:** `http://api.dhsprogram.com/`

### 3. GDELT (Global Database of Events, Language, and Tone)

**Component:** `GDELTBox` (optional)

**Purpose:** Integrate news events related to selected countries

**Status:** Optional feature, can be enabled

## Technical Implementation Details

### Component Lifecycle

**Typical Component Flow:**

```javascript
class WbGraphContainer extends React.Component {
  constructor(props) {
    super(props);
    this.state = { data: [], unifiedData: [] };
  }

  componentDidMount() {
    // Initial data fetch
    this._getData();
  }

  componentDidUpdate(prevProps) {
    // Re-fetch if country selection changed
    if (prevProps.countryCode !== this.props.countryCode) {
      this._getData();
    }
  }

  render() {
    return <GraphFactory data={this.state.unifiedData} />;
  }
}
```

### AJAX Pattern

**Component:** `AjaxContainer`

**Features:**
- Debounced requests (200ms)
- Loading state management
- Silent error handling
- Progress indicator

**Usage:**
```javascript
<AjaxContainer
  apiUrl="http://api.worldbank.org/v2/countries"
  handleUpdate={(data) => this.setState({ countries: data[1] })}
/>
```

**Implementation:**
```javascript
class AjaxContainer extends React.Component {
  constructor(props) {
    super(props);
    this.state = { loading: false };
    this.debounceGetData = _.debounce(() => this._getData(), 200);
  }

  _getData() {
    if (this.state.loading) return;
    
    this.setState({ loading: true });
    
    fetch(this.props.apiUrl)
      .then(resp => resp.json())
      .then(json => this.props.handleUpdate(json))
      .catch(error => {});  // Silent error handling
  }

  componentDidMount() {
    this.debounceGetData();
  }

  render() {
    return <ProgressBox />;
  }
}
```

### Graph Engine Integration

**Factory Pattern:**

```javascript
class GraphFactory extends React.Component {
  render() {
    const { graphEngine, graphType, data } = this.props;

    switch (graphEngine) {
      case "highchart":
        return <HighchartGraphBox type={graphType} data={data} />;
      
      case "google":
        return <GoogleGraphBox type={graphType} data={data} />;
      
      case "d3":
        return <D3PlusGraphBox type={graphType} data={data} />;
      
      // ... other engines
      
      default:
        return <HighchartGraphBox type={graphType} data={data} />;
    }
  }
}
```

**Engine-Specific Implementation:**

```javascript
class HighchartGraphBox extends React.Component {
  componentDidMount() {
    this._renderGraph();
  }

  componentDidUpdate() {
    this._renderGraph();
  }

  _renderGraph() {
    const { data, title, type } = this.props;
    
    Highcharts.chart(this.containerId, {
      chart: { type: type },
      title: { text: title },
      series: this._formatData(data)
    });
  }

  render() {
    return <div id={this.containerId} />;
  }
}
```

## Performance Considerations

### 1. Debouncing
- AJAX requests debounced by 200ms
- Prevents duplicate API calls
- Reduces server load

### 2. Loading State
- Prevents concurrent requests
- Shows progress indicator
- Improves user experience

### 3. Data Accumulation
- `WbGraphContainer` accumulates data in state
- No re-fetching of existing data
- Reduces API calls

### 4. Conditional Rendering
- Components return null when no data
- Avoids rendering empty states
- Improves performance

### 5. Component Lifecycle
- Uses `componentDidMount` for initial fetch
- Uses `componentDidUpdate` for prop changes
- Efficient re-rendering

## Responsive Design

### Desktop View
- Full navigation bar
- Side-by-side graphs
- Dropdown menus

### Mobile View
- Floating action button for index
- Stacked graphs
- Touch-friendly interactions

### CSS Framework
- Materialize CSS for responsive grid
- Material Design components
- Custom media queries

## Development Workflow

### Setup
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Development Server
- Webpack dev server
- Hot module replacement
- Auto-refresh on changes
- Port: 8080

### Production Build
```bash
# Build bundle
npm run build

# Output: bundle.js, bundle.js.map

# Deploy to S3
aws s3 sync ./dist s3://worldsnapshot/
```

## Deployment

### AWS S3 Static Hosting

**Steps:**
1. Build production bundle: `npm run build`
2. Navigate to dist folder: `cd dist`
3. Install AWS CLI: `pip install awscli`
4. Configure AWS credentials
5. Sync to S3: `aws s3 sync . s3://snapshots.world/`
6. Verify deployment in browser

**S3 Configuration:**
- Static website hosting enabled
- Public read access
- Index document: `index.html`

**Demo URL:** http://worldsnapshot.s3-website-us-east-1.amazonaws.com/

## Design Decisions

### Why Multiple Chart Engines?

**Rationale:**
- Experiment with different visualization libraries
- Compare performance and features
- Provide user choice
- Demonstrate flexibility

**Trade-offs:**
- Larger bundle size
- More dependencies
- Maintenance overhead

### Why Class Components?

**Context:** Pre-React Hooks era (React 16)

**Benefits:**
- Lifecycle methods for side effects
- Local state management
- Well-established patterns

**Modern Alternative:** Functional components with hooks

### Why No Global State?

**Rationale:**
- Simple application structure
- Limited state sharing needs
- Props drilling manageable

**Trade-offs:**
- Props drilling can be verbose
- Harder to scale
- No centralized state logic

**Modern Alternative:** Redux, Context API, or Zustand

### Why Local State Over Redux?

**Rationale:**
- Simpler architecture
- Fewer dependencies
- Easier to understand
- Sufficient for current needs

**When to Use Redux:**
- Complex state interactions
- Many components need same data
- Time-travel debugging needed
- Middleware required

## Limitations & Technical Debt

### Current Limitations

1. **No URL Routing:** Single-page app without deep linking
2. **No State Persistence:** Selections lost on refresh
3. **Silent Error Handling:** Errors not shown to user
4. **Hardcoded Graphs:** 24 graphs defined in code
5. **No Search:** Can't search indicators or countries
6. **No Filtering:** Can't filter by region, income level, etc.
7. **Large Bundle:** All chart engines loaded upfront
8. **No Tests:** No unit or integration tests
9. **No TypeScript:** Runtime type checking only
10. **Mixed Concerns:** Data fetching and rendering coupled

### Technical Debt

1. **Class Components:** Should migrate to hooks
2. **Props Drilling:** Should use Context or Redux
3. **No Code Splitting:** Should lazy load chart engines
4. **No Error Boundaries:** Errors can crash app
5. **Inline Styles:** Should use CSS modules or styled-components
6. **No Accessibility:** Missing ARIA labels, keyboard navigation
7. **No Internationalization:** English only
8. **No Caching:** API responses not cached
9. **No Pagination:** Loads all data at once
10. **No Optimization:** No memoization or virtualization

## Future Enhancements

### Short Term
1. Add React Router for URL-based navigation
2. Implement error boundaries
3. Add loading skeletons
4. Improve mobile experience
5. Add search functionality

### Medium Term
6. Migrate to functional components with hooks
7. Add Redux for state management
8. Implement code splitting
9. Add unit tests
10. Improve accessibility

### Long Term
11. Add TypeScript
12. Implement server-side rendering
13. Add user accounts and saved comparisons
14. Integrate more data sources
15. Add custom indicator selection
16. Implement data export (CSV, JSON)
17. Add sharing functionality
18. Create embeddable widgets
19. Add real-time data updates
20. Implement advanced analytics

## Inspiration & References

### DATA USA
- **URL:** https://datausa.io/
- **Inspiration:** Clean data visualization, intuitive navigation
- **Differences:** World Snapshot focuses on international data

### World Bank Open Data
- **URL:** https://data.worldbank.org/
- **Source:** Primary data source
- **API Docs:** https://datahelpdesk.worldbank.org/knowledgebase/topics/125589

### Chart Libraries
- **Highcharts:** https://www.highcharts.com/
- **Google Charts:** https://developers.google.com/chart
- **D3.js:** https://d3js.org/
- **Chart.js:** https://www.chartjs.org/

## Contributing

### Code Style
- ES6+ JavaScript
- JSX for components
- Lodash for utilities
- Materialize CSS for styling

### Component Guidelines
1. One component per file
2. Clear prop types
3. Descriptive names
4. Reusable where possible
5. Minimal side effects

### Git Workflow
1. Create feature branch
2. Make changes
3. Test locally
4. Commit with descriptive message
5. Push and create pull request

## License

This project is open source and available for educational purposes.

## Contact

For questions or suggestions, please open an issue on GitHub.

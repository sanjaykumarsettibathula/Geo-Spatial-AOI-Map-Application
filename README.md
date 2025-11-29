<div align="center">
  <h1>🌍 GeoSpatial AOI Tool</h1>
  <p>Interactive web application for defining and managing Areas of Interest (AOI) on satellite imagery</p>
  
  [![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)](https://reactjs.org/)
  [![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
  [![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat&logo=leaflet&logoColor=white)](https://leafletjs.com/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

  <img src="./client/public/og-image.png" alt="GeoSpatial AOI Tool Screenshot" width="800" />
</div>

## ✨ Features

- 🗺️ Interactive map with satellite imagery
- 🖱️ Draw and edit custom Areas of Interest (AOI)
- 🔍 Search for locations worldwide
- 🎨 Customizable AOI styling
- 📱 Responsive design for all screen sizes
- ⚡ Fast and lightweight

## 🚀 Quick Start

### Prerequisites

- Node.js (v16 or later)
- npm (v7 or later) or Yarn

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/yourusername/geospatial-aoi-tool.git
   cd geospatial-aoi-tool
   ```

2. Install dependencies:

   ```bash
   # Using npm
   npm install

   # OR using Yarn
   yarn
   ```

3. Start the development server:

   ```bash
   # Start both client and server
   npm run dev

   # Or start them separately
   npm run dev:client  # Frontend (http://localhost:5173)
   npm run dev:server  # Backend (http://localhost:5000)
   ```

4. Open your browser and navigate to `http://localhost:5173`

## 🛠 Tech Stack

- **Framework**: React 19 + Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Map Library**: React Leaflet (Leaflet v1.9)
- **Testing**: Playwright
- **Icons**: Lucide React

## 🗺 Map Library Choice: React Leaflet

I selected **React Leaflet** for this implementation for the following reasons:

1.  **WMS Support**: Leaflet has first-class, simple support for WMS layers, which was a core requirement (`wms_nw_dop`).
2.  **Rapid Prototyping**: It allows for extremely fast integration with React state, making it ideal for the 2-hour timeframe.
3.  **Ecosystem**: The ecosystem is mature, with standard drawing tools available if needed (though I implemented a custom lightweight drawing controller for better UX control).

**Alternatives Considered:**

- **MapLibre GL JS**: Better for vector tiles and heavy WebGL rendering. Rejected because the primary data source is raster WMS, where MapLibre's advantages are less pronounced, and it adds complexity.
- **OpenLayers**: Extremely powerful but has a steep learning curve and verbose API. Overkill for this specific scope.

## 🏗 Architecture & Decisions

- **Component Composition**:
  - `MapView`: Encapsulates all Leaflet logic. It is isolated to prevent map re-renders from affecting the UI sidebars.
  - `Sidebar`: Handles the business logic for AOI management (CRUD) and Search.
  - `Dashboard`: Acts as the Layout controller, managing the state lifting between Map and Sidebar.
- **State Management**:
  - Used local React State (`useState`). For a single-page app of this size, Redux or Zustand would be over-engineering.
  - If the app grows (e.g., multiple complex layers, user auth), I would migrate to **Zustand**.
- **Styling**:
  - Adopted a "Terra Cotta" design system (Orange/Earth tones) to match the provided Figma screenshots.
  - Used Tailwind for utility classes but maintained a semantic color system in CSS variables for theming.

## ⚡ Performance Considerations (1000s of Points)

The current implementation uses SVG-based `Polygon` components, which is fine for < 500 elements. For the future requirement of handling **1000s of points/polygons**:

1.  **Canvas Renderer**: Leaflet supports a Canvas renderer (`preferCanvas={true}`). Switching to this drastically improves performance for thousands of vector paths.
2.  **Clustering**: For points, `react-leaflet-cluster` would be essential to group markers.
3.  **WebGL**: If we move to millions of data points, migrating to **Deck.gl** or **MapLibre** would be the necessary next step, as they use the GPU for rendering.

## 🧪 Testing Strategy

Included a **Playwright** E2E test suite (`tests/app.spec.ts`) covering:

1.  **Critical Path**: Loading the app, searching for a location, and entering drawing mode.
2.  **UI Integrity**: Verifying sidebars and map containers are rendered.

**With more time:**

- I would add Unit Tests (Vitest) for the `drawing` logic to ensure geometry validity (e.g., preventing self-intersecting polygons).
- Visual Regression Testing to ensure the map styles don't break.

## ⚖️ Tradeoffs

- **Geocoding**: Implemented client-side fetching to Nominatim. In production, this should be proxied through a backend to handle rate limiting and API keys.
- **Drawing Tool**: Implemented a custom "Click-to-draw" logic instead of `leaflet-draw`. This gave me full UI control to match the Figma design but lacks advanced features like "Edit vertices" or "Undo last point" which a library would provide.

## 📦 Production Readiness

To make this production-ready, I would:

1.  **Persist Data**: Connect to a backend (PostGIS) to save AOIs.
2.  **Error Boundaries**: Wrap the Map component to handle WebGL context losses or tile errors gracefully.
3.  **Accessibility**: Ensure all map interactions are keyboard accessible (Leaflet has basic support, but custom drawing controls need focus management).

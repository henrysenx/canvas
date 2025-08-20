import React, { Suspense, lazy } from "react";

// lazy-loaded micro frontends
const Dashboard = lazy(() => import("dashboard/DashboardApp"));
const Canvas = lazy(() => import("canvas/CanvasApp"));

export default function App() {
  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h1>Hello from React Host + Webpack + Bun 🚀</h1>

      <div style={{ display: "flex", gap: "20px", width: "100%" }}>
        
        <Suspense fallback={<div>Loading Dashboard...</div>}>
          <Dashboard />
        </Suspense>

        <Suspense fallback={<div>Loading Canvas...</div>}>
          <Canvas />
        </Suspense>
      </div>
    </div>
  );
}

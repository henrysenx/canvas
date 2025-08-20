import React from "react";
import SharedCanvas from "./components/canvas.jsx";
import "./index.css";

const App = () => {
  return (
    <div className="app-container">
      <h1 className="app-title">Canvas 2</h1>
      <SharedCanvas />
    </div>
  );
};
export default App;


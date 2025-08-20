import React, { useRef, useEffect, useState } from "react";
import io from "socket.io-client";
import "./canvas.css";

const socket = io("http://localhost:4000");

const SharedCanvas = () => {
  const canvasRef = useRef(null);
  const [drawing, setDrawing] = useState(false);
  const [color, setColor] = useState("#1a1a1a");
  const [lineWidth, setLineWidth] = useState(3);
  const [paths, setPaths] = useState([]); 
  const currentPath = useRef([]); 

  // --- Redraw function ---
  const redraw = (ctx, canvas, allPaths) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    allPaths.forEach((path) => {
      if (path.length === 0) return;
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      path.forEach((p) => {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.lineWidth;
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      });
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = window.innerWidth * 0.9;
    canvas.height = window.innerHeight * 0.7;
    ctx.lineCap = "round";

    // --- Socket listeners ---
    socket.on("beginPath", ({ x, y, color, lineWidth }) => {
      currentPath.current = [{ x, y, color, lineWidth }];
      setPaths((prev) => {
        const newPaths = [...prev, currentPath.current];
        redraw(ctx, canvas, newPaths);
        return newPaths;
      });
    });

    socket.on("draw", ({ x, y, color, lineWidth }) => {
      const point = { x, y, color, lineWidth };
      currentPath.current.push(point);
      setPaths((prev) => {
        const newPaths = [...prev.slice(0, -1), currentPath.current];
        redraw(ctx, canvas, newPaths);
        return newPaths;
      });
    });

    socket.on("clear", () => {
      setPaths([]);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    });

    return () => {
      socket.off("beginPath");
      socket.off("draw");
      socket.off("clear");
    };
  }, []);

  // --- Local drawing handlers ---
  const startDrawing = (e) => {
    const { offsetX, offsetY } = e.nativeEvent;
    const ctx = canvasRef.current.getContext("2d");
    currentPath.current = [{ x: offsetX, y: offsetY, color, lineWidth }];
    setPaths((prev) => [...prev, currentPath.current]);

    ctx.beginPath();
    ctx.moveTo(offsetX, offsetY);
    setDrawing(true);

    socket.emit("beginPath", { x: offsetX, y: offsetY, color, lineWidth });
  };

  const draw = (e) => {
    if (!drawing) return;
    const { offsetX, offsetY } = e.nativeEvent;
    const ctx = canvasRef.current.getContext("2d");
    const point = { x: offsetX, y: offsetY, color, lineWidth };
    currentPath.current.push(point);

    setPaths((prev) => {
      const newPaths = [...prev.slice(0, -1), currentPath.current];
      redraw(ctx, canvasRef.current, newPaths);
      return newPaths;
    });

    socket.emit("draw", { x: offsetX, y: offsetY, color, lineWidth });
  };

  const stopDrawing = () => {
    setDrawing(false);
  };

  // --- Clear for all ---
  const clearCanvas = () => {
    setPaths([]);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    socket.emit("clear");
  };

  // --- Download drawing ---
  const saveCanvas = () => {
    const canvas = canvasRef.current;
    const link = document.createElement("a");
    link.download = "canvas-drawing.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="canvas-wrapper">
      <div className="toolbar">
        <button onClick={clearCanvas}>Clear</button>
        <button onClick={saveCanvas}>Download</button>

        <label>
          🎨 Color:
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </label>

        <label>
          ✏️ Size:
          <input
            type="range"
            min="1"
            max="10"
            value={lineWidth}
            onChange={(e) => setLineWidth(Number(e.target.value))}
          />
        </label>
      </div>

      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        className="drawing-canvas"
      />
    </div>
  );
};

export default SharedCanvas;

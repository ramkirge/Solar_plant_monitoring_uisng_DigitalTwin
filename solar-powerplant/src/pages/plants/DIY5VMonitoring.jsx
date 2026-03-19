import React, { useRef, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html } from "@react-three/drei";
import { create } from "zustand";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

/* -------------------- ZUSTAND STORE -------------------- */
const useStore = create((set) => ({
  telemetry: null,
  selected: "Panel 1",
  setTelemetry: (t) => set({ telemetry: t }),
  setSelected: (s) => set({ selected: s }),
}));

/* -------------------- BACKEND DATA HOOKS -------------------- */
function useBackendCurrent(pollMs = 3000) {
  const setTelemetry = useStore((s) => s.setTelemetry);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const res = await fetch("http://10.75.104.148:8000/current");
        const json = await res.json();
        const data = json.data || {};

        // map Influx field keys to the telemetry shape expected by the UI
        const telemetry = {
          panel1: {
            V: data.panel1_V ?? null,
            I: data.panel1_I ?? null,
            P: data.panel1_P ?? null,
            T: data.panel1_T ?? null,
          },
          panel2: {
            V: data.panel2_V ?? null,
            I: data.panel2_I ?? null,
            P: data.panel2_P ?? null,
            T: data.panel2_T ?? null,
          },
          panel3: {
            V: data.panel3_V ?? null,
            I: data.panel3_I ?? null,
            P: data.panel3_P ?? null,
            T: data.panel3_T ?? null,
          },
          battery: {
            V: data.battery_V ?? null,
            I: data.battery_I ?? null,
            P: data.battery_P ?? null,
            T: data.battery_T ?? null,
          },
          weather: {
            temp: data.ambT ?? null,
            humidity: data.ambH ?? null,
            rain_pct: data.rainPct ?? null,
          },
        };

        if (mounted) setTelemetry(telemetry);
      } catch (err) {
        console.warn("Failed to fetch /current:", err);
      }
    }

    load();
    const id = setInterval(load, pollMs);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [pollMs, setTelemetry]);
}

/* Fetch history (last 60 minutes) and transform to chart-friendly structure */
async function fetchHistory(minutes = 60) {
  try {
    const res = await fetch(`http://10.75.104.148:8000/history/${minutes}`);
    const json = await res.json();
    const rows = json.data || [];

    // rows: [{time, field, value}, ...]
    // build a map keyed by timestamp -> merged object of fields
    const byTime = new Map();

    rows.forEach((r) => {
      const t = r.time; // ISO string
      const f = r.field;
      const v = r.value;

      if (!byTime.has(t)) byTime.set(t, { time: t });
      byTime.get(t)[f] = v;
    });

    // convert to sorted array
    const arr = Array.from(byTime.values()).sort((a, b) => new Date(a.time) - new Date(b.time));

    // Map time to friendly label for x-axis
    return arr.map((item) => ({
      ...item,
      // keep ISO time but also provide a short label
      timeLabel: new Date(item.time).toLocaleTimeString(),
    }));
  } catch (err) {
    console.warn("Failed to fetch history:", err);
    return [];
  }
}

/* -------------------- 3D MODEL COMPONENTS (unchanged) -------------------- */
function Panel({ name, position, rotation, isSelected, onClick }) {
  return (
    <group position={position}>
      <mesh
        rotation={rotation}
        onClick={(e) => {
          e.stopPropagation();
          onClick(name);
        }}
      >
        <boxGeometry args={[1.2, 0.05, 1]} />
        <meshStandardMaterial color={isSelected ? "yellow" : "#0b3d91"} />
      </mesh>

      <Html position={[0, 0.2, 0]} style={{ pointerEvents: "none" }}>
        <div style={{ fontSize: 10, background: "#fff8", padding: "2px 6px", borderRadius: 4 }}>{name}</div>
      </Html>
    </group>
  );
}

function WeatherSensor({ name, position, isSelected, onClick }) {
  return (
    <mesh
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick(name);
      }}
    >
      <boxGeometry args={[0.3, 0.2, 0.3]} />
      <meshStandardMaterial color={isSelected ? "yellow" : "orange"} />

      <Html position={[0, 0.3, 0]} style={{ pointerEvents: "none" }}>
        <div style={{ fontSize: 9, background: "#fff8", padding: "2px 6px", borderRadius: 4 }}>{name}</div>
      </Html>
    </mesh>
  );
}

function JunctionBox({ name, position, isSelected, onClick }) {
  return (
    <mesh
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick(name);
      }}
    >
      <boxGeometry args={[0.5, 0.3, 0.4]} />
      <meshStandardMaterial color={isSelected ? "yellow" : "gray"} />

      <Html position={[0, 0.35, 0]} style={{ pointerEvents: "none" }}>
        <div style={{ fontSize: 10, background: "#fff8", padding: "2px 6px", borderRadius: 4 }}>{name}</div>
      </Html>
    </mesh>
  );
}

function Battery({ name, position, isSelected, onClick }) {
  return (
    <mesh
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick(name);
      }}
    >
      <boxGeometry args={[0.8, 0.4, 0.5]} />
      <meshStandardMaterial color={isSelected ? "yellow" : "brown"} />

      <Html position={[0, 0.4, 0]} style={{ pointerEvents: "none" }}>
        <div style={{ fontSize: 10, background: "#fff8", padding: "2px 6px", borderRadius: 4 }}>{name}</div>
      </Html>
    </mesh>
  );
}

/* -------------------- CORNER DATA CARD -------------------- */
function CornerDataCard() {
  const selected = useStore((s) => s.selected);
  const telemetry = useStore((s) => s.telemetry);

  if (!telemetry) return null;

  const map = {
    "Panel 1": telemetry.panel1,
    "Panel 2": telemetry.panel2,
    "Panel 3": telemetry.panel3,
    Battery: telemetry.battery,
    Weather: telemetry.weather,
    Junction: { info: "No sensors" },
  };

  const data = map[selected];

  return (
    <div
      style={{
        position: "absolute",
        top: 20,
        right: 20,
        width: 320,
        padding: 14,
        background: "rgba(20,20,20,0.9)",
        color: "white",
        borderRadius: 10,
        fontSize: 14,
        zIndex: 10000,
      }}
    >
      <h3 style={{ margin: "0 0 10px 0" }}>{selected}</h3>

      {data &&
        Object.keys(data).map((k) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
            <span>{k}</span>
            <b>{typeof data[k] === "number" ? data[k].toFixed(2) : data[k]}</b>
          </div>
        ))}

      <small>Updated: {new Date().toLocaleTimeString()}</small>
    </div>
  );
}

/* -------------------- HISTORY CHART PANEL -------------------- */
function HistoryChart({ selected }) {
  const [loading, setLoading] = useState(false);
  const [points, setPoints] = useState([]); // array of objects {time, timeLabel, field1: val, ...}
  const [fieldsToPlot, setFieldsToPlot] = useState([]); // e.g. ["panel1_V","panel1_I","panel1_P","panel1_T"]

  useEffect(() => {
    let mounted = true;
    let intervalId = null;

    // determine fields based on selection
    function getFields(sel) {
      if (!sel) return [];
      if (sel.startsWith("Panel")) {
        // Panel N -> panelN_V, panelN_I, panelN_P, panelN_T
        const n = sel.split(" ")[1];
        return [`panel${n}_V`, `panel${n}_I`, `panel${n}_P`, `panel${n}_T`];
      }
      if (sel === "Battery") return ["battery_V", "battery_I", "battery_P", "battery_T"];
      if (sel === "Weather") return ["ambT", "ambH", "rainPct"];
      return [];
    }

    async function loadHistory() {
      setLoading(true);
      try {
        const raw = await fetchHistory(60);
        if (!mounted) return;

        const fields = getFields(selected);
        setFieldsToPlot(fields);

        // Filter and map raw points keeping only requested fields
        const filtered = raw.map((pt) => {
          const out = { time: pt.timeLabel };
          fields.forEach((f) => {
            out[f] = pt[f] !== undefined ? Number(pt[f]) : null;
          });
          return out;
        });

        // If empty, keep [].
        setPoints(filtered);
      } catch (err) {
        console.warn(err);
        setPoints([]);
      } finally {
        setLoading(false);
      }
    }

    // initial load
    if (selected) loadHistory();

    // reload periodically while a selection exists
    if (selected) intervalId = setInterval(loadHistory, 10000); // update every 10s

    return () => {
      mounted = false;
      if (intervalId) clearInterval(intervalId);
    };
  }, [selected]);

  // chart color palette (repeats if necessary)
  const colors = ["#0b3d91", "#ff7f0e", "#2ca02c", "#d62728"];

  if (!selected) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 20,
        right: 20,
        width: 520,
        height: 260,
        background: "rgba(255,255,255,0.95)",
        borderRadius: 8,
        padding: 10,
        zIndex: 10000,
        boxShadow: "0 6px 18px rgba(0,0,0,0.2)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <strong style={{ fontSize: 16 }}>{selected} — Last 60 minutes</strong>
        <small style={{ color: "#666" }}>{loading ? "Loading..." : `Points: ${points.length}`}</small>
      </div>

      {points.length === 0 && !loading ? (
        <div style={{ padding: 20, color: "#666" }}>No history available for this component.</div>
      ) : (
        <ResponsiveContainer width="100%" height="85%">
          <LineChart data={points}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" tickFormatter={(v) => v} minTickGap={20} />
            <YAxis />
            <Tooltip />
            <Legend />
            {fieldsToPlot.map((f, idx) => (
              <Line
                key={f}
                type="monotone"
                dataKey={f}
                stroke={colors[idx % colors.length]}
                dot={false}
                isAnimationActive={false}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

/* -------------------- MAIN SCENE -------------------- */
function Scene() {
  const selected = useStore((s) => s.selected);
  const setSelected = useStore((s) => s.setSelected);

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight intensity={1} position={[5, 8, 3]} />

      {/* Base Platform */}
      <mesh position={[0, -0.1, 0]} onClick={() => setSelected(null)}>
        <boxGeometry args={[4, 0.2, 2]} />
        <meshStandardMaterial color="#cccccc" />
      </mesh>

      {/* Solar Panels */}
      <Panel name="Panel 1" position={[-1.2, 0.6, 0.5]} rotation={[-0.3, 0, 0]} isSelected={selected === "Panel 1"} onClick={setSelected} />
      <Panel name="Panel 2" position={[0, 0.6, 0.7]} rotation={[-0.3, 0, 0]} isSelected={selected === "Panel 2"} onClick={setSelected} />
      <Panel name="Panel 3" position={[1.2, 0.6, 0.5]} rotation={[-0.3, 0, 0]} isSelected={selected === "Panel 3"} onClick={setSelected} />

      {/* Weather Sensor */}
      <WeatherSensor name="Weather" position={[-1.4, 0.15, -0.6]} isSelected={selected === "Weather"} onClick={setSelected} />

      {/* Junction Box */}
      <JunctionBox name="Junction" position={[1.2, 0.25, -0.4]} isSelected={selected === "Junction"} onClick={setSelected} />

      {/* Battery */}
      <Battery name="Battery" position={[-1.8, 0.25, -0.9]} isSelected={selected === "Battery"} onClick={setSelected} />

      <OrbitControls />
    </>
  );
}

/* -------------------- APP (wrap everything) -------------------- */
export default function App() {
  // fetch current telemetry regularly
  useBackendCurrent(3000);

  const selected = useStore((s) => s.selected);

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>

      {/* 🔵 Back Button */}
      <button
        onClick={() => window.history.back()}
        style={{
          position: "absolute",
          top: 20,
          left: 20,
          padding: "8px 14px",
          background: "rgba(0,0,0,0.7)",
          color: "white",
          border: "1px solid #555",
          borderRadius: 6,
          cursor: "pointer",
          zIndex: 10001,
          fontSize: 14,
        }}
      >
        ← Back to Dashboard
      </button>

      <CornerDataCard />
      <HistoryChart selected={selected} />

      <Canvas camera={{ position: [6, 4, 6], fov: 50 }}>
        <Scene />
      </Canvas>
    </div>
  );
}


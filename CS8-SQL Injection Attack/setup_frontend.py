import os

tailwind_config = """
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
"""

index_css = """
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  margin: 0;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  background-color: #0f172a;
  color: white;
}
"""

app_jsx = """
import React, { useState } from 'react';
import axios from 'axios';
import { Shield, ShieldAlert, Cpu, BarChart3, Database, Play } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function App() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [query, setQuery] = useState('');
  const [prediction, setPrediction] = useState(null);

  const trainModels = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/train');
      const data = Object.entries(res.data).map(([name, acc]) => ({
        name,
        accuracy: (acc * 100).toFixed(2)
      }));
      setResults(data);
    } catch (err) {
      alert("Error connecting to backend. Make sure backend_app.py is running!");
    }
    setLoading(false);
  };

  const runDetection = async () => {
    if (!query) return;
    try {
      const res = await axios.post('http://localhost:5000/predict', { sentence: query });
      setPrediction(res.data);
    } catch (err) {
      alert("Error running detection. Have you trained the models?");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-8 font-sans">
      <header className="max-w-6xl mx-auto mb-12 flex items-center justify-between border-b border-slate-800 pb-6">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-900/40">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">AquaShield AI</h1>
            <p className="text-slate-400 text-sm">Hybrid Quantum-ML SQLi Detection System</p>
          </div>
        </div>
        <button 
          onClick={trainModels}
          disabled={loading}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 transition-all px-6 py-2.5 rounded-full font-semibold text-white shadow-xl shadow-blue-900/20 active:scale-95"
        >
          {loading ? 'Processing Quantum States...' : <><Play className="w-4 h-4 fill-current" /> Train Engine</>}
        </button>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Visuals */}
        <div className="space-y-8">
          <section className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-xl">
            <div className="flex items-center gap-2 mb-6 text-blue-400 uppercase text-xs font-black tracking-widest">
              <BarChart3 className="w-4 h-4" /> Performance Metrics
            </div>
            <div className="h-64 mt-4">
              {results ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={results}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }}
                    />
                    <Bar dataKey="accuracy" radius={[4, 4, 0, 0]}>
                      {results.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.name === 'Hybrid QML' ? '#3b82f6' : '#1e293b'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-600">
                  <Cpu className="w-12 h-12 mb-3 opacity-20" />
                  <p>Train the engine to view quantum performance</p>
                </div>
              )}
            </div>
          </section>

          <section className="bg-gradient-to-br from-blue-600/10 to-transparent border border-blue-500/20 rounded-2xl p-6">
            <h3 className="text-xl font-bold mb-2 flex items-center gap-2 text-white">
              <Database className="w-5 h-5" /> Dataset Aligned
            </h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              System is synchronized with <span className="text-blue-400">sqli.csv</span>. 
              Data has been cleaned and balanced using iterative feature extraction for optimum Hybrid QML integration.
            </p>
          </section>
        </div>

        {/* Right Column: Interaction */}
        <div className="space-y-8">
          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
            <label className="text-slate-400 uppercase text-xs font-bold mb-3 block tracking-wider">Live Detection Interface</label>
            <textarea 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-slate-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all resize-none h-32 mb-4"
              placeholder="Enter SQL script segment here..."
            />
            <button 
              onClick={runDetection}
              className="w-full bg-white text-slate-950 hover:bg-slate-200 transition-all font-bold py-3 rounded-xl flex items-center justify-center gap-2"
            >
              Run Deep Analysis
            </button>
          </section>

          {prediction && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 gap-4">
                {Object.entries(prediction).map(([model, result]) => (
                  <div key={model} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <span className="text-xs uppercase text-slate-500 font-bold tracking-tighter">{model} Prediction</span>
                      <p className="text-lg font-bold text-white">{model === 'qml' ? 'Hybrid QML' : model.toUpperCase()}</p>
                    </div>
                    <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-bold text-sm ${
                      result === 'Malicious' ? 'bg-red-500/10 text-red-400' : 'bg-emerald-500/10 text-emerald-400'
                    }`}>
                      {result === 'Malicious' ? <ShieldAlert className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                      {result}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
"""

with open("frontend/tailwind.config.js", "w") as f: f.write(tailwind_config)
with open("frontend/src/index.css", "w") as f: f.write(index_css)
with open("frontend/src/App.jsx", "w") as f: f.write(app_jsx)

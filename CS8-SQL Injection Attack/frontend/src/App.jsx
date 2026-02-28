import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Shield, ShieldAlert, Cpu, BarChart3, Database, Play,
  LayoutDashboard, Search, Zap, Activity, CheckCircle2,
  AlertTriangle, Settings, HelpCircle, Layers
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, Legend, RadarChart,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  const [metrics, setMetrics] = useState(null);
  const [query, setQuery] = useState('');
  const [predictions, setPredictions] = useState(null);
  const [isTraining, setIsTraining] = useState(false);

  const trainModels = async () => {
    setIsTraining(true);
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/train');
      const formattedMetrics = Object.entries(res.data).map(([name, data]) => ({
        name,
        accuracy: (data.accuracy * 100).toFixed(1),
        precision: (data.precision * 100).toFixed(1),
        recall: (data.recall * 100).toFixed(1),
        f1: (data.f1 * 100).toFixed(1),
      }));
      setMetrics(formattedMetrics);
      setActiveTab('dashboard');
    } catch (err) {
      console.error(err);
      alert("Error connecting to backend engine. Ensure backend_app.py is active.");
    }
    setLoading(false);
    setIsTraining(false);
  };

  const runAnalysis = async () => {
    if (!query) return;
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/predict', { sentence: query });
      setPredictions(res.data);
    } catch (err) {
      alert("Analysis failed. Is the engine trained?");
    }
    setLoading(false);
  };

  const NavItem = ({ id, icon: Icon, label }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${activeTab === id
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40'
        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
        }`}
    >
      <Icon className="w-5 h-5" />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
      {/* Sidebar */}
      <aside className="w-72 border-r border-slate-800 flex flex-col p-6 gap-8 bg-slate-950/50 backdrop-blur-xl">
        <div className="flex items-center gap-3 px-2">
          <div className="bg-gradient-to-br from-blue-500 to-cyan-400 p-2 rounded-xl">
            <Shield className="w-6 h-6 text-slate-950" />
          </div>
          <h1 className="text-xl font-black tracking-tighter gradient-text">AQUA-CORE</h1>
        </div>

        <nav className="flex-1 space-y-2">
          <label className="px-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2 block">Main Menu</label>
          <NavItem id="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem id="analysis" icon={Search} label="Threat Analysis" />
          <NavItem id="quantum" icon={Cpu} label="Quantum Engine" />
        </nav>

        <div className="bg-slate-900/50 rounded-2xl p-4 border border-slate-800">
          <div className="flex items-center gap-2 mb-2">
            <Activity className={`w-3 h-3 ${isTraining ? 'text-blue-400 animate-pulse' : 'text-emerald-400'}`} />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Engine Status</span>
          </div>
          <p className="text-xs text-slate-500 italic">
            {isTraining ? 'Training Quantum Circuits...' : metrics ? 'Engine Optimal' : 'Requires Training'}
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto cyber-grid">
        {/* Top Header */}
        <header className="h-20 border-b border-slate-800/50 flex items-center justify-between px-8 bg-slate-950/30 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-medium">CS8 Project</span>
            <span className="text-slate-800">/</span>
            <span className="text-white font-bold capitalize">{activeTab}</span>
          </div>

          <button
            onClick={trainModels}
            disabled={loading}
            className="group relative flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 transition-all px-5 py-2 rounded-lg font-bold text-sm text-white overflow-hidden shadow-xl shadow-blue-500/20"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            {isTraining ? <Cpu className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
            {isTraining ? 'Processing States...' : 'Train Neural Engine'}
          </button>
        </header>

        <div className="p-8 max-w-7xl mx-auto space-y-8">

          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Avg Accuracy', value: metrics ? `${(metrics.reduce((a, b) => a + parseFloat(b.accuracy), 0) / metrics.length).toFixed(1)}%` : '--', icon: Zap, color: 'text-yellow-400' },
                  { label: 'Dataset Samples', value: '30,000+', icon: Database, color: 'text-blue-400' },
                  { label: 'Quantum Qubits', value: '4 V-Qubits', icon: Cpu, color: 'text-purple-400' },
                  { label: 'System Health', value: 'Optimal', icon: Activity, color: 'text-emerald-400' },
                ].map((stat, i) => (
                  <div key={i} className="glass rounded-2xl p-5 border-l-4 border-blue-500/30 hover:border-blue-500 transition-all group">
                    <div className="flex justify-between items-start mb-4">
                      <div className={`p-2 rounded-lg bg-slate-950 border border-slate-800 group-hover:scale-110 transition-transform`}>
                        <stat.icon className={`w-5 h-5 ${stat.color}`} />
                      </div>
                    </div>
                    <div>
                      <h4 className="text-slate-500 text-xs font-bold uppercase tracking-widest leading-none mb-1">{stat.label}</h4>
                      <p className="text-2xl font-black text-white tracking-tight">{stat.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 glass rounded-3xl p-8">
                  <div className="flex items-center justify-between mb-8">
                    <div>
                      <h3 className="text-xl font-bold flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-blue-400" /> Performance Comparison
                      </h3>
                      <p className="text-sm text-slate-500 mt-1">Side-by-side analysis of model effectiveness</p>
                    </div>
                  </div>
                  <div className="h-80 w-full">
                    {metrics ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={metrics} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                          <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                          <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                          <Tooltip
                            cursor={{ fill: '#1e293b', opacity: 0.4 }}
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }}
                          />
                          <Legend iconType="circle" />
                          <Bar dataKey="accuracy" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Accuracy" />
                          <Bar dataKey="precision" fill="#06b6d4" radius={[6, 6, 0, 0]} name="Precision" />
                          <Bar dataKey="f1" fill="#8b5cf6" radius={[6, 6, 0, 0]} name="F1 Score" />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-slate-700 bg-slate-950/30 rounded-2xl border border-dashed border-slate-800">
                        <Layers className="w-12 h-12 mb-4 opacity-10" />
                        <p className="font-medium">No training data available</p>
                        <p className="text-xs">Click "Train Neural Engine" to start</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="glass rounded-3xl p-8 flex flex-col items-center justify-center">
                  <h3 className="text-lg font-bold mb-6 text-center">Engine Balance</h3>
                  <div className="h-64 w-full">
                    {metrics ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={metrics}>
                          <PolarGrid stroke="#1e293b" />
                          <PolarAngleAxis dataKey="name" stroke="#64748b" fontSize={10} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#1e293b" />
                          <Radar name="Accuracy" dataKey="accuracy" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                        </RadarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center opacity-10">
                        <Cpu className="w-24 h-24" />
                      </div>
                    )}
                  </div>
                  <div className="mt-6 text-center">
                    <p className="text-xs text-slate-500 leading-relaxed px-4">
                      The radar plot visualizes how models trade off between different metrics in high-dimensional feature space.
                    </p>
                  </div>
                </div>
              </div>

              {/* Table section for Final Year Project vibe */}
              <div className="glass rounded-3xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-900/80 border-b border-slate-800">
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-slate-400">Model Architecture</th>
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-slate-400">Accuracy</th>
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-slate-400">Precision</th>
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-slate-400">Recall</th>
                      <th className="px-6 py-4 text-xs font-black uppercase tracking-widest text-slate-400">F1 Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics ? metrics.map((m, idx) => (
                      <tr key={idx} className="border-b border-slate-800/50 hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${m.name.includes('QML') ? 'bg-purple-500 shadow-[0_0_8px_#a855f7]' : 'bg-blue-500'}`} />
                          <span className="font-bold text-slate-200">{m.name}</span>
                        </td>
                        <td className="px-6 py-4 font-mono text-emerald-400">{m.accuracy}%</td>
                        <td className="px-6 py-4 font-mono text-slate-400">{m.precision}%</td>
                        <td className="px-6 py-4 font-mono text-slate-400">{m.recall}%</td>
                        <td className="px-6 py-4 font-mono text-slate-400">{m.f1}%</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="5" className="px-6 py-12 text-center text-slate-600">
                          Waiting for engine initialization...
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'analysis' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="max-w-3xl mx-auto space-y-6">
                <div className="text-center mb-10">
                  <h2 className="text-4xl font-black text-white mb-2">Deep SQLi Detection</h2>
                  <p className="text-slate-500">Input a query or payload segment to run multi-modal analysis</p>
                </div>

                <div className="glass rounded-3xl p-1 shadow-[0_0_20px_rgba(59,130,246,0.1)]">
                  <textarea
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full bg-slate-950/50 rounded-[1.4rem] p-6 text-lg text-slate-100 focus:outline-none placeholder:text-slate-700 min-h-[200px] resize-none border-0"
                    placeholder="SELECT * FROM users WHERE id = '1' OR '1'='1'..."
                  />
                  <div className="p-4 flex justify-between items-center bg-slate-900/50 rounded-b-[1.4rem]">
                    <div className="flex items-center gap-3 text-xs text-slate-500 font-bold ml-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-500" /> Pattern Matching Active
                      <Cpu className="w-4 h-4 text-purple-500" /> Quantum Feedback Ready
                    </div>
                    <button
                      onClick={runAnalysis}
                      disabled={loading || !query}
                      className="bg-white text-slate-950 hover:bg-blue-50 transition-all px-8 py-3 rounded-xl font-black text-sm flex items-center gap-2 active:scale-95"
                    >
                      {loading ? 'Analyzing...' : <>Scan Threat <Zap className="w-4 h-4 fill-current" /></>}
                    </button>
                  </div>
                </div>

                {predictions && (
                  <div className="grid grid-cols-1 gap-4 mt-8 slide-in-from-bottom-4 duration-500 animate-in">
                    {Object.entries(predictions).map(([model, result]) => (
                      <div key={model} className={`glass rounded-2xl p-6 border-l-4 flex items-center justify-between transition-all ${result === 'Malicious' ? 'border-red-500 bg-red-500/5' : 'border-emerald-500 bg-emerald-500/5'
                        }`}>
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-full ${result === 'Malicious' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                            {result === 'Malicious' ? <ShieldAlert className="w-6 h-6" /> : <Shield className="w-6 h-6" />}
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-black tracking-widest text-slate-500">{model.replace('qml', 'Quantum System')}</span>
                            <h4 className="text-xl font-bold text-white capitalize">{model.replace('rf', 'Random Forest').replace('xgb', 'Extreme Gradient Boost')}</h4>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className={`px-4 py-1.5 rounded-full text-sm font-black tracking-tighter uppercase ${result === 'Malicious' ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'
                            }`}>
                            {result} Detect
                          </div>
                          <p className="text-[10px] text-slate-500 mt-2 font-bold uppercase">Confidence Level: {result === 'Malicious' ? 'CRITICAL' : 'SAFE'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'quantum' && (
            <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in zoom-in-95 duration-700">
              <div className="flex flex-col items-center justify-center py-12">
                <div className="relative mb-12">
                  <div className="absolute inset-0 bg-blue-500/20 blur-[100px] rounded-full animate-float"></div>
                  <div className="relative flex gap-8">
                    {[0, 1, 2, 3].map(q => (
                      <div key={q} className="w-20 h-20 rounded-2xl bg-slate-900 border border-blue-500/50 flex items-center justify-center relative quantum-pulse" style={{ animationDelay: `${q * 0.5}s` }}>
                        <span className="text-blue-400 font-mono text-xl font-bold">|q{q}⟩</span>
                        <div className="absolute -inset-2 border border-blue-500/20 rounded-3xl animate-spin" style={{ animationDuration: '8s' }}></div>
                      </div>
                    ))}
                  </div>
                </div>
                <h2 className="text-3xl font-black mb-4 tracking-tight">Hybrid VQC Circuit Architecture</h2>
                <p className="text-slate-500 text-center max-w-2xl leading-relaxed">
                  Utilizing a Varational Quantum Classifier (VQC) with <span className="text-blue-400 font-bold">ZZFeatureMap</span> for non-linear feature mapping and <span className="text-purple-400 font-bold">RealAmplitudes</span> ansatz for trainable state preparation.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="glass rounded-3xl p-8 space-y-4">
                  <h4 className="flex items-center gap-2 font-bold text-blue-400">
                    <Zap className="w-5 h-5 text-yellow-400" /> Feature Entanglement
                  </h4>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Input classical vectors are mapped into a {Math.pow(2, 4)}-dimensional Hilbert space. This allows the system to detect complex SQLi patterns that are linearly inseparable in classical 1D feature space.
                  </p>
                </div>
                <div className="glass rounded-3xl p-8 space-y-4">
                  <h4 className="flex items-center gap-2 font-bold text-purple-400">
                    <Cpu className="w-5 h-5" /> COBYLA Optimization
                  </h4>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    The objective function is minimized using Constrained Optimization by Linear Approximation (COBYLA), iterating over 20-50 quantum state configurations to find the optimal classification boundary.
                  </p>
                </div>
              </div>
            </div>
          )}



        </div>
      </main>
    </div>
  );
}

export default App;

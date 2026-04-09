import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ShieldCheck,
  Server,
  Radar,
  FileText,
  RefreshCcw,
  Activity,
  Loader2,
  LayoutDashboard,
  ShieldAlert,
  History,
  TerminalSquare,
  Globe,
  LogOut,
  Lock,
  UserPlus,
  Eye,
  EyeOff,
  TrendingUp,
  Plus,
  Edit3,
  X,
  Check,
  Download,
  BookOpen,
  Zap,
  Menu,
  Bell,
  Search,
  ChevronLeft,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";

const API_BASE = import.meta?.env?.VITE_API_BASE || "http://127.0.0.1:8000";

// ── CYBERPLATFORM THEME ─────────────────────────────────────────────────
const C = {
  bg: "#090d13",
  surface: "#0d1117",
  card: "#111820",
  border: "#1c2a3a",
  accent: "#00ff88",
  red: "#ff3b5c",
  yellow: "#ffcc00",
  blue: "#3b82f6",
  cyan: "#00d4ff",
  purple: "#a855f7",
  text: "#e2e8f0",
  muted: "#64748b",
  dim: "#1e2d3d",
  indigo: "#6366f1",
};

const SEV_COLOR = {
  critical: C.red,
  high: "#ff6b35",
  medium: C.yellow,
  low: C.cyan,
};
const PRIORITY_COLORS = {
  Critical: "#ff3b5c",
  High: "#ff6b35",
  Medium: "#ffcc00",
  Low: "#00ff88",
};
const STATUS_COLORS = {
  Open: "#ff3b5c",
  Fixed: "#00ff88",
  Accepted: "#3b82f6",
};

// ── DEMO DATA ───────────────────────────────────────────────────────────
const DEMO_ALERTS = [
  {
    id: 1,
    severity: "critical",
    type: "Ransomware",
    host: "WIN-DC01",
    ip: "192.168.1.10",
    time: "2m ago",
    status: "open",
  },
  {
    id: 2,
    severity: "high",
    type: "SQL Injection",
    host: "WEB-SRV02",
    ip: "10.0.0.22",
    time: "8m ago",
    status: "open",
  },
  {
    id: 3,
    severity: "medium",
    type: "Phishing Email",
    host: "MAIL-SRV",
    ip: "172.16.0.5",
    time: "15m ago",
    status: "investigating",
  },
  {
    id: 4,
    severity: "low",
    type: "Port Scan",
    host: "FW-01",
    ip: "203.0.113.45",
    time: "32m ago",
    status: "closed",
  },
  {
    id: 5,
    severity: "critical",
    type: "Brute Force",
    host: "SSH-GW",
    ip: "198.51.100.12",
    time: "1h ago",
    status: "open",
  },
  {
    id: 6,
    severity: "high",
    type: "C2 Beacon",
    host: "WRK-045",
    ip: "10.0.1.45",
    time: "2h ago",
    status: "escalated",
  },
];

/* =====================================================
   MATRIX RAIN
===================================================== */
function MatrixRain() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    const chars =
      "01アイウエオカキクケコABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*<>/\\[]{}";
    const fontSize = 13;
    let drops = Array(Math.floor(window.innerWidth / fontSize)).fill(1);
    const draw = () => {
      ctx.fillStyle = "rgba(0,0,0,0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `${fontSize}px monospace`;
      for (let i = 0; i < drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        const b = Math.random();
        ctx.fillStyle = b > 0.95 ? "#ffffff" : b > 0.7 ? "#00ff88" : "#003b00";
        ctx.fillText(char, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975)
          drops[i] = 0;
        drops[i]++;
      }
    };
    const interval = setInterval(draw, 40);
    return () => {
      clearInterval(interval);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        opacity: 0.35,
        pointerEvents: "none",
      }}
    />
  );
}

/* =====================================================
   AUTH SCREEN
===================================================== */
function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Analyst");
  const [showPass, setShowPass] = useState(false);
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState("error");
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setUsername("");
    setPassword("");
    setRole("Analyst");
    setMsg("");
  };

  async function handleLogin() {
    if (!username || !password) {
      setMsg("All fields required.");
      setMsgType("error");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `${API_BASE}/auth/login?username=${username}&password=${password}`,
        { method: "POST" },
      );
      const data = await res.json();
      if (data.access_token) {
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("username", username);

        try {
          const userRes = await fetch(`${API_BASE}/auth/me`, {
            headers: { Authorization: `Bearer ${data.access_token}` },
          });
          const userData = await userRes.json();
          localStorage.setItem("role", userData.role || "Analyst");
        } catch {
          localStorage.setItem("role", "Analyst");
        }

        onLogin();
      } else {
        setMsg("Invalid credentials.");
        setMsgType("error");
      }
    } catch {
      setMsg("Cannot connect to backend.");
      setMsgType("error");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignup() {
    if (!username || !password) {
      setMsg("All fields required.");
      setMsgType("error");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `${API_BASE}/auth/register?username=${username}&password=${password}&role=${role}`,
        { method: "POST" },
      );
      const data = await res.json();
      if (data.message) {
        setMsg("Account created! Login now.");
        setMsgType("success");
        setTimeout(() => {
          setMode("login");
          reset();
        }, 1500);
      } else {
        setMsg("Registration failed.");
        setMsgType("error");
      }
    } catch {
      setMsg("Cannot connect to backend.");
      setMsgType("error");
    } finally {
      setLoading(false);
    }
  }

  const roleInfo = {
    Admin: { color: C.red, desc: "Full system access" },
    Analyst: { color: C.yellow, desc: "Threat analysis & scanning" },
    Viewer: { color: C.cyan, desc: "Read-only dashboard access" },
  };

  const inp = {
    width: "100%",
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    padding: "11px 14px",
    color: C.text,
    fontFamily: "monospace",
    fontSize: 13,
    outline: "none",
    boxSizing: "border-box",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: C.bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <MatrixRain />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(${C.border}33 1px,transparent 1px),linear-gradient(90deg,${C.border}33 1px,transparent 1px)`,
          backgroundSize: "40px 40px",
          opacity: 0.3,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "20%",
          left: "10%",
          width: 300,
          height: 300,
          borderRadius: "50%",
          background: `radial-gradient(circle,${C.accent}08,transparent)`,
          filter: "blur(60px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "20%",
          right: "10%",
          width: 300,
          height: 300,
          borderRadius: "50%",
          background: `radial-gradient(circle,${C.cyan}08,transparent)`,
          filter: "blur(60px)",
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: 420,
          padding: "0 16px",
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 36, marginBottom: 6 }}>◈</div>
          <div
            style={{
              fontFamily: "monospace",
              fontSize: 22,
              fontWeight: 900,
              color: C.text,
              letterSpacing: 4,
            }}
          >
            PurpleOps<span style={{ color: C.accent }}> AI</span>
          </div>
          <div
            style={{
              fontFamily: "monospace",
              fontSize: 10,
              color: C.accent,
              letterSpacing: 6,
              marginTop: 4,
            }}
          >
            SOC COMMAND CENTER
          </div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              marginTop: 10,
              background: C.accent + "15",
              border: `1px solid ${C.accent}33`,
              borderRadius: 20,
              padding: "4px 14px",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: C.accent,
                display: "inline-block",
              }}
            />
            <span
              style={{
                fontSize: 10,
                fontFamily: "monospace",
                color: C.accent,
                letterSpacing: 2,
              }}
            >
              SYSTEM ONLINE
            </span>
          </div>
        </div>

        {/* Card */}
        <div
          style={{
            background: C.card,
            border: `1px solid ${C.border}`,
            borderRadius: 16,
            padding: 28,
          }}
        >
          {/* Tabs */}
          <div
            style={{
              display: "flex",
              background: C.surface,
              borderRadius: 8,
              padding: 4,
              marginBottom: 22,
            }}
          >
            {[
              ["login", "LOGIN"],
              ["signup", "REGISTER"],
            ].map(([m, lbl]) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  reset();
                }}
                style={{
                  flex: 1,
                  padding: "9px",
                  borderRadius: 6,
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "monospace",
                  fontWeight: 700,
                  fontSize: 12,
                  letterSpacing: 1,
                  background: mode === m ? C.accent : "transparent",
                  color: mode === m ? "#000" : C.muted,
                  transition: "all 0.2s",
                }}
              >
                {lbl}
              </button>
            ))}
          </div>

          {/* Username */}
          <div style={{ marginBottom: 14 }}>
            <label
              style={{
                fontSize: 11,
                color: C.muted,
                fontFamily: "monospace",
                textTransform: "uppercase",
                letterSpacing: 1,
                display: "block",
                marginBottom: 6,
              }}
            >
              Username
            </label>
            <input
              style={inp}
              placeholder="enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" &&
                (mode === "login" ? handleLogin() : handleSignup())
              }
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: mode === "signup" ? 14 : 22 }}>
            <label
              style={{
                fontSize: 11,
                color: C.muted,
                fontFamily: "monospace",
                textTransform: "uppercase",
                letterSpacing: 1,
                display: "block",
                marginBottom: 6,
              }}
            >
              Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                type={showPass ? "text" : "password"}
                style={{ ...inp, paddingRight: 40 }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  (mode === "login" ? handleLogin() : handleSignup())
                }
              />
              <button
                onClick={() => setShowPass((s) => !s)}
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: C.muted,
                }}
              >
                {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {/* Role */}
          {mode === "signup" && (
            <div style={{ marginBottom: 22 }}>
              <label
                style={{
                  fontSize: 11,
                  color: C.muted,
                  fontFamily: "monospace",
                  textTransform: "uppercase",
                  letterSpacing: 1,
                  display: "block",
                  marginBottom: 8,
                }}
              >
                Access Role
              </label>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 8,
                }}
              >
                {["Admin", "Analyst", "Viewer"].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRole(r)}
                    style={{
                      padding: "9px",
                      borderRadius: 8,
                      border: `1px solid ${role === r ? roleInfo[r].color : C.border}`,
                      background:
                        role === r ? roleInfo[r].color + "20" : "transparent",
                      color: role === r ? roleInfo[r].color : C.muted,
                      cursor: "pointer",
                      fontFamily: "monospace",
                      fontWeight: 700,
                      fontSize: 11,
                    }}
                  >
                    {r}
                  </button>
                ))}
              </div>
              {role && (
                <div
                  style={{
                    fontSize: 11,
                    color: roleInfo[role].color,
                    fontFamily: "monospace",
                    marginTop: 8,
                  }}
                >
                  ▸ {roleInfo[role].desc}
                </div>
              )}
            </div>
          )}

          {/* Submit */}
          <button
            onClick={mode === "login" ? handleLogin : handleSignup}
            disabled={loading}
            style={{
              width: "100%",
              padding: "13px",
              borderRadius: 8,
              background: loading ? C.dim : C.accent,
              color: loading ? C.muted : "#000",
              border: "none",
              cursor: loading ? "not-allowed" : "pointer",
              fontWeight: 900,
              fontFamily: "monospace",
              fontSize: 14,
              letterSpacing: 2,
            }}
          >
            {loading
              ? "AUTHENTICATING..."
              : mode === "login"
                ? "→ ACCESS SYSTEM"
                : "→ CREATE ACCOUNT"}
          </button>

          {msg && (
            <div
              style={{
                textAlign: "center",
                marginTop: 12,
                fontSize: 12,
                color: msgType === "success" ? C.accent : C.red,
                fontFamily: "monospace",
              }}
            >
              {msgType === "success" ? "✓" : "✗"} {msg}
            </div>
          )}
        </div>
        <div
          style={{
            textAlign: "center",
            marginTop: 16,
            fontSize: 10,
            color: C.muted,
            fontFamily: "monospace",
            letterSpacing: 2,
          }}
        >
          PURPLEOPS • AUTHORIZED ACCESS ONLY
        </div>
      </div>
    </div>
  );
}

/* =====================================================
   SHARED UI
===================================================== */
function Badge({ severity }) {
  const color = SEV_COLOR[severity] || C.muted;
  return (
    <span
      style={{
        background: color + "22",
        color,
        border: `1px solid ${color}55`,
        borderRadius: 4,
        padding: "2px 8px",
        fontSize: 11,
        fontFamily: "monospace",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: 1,
      }}
    >
      {severity}
    </span>
  );
}

function SectionHeader({ title, sub }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 3,
            height: 20,
            background: C.accent,
            borderRadius: 2,
          }}
        />
        <h2
          style={{
            margin: 0,
            fontSize: 16,
            fontWeight: 700,
            color: C.text,
            fontFamily: "monospace",
          }}
        >
          {title}
        </h2>
      </div>
      {sub && (
        <div
          style={{ fontSize: 12, color: C.muted, marginTop: 4, marginLeft: 13 }}
        >
          {sub}
        </div>
      )}
    </div>
  );
}

function CyberCard({ children, style = {} }) {
  return (
    <div
      style={{
        background: C.card,
        border: `1px solid ${C.border}`,
        borderRadius: 12,
        padding: 20,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function CyberStatCard({ label, value, sub, color, icon }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: C.card,
        border: `1px solid ${hov ? color : C.border}`,
        borderRadius: 12,
        padding: "18px 20px",
        position: "relative",
        overflow: "hidden",
        transition: "border-color 0.2s",
      }}
    >
      <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
      <div
        style={{
          fontSize: 28,
          fontWeight: 800,
          color,
          fontFamily: "monospace",
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{label}</div>
      {sub && (
        <div
          style={{ fontSize: 11, color, marginTop: 5, fontFamily: "monospace" }}
        >
          {sub}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          right: -16,
          bottom: -16,
          width: 64,
          height: 64,
          borderRadius: "50%",
          background: color + "08",
        }}
      />
    </div>
  );
}

function Pill({ children, tone = "slate" }) {
  const map = {
    critical: { bg: C.red + "22", color: C.red, border: C.red + "55" },
    high: { bg: "#ff6b3522", color: "#ff6b35", border: "#ff6b3555" },
    medium: { bg: C.yellow + "22", color: C.yellow, border: C.yellow + "55" },
    low: { bg: C.accent + "22", color: C.accent, border: C.accent + "55" },
    slate: { bg: C.dim, color: C.muted, border: C.border },
  };
  const s = map[tone] || map.slate;
  return (
    <span
      style={{
        background: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
        borderRadius: 4,
        padding: "2px 8px",
        fontSize: 11,
        fontFamily: "monospace",
        fontWeight: 700,
      }}
    >
      {children}
    </span>
  );
}

/* =====================================================
   CHARTS
===================================================== */
const TT = {
  background: C.card,
  border: `1px solid ${C.border}`,
  borderRadius: 8,
  fontSize: 12,
  color: C.text,
};

function PriorityDonut({ data }) {
  const d = Object.entries(data)
    .map(([name, value]) => ({ name, value }))
    .filter((x) => x.value > 0);
  if (!d.length) return <EmptyChart label="No data yet." />;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={d}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={3}
          dataKey="value"
        >
          {d.map((e) => (
            <Cell key={e.name} fill={PRIORITY_COLORS[e.name] || C.muted} />
          ))}
        </Pie>
        <Tooltip contentStyle={TT} />
        <Legend
          iconType="circle"
          iconSize={10}
          wrapperStyle={{ fontSize: 12, color: C.muted }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

function StatusBar({ data }) {
  const d = Object.entries(data).map(([name, value]) => ({ name, value }));
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={d} barSize={40}>
        <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
        <XAxis dataKey="name" tick={{ fontSize: 12, fill: C.muted }} />
        <YAxis tick={{ fontSize: 12, fill: C.muted }} allowDecimals={false} />
        <Tooltip contentStyle={TT} />
        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
          {d.map((e) => (
            <Cell key={e.name} fill={STATUS_COLORS[e.name] || C.indigo} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function ScanAreaChart({ data }) {
  const d = data.slice(-10).map((h, i) => ({
    scan: `S${i + 1}`,
    Critical: h.critical || 0,
    High: h.high || 0,
    Medium: h.medium || 0,
  }));
  if (!d.length) return <EmptyChart label="No scan history yet." />;
  return (
    <ResponsiveContainer width="100%" height={250}>
      <AreaChart data={d}>
        <defs>
          {[
            ["cG", C.red],
            ["hG", "#ff6b35"],
            ["mG", C.yellow],
          ].map(([id, color]) => (
            <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
        <XAxis dataKey="scan" tick={{ fontSize: 11, fill: C.muted }} />
        <YAxis tick={{ fontSize: 11, fill: C.muted }} allowDecimals={false} />
        <Tooltip contentStyle={TT} />
        <Legend
          iconType="circle"
          iconSize={10}
          wrapperStyle={{ fontSize: 12, color: C.muted }}
        />
        <Area
          type="monotone"
          dataKey="Critical"
          stroke={C.red}
          fill="url(#cG)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="High"
          stroke="#ff6b35"
          fill="url(#hG)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="Medium"
          stroke={C.yellow}
          fill="url(#mG)"
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function TopRisksChart({ assets, vulns }) {
  const rm = {};
  vulns.forEach((v) => {
    rm[v.asset_id] = (rm[v.asset_id] || 0) + (v.risk_score || 0);
  });
  const d = assets
    .map((a) => ({ name: a.name || `Asset ${a.id}`, risk: rm[a.id] || 0 }))
    .sort((a, b) => b.risk - a.risk)
    .slice(0, 6);
  if (!d.length || d.every((x) => x.risk === 0))
    return <EmptyChart label="No risk data yet." />;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={d} layout="vertical" barSize={16}>
        <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
        <XAxis type="number" tick={{ fontSize: 11, fill: C.muted }} />
        <YAxis
          dataKey="name"
          type="category"
          width={90}
          tick={{ fontSize: 11, fill: C.muted }}
        />
        <Tooltip contentStyle={TT} />
        <Bar dataKey="risk" fill={C.indigo} radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function TrendLine({ history }) {
  const d = history
    .slice(-10)
    .map((h, i) => ({ scan: `#${i + 1}`, total: h.total_vulns || 0 }));
  if (!d.length) return <EmptyChart label="No trend data yet." />;
  return (
    <ResponsiveContainer width="100%" height={180}>
      <LineChart data={d}>
        <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
        <XAxis dataKey="scan" tick={{ fontSize: 11, fill: C.muted }} />
        <YAxis tick={{ fontSize: 11, fill: C.muted }} allowDecimals={false} />
        <Tooltip contentStyle={TT} />
        <Line
          type="monotone"
          dataKey="total"
          stroke={C.accent}
          strokeWidth={2}
          dot={{ fill: C.accent, r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

function NistChart({ data }) {
  const d = Object.entries(data)
    .slice(0, 10)
    .map(([control, count]) => ({ control, count }));
  if (!d.length) return <EmptyChart label="No compliance data yet." />;
  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={d} layout="vertical" barSize={14}>
        <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
        <XAxis
          type="number"
          tick={{ fontSize: 10, fill: C.muted }}
          allowDecimals={false}
        />
        <YAxis
          dataKey="control"
          type="category"
          width={70}
          tick={{ fontSize: 10, fill: C.muted }}
        />
        <Tooltip contentStyle={TT} />
        <Bar dataKey="count" fill={C.indigo} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function EmptyChart({ label }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "32px 0",
        fontSize: 13,
        color: C.muted,
        fontFamily: "monospace",
      }}
    >
      {label}
    </div>
  );
}

/* =====================================================
   ALERT CENTER PAGE
===================================================== */
function AlertCenter({ vulns, assets }) {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");

  const liveAlerts = vulns
    .filter((v) => v.priority === "Critical" || v.priority === "High")
    .map((v) => ({
      id: "R" + v.id,
      severity: (v.priority || "").toLowerCase(),
      type: v.service || "Unknown Service",
      host:
        assets.find((a) => a.id === v.asset_id)?.name || `Asset ${v.asset_id}`,
      ip: assets.find((a) => a.id === v.asset_id)?.target || "—",
      time: "live",
      status: (v.status || "open").toLowerCase(),
      cve: v.cve_id,
      cvss: v.cvss_score || v.risk_score,
      real: true,
    }));

  const all = [...liveAlerts, ...DEMO_ALERTS];
  const filtered =
    filter === "all" ? all : all.filter((a) => a.severity === filter);
  const sColor = (s) =>
    s === "open"
      ? C.red
      : s === "investigating"
        ? C.yellow
        : s === "escalated"
          ? C.purple
          : C.accent;

  return (
    <div>
      <SectionHeader
        title="ALERT CENTER"
        sub={`${liveAlerts.length} live alerts from scans + demo threat feed`}
      />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: selected ? "1fr 360px" : "1fr",
          gap: 16,
        }}
      >
        <div>
          <div
            style={{
              display: "flex",
              gap: 8,
              marginBottom: 16,
              flexWrap: "wrap",
            }}
          >
            {["all", "critical", "high", "medium", "low"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: "6px 14px",
                  borderRadius: 6,
                  cursor: "pointer",
                  fontSize: 11,
                  fontFamily: "monospace",
                  textTransform: "uppercase",
                  border: `1px solid ${filter === f ? C.accent : C.border}`,
                  background: filter === f ? C.accent + "20" : "transparent",
                  color: filter === f ? C.accent : C.muted,
                }}
              >
                {f}
              </button>
            ))}
          </div>
          <CyberCard style={{ padding: 0, overflow: "hidden" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "100px 1fr 140px 130px 80px 90px",
                padding: "10px 16px",
                background: C.surface,
                fontSize: 11,
                color: C.muted,
                fontFamily: "monospace",
                textTransform: "uppercase",
                letterSpacing: 1,
              }}
            >
              <span>Severity</span>
              <span>Alert Type</span>
              <span>Host</span>
              <span>IP/Target</span>
              <span>Time</span>
              <span>Status</span>
            </div>
            {filtered.map((a) => (
              <div
                key={a.id}
                onClick={() => setSelected(selected?.id === a.id ? null : a)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "100px 1fr 140px 130px 80px 90px",
                  padding: "13px 16px",
                  borderTop: `1px solid ${C.border}`,
                  cursor: "pointer",
                  background:
                    selected?.id === a.id ? C.accent + "10" : "transparent",
                  borderLeft: `3px solid ${selected?.id === a.id ? C.accent : a.real ? C.accent + "88" : "transparent"}`,
                  transition: "background 0.15s",
                }}
                onMouseEnter={(e) => {
                  if (selected?.id !== a.id)
                    e.currentTarget.style.background = C.surface;
                }}
                onMouseLeave={(e) => {
                  if (selected?.id !== a.id)
                    e.currentTarget.style.background = "transparent";
                }}
              >
                <span>
                  <Badge severity={a.severity} />
                </span>
                <span
                  style={{
                    color: C.text,
                    fontSize: 13,
                    fontWeight: 600,
                    alignSelf: "center",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  {a.real && (
                    <span
                      style={{
                        fontSize: 9,
                        background: C.accent + "22",
                        color: C.accent,
                        padding: "1px 5px",
                        borderRadius: 3,
                        fontFamily: "monospace",
                      }}
                    >
                      LIVE
                    </span>
                  )}
                  {a.type}
                </span>
                <span
                  style={{
                    color: C.muted,
                    fontSize: 12,
                    fontFamily: "monospace",
                    alignSelf: "center",
                  }}
                >
                  {a.host}
                </span>
                <span
                  style={{
                    color: C.cyan,
                    fontSize: 11,
                    fontFamily: "monospace",
                    alignSelf: "center",
                  }}
                >
                  {a.ip}
                </span>
                <span
                  style={{ color: C.muted, fontSize: 12, alignSelf: "center" }}
                >
                  {a.time}
                </span>
                <span style={{ alignSelf: "center" }}>
                  <span
                    style={{
                      fontSize: 11,
                      fontFamily: "monospace",
                      padding: "2px 8px",
                      borderRadius: 4,
                      background: sColor(a.status) + "22",
                      color: sColor(a.status),
                    }}
                  >
                    {a.status}
                  </span>
                </span>
              </div>
            ))}
          </CyberCard>
        </div>

        {selected && (
          <CyberCard>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 18,
              }}
            >
              <span
                style={{
                  fontFamily: "monospace",
                  fontWeight: 700,
                  color: C.text,
                }}
              >
                ◈ ALERT DETAIL
              </span>
              <button
                onClick={() => setSelected(null)}
                style={{
                  background: "none",
                  border: "none",
                  color: C.muted,
                  cursor: "pointer",
                  fontSize: 18,
                }}
              >
                ✕
              </button>
            </div>
            <Badge severity={selected.severity} />
            <h3
              style={{
                color: C.text,
                margin: "12px 0 16px",
                fontFamily: "monospace",
              }}
            >
              {selected.type}
            </h3>
            {[
              ["Host", selected.host],
              ["IP/Target", selected.ip],
              ["Time", selected.time],
              ["Status", selected.status],
              ...(selected.cve ? [["CVE ID", selected.cve]] : []),
              selected.cvss ? [["CVSS Score", selected.cvss]] : [],
            ].map(([k, v]) => (
              <div
                key={k}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "8px 0",
                  borderBottom: `1px solid ${C.border}`,
                }}
              >
                <span style={{ fontSize: 12, color: C.muted }}>{k}</span>
                <span
                  style={{
                    fontSize: 12,
                    color: C.cyan,
                    fontFamily: "monospace",
                  }}
                >
                  {v}
                </span>
              </div>
            ))}
            <div
              style={{
                marginTop: 14,
                padding: 12,
                background: C.surface,
                borderRadius: 8,
                fontFamily: "monospace",
                fontSize: 11,
                color: C.accent,
              }}
            >
              <div>$ analyzing threat vector...</div>
              <div style={{ color: C.muted, marginTop: 4 }}>
                → Correlated with similar events
              </div>
              <div style={{ color: C.red, marginTop: 4 }}>
                ⚠ REVIEW RECOMMENDED
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button
                style={{
                  flex: 1,
                  padding: "9px",
                  borderRadius: 8,
                  background: C.accent,
                  color: "#000",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 700,
                  fontSize: 12,
                  fontFamily: "monospace",
                }}
              >
                ✓ Investigate
              </button>
              <button
                onClick={() => setSelected(null)}
                style={{
                  flex: 1,
                  padding: "9px",
                  borderRadius: 8,
                  background: C.red + "22",
                  color: C.red,
                  border: `1px solid ${C.red}44`,
                  cursor: "pointer",
                  fontWeight: 700,
                  fontSize: 12,
                  fontFamily: "monospace",
                }}
              >
                ✕ Dismiss
              </button>
            </div>
          </CyberCard>
        )}
      </div>
    </div>
  );
}

/* =====================================================
   WEB SCANNER PAGE
===================================================== */
function WebScanner({ authFetch, assets, addLog }) {
  const [url, setUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState(null);
  const [scanType, setScanType] = useState("full");
  const [assetId, setAssetId] = useState("");
  const [msg, setMsg] = useState("");

  const stage =
    progress < 20
      ? "→ DNS resolution & port enum..."
      : progress < 40
        ? "→ Service fingerprinting..."
        : progress < 60
          ? "→ Running vuln checks..."
          : progress < 80
            ? "→ Testing injection points..."
            : "→ Generating report...";

  const startScan = async () => {
    if (!url) return;
    setScanning(true);
    setProgress(0);
    setResults(null);
    setMsg("");
    if (assetId) {
      addLog(`⚡ Web scan → ${url}`);
      const t = setInterval(
        () => setProgress((p) => (p < 90 ? p + 8 : p)),
        400,
      );
      try {
        const res = await authFetch(
          `${API_BASE}/scan/${assetId}?target=${encodeURIComponent(url)}`,
          { method: "POST" },
        );
        const data = await res.json();
        clearInterval(t);
        setProgress(100);
        setMsg(data.message || "Scan complete!");
        addLog(`Done: ${data.message || "OK"}`);
      } catch {
        setMsg("Scan failed.");
        clearInterval(t);
      } finally {
        setScanning(false);
        setTimeout(() => setProgress(0), 1200);
      }
      return;
    }
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setScanning(false);
          setResults({
            target: url,
            score: 42,
            openPorts: ["80/HTTP", "443/HTTPS", "8080/HTTP-Alt", "22/SSH"],
            vulns: [
              {
                sev: "critical",
                name: "SQL Injection",
                path: "/api/users?id=",
                cvss: "9.8",
              },
              {
                sev: "high",
                name: "XSS Reflected",
                path: "/search?q=",
                cvss: "7.4",
              },
              {
                sev: "high",
                name: "Outdated OpenSSL",
                path: "Server",
                cvss: "7.2",
              },
              {
                sev: "medium",
                name: "Missing CSP Header",
                path: "Headers",
                cvss: "5.3",
              },
              {
                sev: "low",
                name: "Cookie No HttpOnly",
                path: "Session",
                cvss: "3.1",
              },
            ],
            tech: ["Apache 2.4.41", "PHP 7.2.0", "MySQL 5.7", "jQuery 1.12.4"],
          });
          return 100;
        }
        return p + Math.random() * 8;
      });
    }, 150);
  };

  const sc = (s) => (s < 40 ? C.red : s < 70 ? C.yellow : C.accent);

  return (
    <div>
      <SectionHeader
        title="WEB VULNERABILITY SCANNER"
        sub="OWASP ZAP powered active recon & assessment"
      />
      <div
        style={{
          background: C.red + "11",
          border: `1px solid ${C.red}33`,
          borderRadius: 8,
          padding: "10px 16px",
          marginBottom: 16,
          fontSize: 12,
          color: "#ff6b6b",
        }}
      >
        ⚠ OFFENSIVE TOOL — Use only on systems you own or have explicit
        permission to test.
      </div>
      <CyberCard style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <select
            value={assetId}
            onChange={(e) => {
              setAssetId(e.target.value);
              const a = assets.find((a) => String(a.id) === e.target.value);
              if (a) setUrl(a.target);
            }}
            style={{
              background: C.surface,
              border: `1px solid ${C.border}`,
              borderRadius: 8,
              padding: "12px 14px",
              color: C.text,
              fontFamily: "monospace",
              fontSize: 12,
              outline: "none",
            }}
          >
            <option value="">— Asset or type URL —</option>
            {assets
              .filter((a) => a.target?.startsWith("http"))
              .map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.target})
                </option>
              ))}
          </select>
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              background: C.surface,
              border: `1px solid ${C.border}`,
              borderRadius: 8,
              padding: "0 14px",
              gap: 8,
            }}
          >
            <span style={{ color: C.muted, fontFamily: "monospace" }}>$</span>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://target.com"
              style={{
                flex: 1,
                background: "none",
                border: "none",
                color: C.text,
                fontFamily: "monospace",
                fontSize: 13,
                outline: "none",
                padding: "12px 0",
              }}
            />
          </div>
          <button
            onClick={startScan}
            disabled={scanning || !url}
            style={{
              padding: "0 24px",
              borderRadius: 8,
              background: scanning ? C.dim : C.accent,
              color: scanning ? C.muted : "#000",
              border: "none",
              cursor: scanning ? "not-allowed" : "pointer",
              fontWeight: 800,
              fontFamily: "monospace",
              fontSize: 14,
            }}
          >
            {scanning ? "SCANNING..." : "SCAN →"}
          </button>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[
            ["full", "Full Audit"],
            ["vulns", "Vuln Scan"],
            ["headers", "Headers"],
            ["ports", "Port Scan"],
            ["tech", "Tech Stack"],
          ].map(([k, v]) => (
            <button
              key={k}
              onClick={() => setScanType(k)}
              style={{
                padding: "5px 12px",
                borderRadius: 6,
                fontSize: 11,
                fontFamily: "monospace",
                cursor: "pointer",
                border: `1px solid ${scanType === k ? C.accent : C.border}`,
                background: scanType === k ? C.accent + "20" : "transparent",
                color: scanType === k ? C.accent : C.muted,
              }}
            >
              {v}
            </button>
          ))}
        </div>
        {scanning && (
          <div style={{ marginTop: 14 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 12,
                marginBottom: 6,
                fontFamily: "monospace",
              }}
            >
              <span style={{ color: C.accent }}>{stage}</span>
              <span style={{ color: C.muted }}>{Math.round(progress)}%</span>
            </div>
            <div style={{ height: 4, background: C.dim, borderRadius: 2 }}>
              <div
                style={{
                  width: `${progress}%`,
                  height: "100%",
                  background: C.accent,
                  borderRadius: 2,
                  transition: "width 0.1s",
                  boxShadow: `0 0 10px ${C.accent}`,
                }}
              />
            </div>
          </div>
        )}
        {msg && (
          <div
            style={{
              marginTop: 10,
              fontSize: 12,
              color: C.accent,
              fontFamily: "monospace",
            }}
          >
            ✓ {msg}
          </div>
        )}
      </CyberCard>

      {results && (
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}
        >
          <CyberCard>
            <div
              style={{
                fontFamily: "monospace",
                fontWeight: 700,
                color: C.text,
                marginBottom: 14,
              }}
            >
              ◉ SECURITY SCORE
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                marginBottom: 14,
              }}
            >
              <div
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: "50%",
                  border: `4px solid ${sc(results.score)}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    fontSize: 24,
                    fontWeight: 900,
                    color: sc(results.score),
                    fontFamily: "monospace",
                  }}
                >
                  {results.score}
                </span>
              </div>
              <div>
                <div
                  style={{
                    color: C.red,
                    fontWeight: 700,
                    fontFamily: "monospace",
                  }}
                >
                  VULNERABLE
                </div>
                <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>
                  {results.vulns.length} issues found
                </div>
              </div>
            </div>
            <div
              style={{
                fontSize: 11,
                fontFamily: "monospace",
                color: C.muted,
                marginBottom: 8,
                textTransform: "uppercase",
                letterSpacing: 1,
              }}
            >
              Open Ports
            </div>
            {results.openPorts.map((p) => (
              <div
                key={p}
                style={{
                  fontSize: 12,
                  color: C.cyan,
                  fontFamily: "monospace",
                  marginBottom: 4,
                }}
              >
                ▸ {p}
              </div>
            ))}
          </CyberCard>
          <CyberCard>
            <div
              style={{
                fontFamily: "monospace",
                fontWeight: 700,
                color: C.text,
                marginBottom: 14,
              }}
            >
              ⬡ TECH FINGERPRINT
            </div>
            {results.tech.map((t) => (
              <div
                key={t}
                style={{
                  padding: "8px 0",
                  borderBottom: `1px solid ${C.border}`,
                  fontSize: 12,
                  fontFamily: "monospace",
                  color: C.accent,
                }}
              >
                ▸ {t}
              </div>
            ))}
          </CyberCard>
          <CyberCard style={{ gridColumn: "span 2" }}>
            <div
              style={{
                fontFamily: "monospace",
                fontWeight: 700,
                color: C.text,
                marginBottom: 14,
              }}
            >
              ◆ VULNERABILITIES FOUND
            </div>
            {results.vulns.map((v, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 0",
                  borderBottom: `1px solid ${C.border}`,
                }}
              >
                <Badge severity={v.sev} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: C.text, fontWeight: 600 }}>
                    {v.name}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: C.muted,
                      fontFamily: "monospace",
                    }}
                  >
                    {v.path}
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 12,
                    color: C.yellow,
                    fontFamily: "monospace",
                  }}
                >
                  CVSS {v.cvss}
                </span>
              </div>
            ))}
          </CyberCard>
        </div>
      )}
    </div>
  );
}

/* =====================================================
   NET SCANNER PAGE
===================================================== */
function NetScanner({ authFetch, assets, addLog }) {
  const [target, setTarget] = useState("");
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState(null);
  const [log, setLog] = useState([]);
  const [assetId, setAssetId] = useState("");
  const logRef = useRef(null);
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [log]);

  const startScan = async () => {
    if (!target) return;
    setScanning(true);
    setProgress(0);
    setResults(null);
    setLog(["$ initializing nmap engine...", `$ target: ${target}`]);
    if (assetId) {
      addLog(`⚡ Net scan → ${target}`);
      const t = setInterval(() => {
        setProgress((p) => (p < 90 ? p + 8 : p));
        setLog((l) => [...l, `$ probing ${target}...`]);
      }, 600);
      try {
        const res = await authFetch(
          `${API_BASE}/scan/${assetId}?target=${encodeURIComponent(target)}`,
          { method: "POST" },
        );
        const d = await res.json();
        clearInterval(t);
        setProgress(100);
        //new changes
        if (d && d.vulnerabilities){
          setResults(d.vulnerabilities);
        } else if (Array.isArray(d)) {
          setResults(d);
        } else {
          setResults([]);
        }
        //end new changes
        setLog((l) => [...l, `✓ ${d.message || "Scan complete"}`]);
        addLog(`Net scan done: ${d.message || "OK"}`);
      } catch {
        setLog((l) => [...l, "✗ Scan failed"]);
        clearInterval(t);
      } finally {
        setScanning(false);
        setTimeout(() => setProgress(0), 1200);
      }
      return;
    }
    const msgs = [
      "$ ARP scan...",
      "$ TCP SYN scan...",
      `[VULN] open port 22 on ${target}`,
      "$ OS detection...",
      "[VULN] MySQL exposed on 3306",
      "$ service version detection...",
      "$ generating report...",
    ];
    let i = 0;
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setScanning(false);
          setResults([
            {
              ip: target,
              hostname: "target-host",
              os: "Linux Ubuntu 20.04",
              ports: "22,80,443",
              risk: "high",
              status: "up",
            },
            {
              ip: "192.168.1.1",
              hostname: "gateway",
              os: "RouterOS",
              ports: "22,80",
              risk: "medium",
              status: "up",
            },
            {
              ip: "192.168.1.50",
              hostname: "db-server",
              os: "CentOS 7",
              ports: "3306,22",
              risk: "critical",
              status: "up",
            },
          ]);
          return 100;
        }
        return p + 14;
      });
      if (i < msgs.length) {
        setLog((l) => [...l, msgs[i]]);
        i++;
      }
    }, 500);
  };

  return (
    <div>
      <SectionHeader
        title="NETWORK SCANNER"
        sub="Nmap powered host discovery & port scanning"
      />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
          marginBottom: 16,
        }}
      >
        <CyberCard>
          <div
            style={{
              fontFamily: "monospace",
              fontWeight: 700,
              color: C.text,
              marginBottom: 14,
            }}
          >
            ◎ SCAN CONFIGURATION
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <select
              value={assetId}
              onChange={(e) => {
                setAssetId(e.target.value);
                const a = assets.find((a) => String(a.id) === e.target.value);
                if (a) setTarget(a.target);
              }}
              style={{
                background: C.surface,
                border: `1px solid ${C.border}`,
                borderRadius: 8,
                padding: "10px 14px",
                color: C.text,
                fontFamily: "monospace",
                fontSize: 12,
                outline: "none",
              }}
            >
              <option value="">— Select Asset or enter IP —</option>
              {assets
                .filter((a) => !a.target?.startsWith("http"))
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.target})
                  </option>
                ))}
            </select>
            <input
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="192.168.1.0/24 or IP"
              style={{
                background: C.surface,
                border: `1px solid ${C.border}`,
                borderRadius: 8,
                padding: "10px 14px",
                color: C.text,
                fontFamily: "monospace",
                fontSize: 13,
                outline: "none",
              }}
            />
            <button
              onClick={startScan}
              disabled={scanning || !target}
              style={{
                padding: "11px",
                borderRadius: 8,
                background: scanning ? C.dim : C.accent,
                color: scanning ? C.muted : "#000",
                border: "none",
                cursor: scanning ? "not-allowed" : "pointer",
                fontWeight: 800,
                fontFamily: "monospace",
                fontSize: 14,
              }}
            >
              {scanning
                ? `SCANNING... ${Math.round(progress)}%`
                : "LAUNCH SCAN →"}
            </button>
            {scanning && (
              <div style={{ height: 4, background: C.dim, borderRadius: 2 }}>
                <div
                  style={{
                    width: `${progress}%`,
                    height: "100%",
                    background: C.accent,
                    borderRadius: 2,
                    transition: "width 0.1s",
                  }}
                />
              </div>
            )}
          </div>
        </CyberCard>
        <CyberCard style={{ padding: 16 }}>
          <div
            style={{
              fontFamily: "monospace",
              fontSize: 11,
              color: C.accent,
              marginBottom: 8,
            }}
          >
            ● terminal output
          </div>
          <div
            ref={logRef}
            style={{
              height: 160,
              overflow: "auto",
              fontFamily: "monospace",
              fontSize: 11,
              lineHeight: 1.8,
            }}
          >
            {log.length === 0 && (
              <div style={{ color: C.muted }}>$ waiting for scan...</div>
            )}
            {log.map((l, i) => (
              <div
                key={i}
                style={{
                  color: l.includes("VULN")
                    ? C.red
                    : l.startsWith("$")
                      ? C.accent
                      : C.muted,
                }}
              >
                {l}
              </div>
            ))}
          </div>
        </CyberCard>
      </div>
      {Array.isArray(results) && results.length > 0 && (               //new changes old- "{results && ("
        <CyberCard>
          <div
            style={{
              fontFamily: "monospace",
              fontWeight: 700,
              color: C.text,
              marginBottom: 14,
            }}
          >
            ◎ DISCOVERED HOSTS ({results.length})
          </div>
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontFamily: "monospace",
                fontSize: 12,
              }}
            >
              <thead>
                <tr
                  style={{
                    color: C.muted,
                    textTransform: "uppercase",
                    fontSize: 11,
                  }}
                >
                  {["IP", "Hostname", "OS", "Open Ports", "Risk", "Status"].map(
                    (h) => (
                      <th
                        key={h}
                        style={{ textAlign: "left", padding: "6px 8px" }}
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {results.map((h, i) => (
                  <tr key={i} style={{ borderTop: `1px solid ${C.border}` }}>
                    <td style={{ padding: "12px 8px", color: C.cyan }}>
                      {h.ip}
                    </td>
                    <td style={{ padding: "12px 8px", color: C.muted }}>
                      {h.hostname}
                    </td>
                    <td style={{ padding: "12px 8px", color: C.text }}>
                      {h.os}
                    </td>
                    <td style={{ padding: "12px 8px", color: C.accent }}>
                      {h.ports}
                    </td>
                    <td style={{ padding: "12px 8px" }}>
                      <Badge severity={h.risk} />
                    </td>
                    <td style={{ padding: "12px 8px", color: C.accent }}>
                      ● {h.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CyberCard>
      )}
    </div>
  );
}

/* =====================================================
   THREAT INTEL PAGE
===================================================== */
function ThreatIntel() {
  const [ioc, setIoc] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const lookup = () => {
    if (!ioc) return;
    setLoading(true);
    setTimeout(() => {
      setResult({
        value: ioc,
        verdict: "malicious",
        score: 92,
        country: "🇷🇺 Russia",
        isp: "Frantech Solutions",
        tags: ["TOR Exit Node", "C2 Server", "Botnet", "Ransomware"],
        detections: 47,
        totalEngines: 72,
        firstSeen: "2023-03-12",
        lastSeen: "2024-01-15",
        reports: [
          { source: "VirusTotal", score: "47/72", verdict: "malicious" },
          { source: "AbuseIPDB", score: "98%", verdict: "malicious" },
          { source: "Shodan", score: "–", verdict: "ports: 22,80,443" },
        ],
      });
      setLoading(false);
    }, 1200);
  };

  return (
    <div>
      <SectionHeader
        title="THREAT INTELLIGENCE"
        sub="IOC lookup & reputation analysis"
      />
      <CyberCard style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <input
            value={ioc}
            onChange={(e) => setIoc(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && lookup()}
            placeholder="Enter IP, domain, hash, or URL..."
            style={{
              flex: 1,
              background: C.surface,
              border: `1px solid ${C.border}`,
              borderRadius: 8,
              padding: "12px 16px",
              color: C.text,
              fontFamily: "monospace",
              fontSize: 13,
              outline: "none",
            }}
          />
          <button
            onClick={lookup}
            style={{
              padding: "0 24px",
              borderRadius: 8,
              background: C.accent,
              color: "#000",
              border: "none",
              cursor: "pointer",
              fontWeight: 800,
              fontFamily: "monospace",
            }}
          >
            LOOKUP →
          </button>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["IP Address", "Domain", "File Hash", "URL", "Email"].map((t) => (
            <button
              key={t}
              style={{
                padding: "5px 12px",
                borderRadius: 6,
                border: `1px solid ${C.border}`,
                background: "transparent",
                color: C.muted,
                fontSize: 11,
                cursor: "pointer",
                fontFamily: "monospace",
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </CyberCard>
      {loading && (
        <div
          style={{
            textAlign: "center",
            padding: 40,
            fontFamily: "monospace",
            color: C.accent,
          }}
        >
          ⟳ Querying threat databases...
        </div>
      )}
      {result && (
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}
        >
          <CyberCard style={{ border: `2px solid ${C.red}` }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <span
                style={{
                  fontFamily: "monospace",
                  fontWeight: 700,
                  color: C.text,
                }}
              >
                ◆ VERDICT
              </span>
              <span
                style={{
                  background: C.red + "22",
                  color: C.red,
                  padding: "4px 12px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 700,
                  fontFamily: "monospace",
                }}
              >
                ⚠ MALICIOUS
              </span>
            </div>
            <div
              style={{
                fontSize: 18,
                fontFamily: "monospace",
                color: C.cyan,
                marginBottom: 14,
              }}
            >
              {result.value}
            </div>
            <div
              style={{
                display: "flex",
                gap: 6,
                flexWrap: "wrap",
                marginBottom: 14,
              }}
            >
              {result.tags.map((t) => (
                <span
                  key={t}
                  style={{
                    fontSize: 11,
                    padding: "3px 8px",
                    borderRadius: 4,
                    background: C.red + "22",
                    color: C.red,
                    fontFamily: "monospace",
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
            {[
              ["Country", result.country],
              ["ISP", result.isp],
              ["First Seen", result.firstSeen],
              ["Last Seen", result.lastSeen],
            ].map(([k, v]) => (
              <div
                key={k}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "8px 0",
                  borderBottom: `1px solid ${C.border}`,
                }}
              >
                <span style={{ fontSize: 12, color: C.muted }}>{k}</span>
                <span
                  style={{
                    fontSize: 12,
                    color: C.text,
                    fontFamily: "monospace",
                  }}
                >
                  {v}
                </span>
              </div>
            ))}
          </CyberCard>
          <CyberCard>
            <div
              style={{
                fontFamily: "monospace",
                fontWeight: 700,
                color: C.text,
                marginBottom: 14,
              }}
            >
              ◈ ENGINE DETECTIONS
            </div>
            <div style={{ textAlign: "center", marginBottom: 16 }}>
              <div
                style={{
                  fontSize: 44,
                  fontWeight: 900,
                  color: C.red,
                  fontFamily: "monospace",
                }}
              >
                {result.detections}
              </div>
              <div style={{ fontSize: 13, color: C.muted }}>
                of {result.totalEngines} engines flagged
              </div>
              <div
                style={{
                  height: 8,
                  background: C.dim,
                  borderRadius: 4,
                  marginTop: 10,
                }}
              >
                <div
                  style={{
                    width: `${(result.detections / result.totalEngines) * 100}%`,
                    height: "100%",
                    background: C.red,
                    borderRadius: 4,
                  }}
                />
              </div>
            </div>
            {result.reports.map((r) => (
              <div
                key={r.source}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px",
                  background: C.surface,
                  borderRadius: 8,
                  marginBottom: 8,
                }}
              >
                <span style={{ fontSize: 13, color: C.text, fontWeight: 600 }}>
                  {r.source}
                </span>
                <span
                  style={{
                    fontSize: 12,
                    fontFamily: "monospace",
                    color: C.muted,
                  }}
                >
                  {r.score}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    color: C.red,
                    fontFamily: "monospace",
                  }}
                >
                  ● {r.verdict}
                </span>
              </div>
            ))}
          </CyberCard>
        </div>
      )}
    </div>
  );
}

/* =====================================================
   LOG EXPLORER PAGE
===================================================== */
function LogExplorer({ terminalLogs }) {
  const [query, setQuery] = useState("");
  const STATIC = [
    {
      time: "14:23:01",
      host: "WIN-DC01",
      level: "ERROR",
      source: "Security",
      event: "4625",
      msg: "An account failed to log on. Username: administrator",
    },
    {
      time: "14:23:05",
      host: "FW-01",
      level: "WARN",
      source: "Firewall",
      event: "DROP",
      msg: "Inbound connection blocked from 185.220.101.45:4444",
    },
    {
      time: "14:23:12",
      host: "WEB-SRV02",
      level: "ERROR",
      source: "Apache",
      event: "500",
      msg: "SQL error in query: SELECT * FROM users WHERE id='1 OR 1=1",
    },
    {
      time: "14:23:18",
      host: "WIN-DC01",
      level: "CRIT",
      source: "Security",
      event: "4648",
      msg: "Logon attempt using explicit credentials: DOMAIN\\svc-admin",
    },
    {
      time: "14:23:22",
      host: "MAIL-SRV",
      level: "INFO",
      source: "Exchange",
      event: "MSG",
      msg: "Email received from phishing-domain.ru blocked by filter",
    },
    {
      time: "14:23:35",
      host: "WRK-045",
      level: "WARN",
      source: "Sysmon",
      event: "1",
      msg: "Process creation: cmd.exe spawned by winword.exe",
    },
    {
      time: "14:23:40",
      host: "WIN-DC01",
      level: "CRIT",
      source: "Security",
      event: "4698",
      msg: "Scheduled task created: \\Tasks\\MicrosoftUpdate",
    },
  ];
  const socLogs = terminalLogs.map((l) => ({
    time: new Date().toLocaleTimeString(),
    host: "SOC-VULNGUARD",
    level: l.includes("ERROR")
      ? "ERROR"
      : l.includes("complete")
        ? "INFO"
        : "WARN",
    source: "VulnGuard",
    event: "SOC",
    msg: l,
  }));
  const all = [...socLogs, ...STATIC];
  const filtered = query
    ? all.filter(
        (l) =>
          l.msg.toLowerCase().includes(query.toLowerCase()) ||
          l.host.includes(query),
      )
    : all;
  const LC = { CRIT: C.red, ERROR: "#ff6b35", WARN: C.yellow, INFO: C.cyan };

  return (
    <div>
      <SectionHeader
        title="LOG EXPLORER"
        sub="PurpleOps SOC activity + security event logs"
      />
      <CyberCard>
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search logs..."
            style={{
              flex: 1,
              background: C.surface,
              border: `1px solid ${C.border}`,
              borderRadius: 8,
              padding: "10px 16px",
              color: C.text,
              fontFamily: "monospace",
              fontSize: 12,
              outline: "none",
            }}
          />
          <button
            style={{
              padding: "0 20px",
              borderRadius: 8,
              background: C.accent,
              color: "#000",
              border: "none",
              cursor: "pointer",
              fontWeight: 800,
              fontFamily: "monospace",
            }}
          >
            SEARCH
          </button>
        </div>
        <div
          style={{
            background: "#000",
            borderRadius: 8,
            padding: 14,
            fontFamily: "monospace",
            fontSize: 11,
            maxHeight: 380,
            overflow: "auto",
          }}
        >
          {filtered.map((l, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                gap: 10,
                padding: "5px 0",
                borderBottom: `1px solid ${C.border}22`,
              }}
            >
              <span style={{ color: C.muted, minWidth: 70 }}>{l.time}</span>
              <span style={{ color: C.cyan, minWidth: 100 }}>{l.host}</span>
              <span
                style={{
                  color: LC[l.level] || C.muted,
                  minWidth: 44,
                  fontWeight: 700,
                }}
              >
                {l.level}
              </span>
              <span style={{ color: C.purple, minWidth: 70 }}>{l.source}</span>
              <span style={{ color: C.muted, minWidth: 44 }}>[{l.event}]</span>
              <span style={{ color: C.text, flex: 1 }}>{l.msg}</span>
            </div>
          ))}
        </div>
        <div
          style={{
            marginTop: 10,
            fontSize: 11,
            color: C.muted,
            fontFamily: "monospace",
          }}
        >
          Showing {filtered.length} of {all.length} events
        </div>
      </CyberCard>
    </div>
  );
}

// ── STOP HERE — PASTE PART 2 DIRECTLY BELOW THIS LINE ──

/* =====================================================
   ROOT
===================================================== */
export default function App() {
  const [auth, setAuth] = useState(!!localStorage.getItem("token"));
  if (!auth) return <AuthScreen onLogin={() => setAuth(true)} />;
  return (
    <CommandCenter
      logout={() => {
        localStorage.removeItem("token");
        setAuth(false);
      }}
    />
  );
}

/* =====================================================
   COMMAND CENTER
===================================================== */
function CommandCenter({ logout }) {
  const token = localStorage.getItem("token");
  const tokenData = token ? JSON.parse(atob(token.split(".")[1])) : {};
  const currentUser = localStorage.getItem("username") || "Operator";
  const currentRole = localStorage.getItem("role") || "Analyst";
  const [page, setPage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // ── Data State ──
  const [summary, setSummary] = useState(null);
  const [assets, setAssets] = useState([]);
  const [vulns, setVulns] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [history, setHistory] = useState([]);
  const [compliance, setCompliance] = useState(null);

  // ── Scan State ──
  const [scanTarget, setScanTarget] = useState("");
  const [scanAssetId, setScanAssetId] = useState("");
  const [loading, setLoading] = useState(false);
  const [parallelLoading, setParallelLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [scanProgress, setScanProgress] = useState(0);

  // ── UI State ──
  const [terminalLogs, setTerminalLogs] = useState([
    "SOC Initialized...",
    "Threat Intelligence Connected",
  ]);
  const [showAddAsset, setShowAddAsset] = useState(false);
  const [newAsset, setNewAsset] = useState({
    name: "",
    target: "",
    asset_type: "Server",
    criticality: "Medium",
  });
  const [assetMsg, setAssetMsg] = useState("");
  const [editingVuln, setEditingVuln] = useState(null);
  const [editingTicket, setEditingTicket] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const addLog = (msg) => setTerminalLogs((l) => [...l.slice(-20), msg]);

  function authFetch(url, opts = {}) {
    return fetch(url, {
      ...opts,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...(opts.headers || {}),
      },
    });
  }

  async function fetchAll() {
    try {
      const [s, a, v, t, h] = await Promise.all([
        authFetch(`${API_BASE}/dashboard/summary`)
          .then((r) => r.json())
          .catch(() => null),
        authFetch(`${API_BASE}/assets/`)
          .then((r) => r.json())
          .catch(() => []),
        authFetch(`${API_BASE}/vulnerabilities/`)
          .then((r) => r.json())
          .catch(() => []),
        authFetch(`${API_BASE}/tickets/`)
          .then((r) => r.json())
          .catch(() => []),
        authFetch(`${API_BASE}/history/`)
          .then((r) => r.json())
          .catch(() => []),
      ]);
      setSummary(s);
      setAssets(Array.isArray(a) ? a : []);
      setVulns(Array.isArray(v) ? v : []);
      setTickets(Array.isArray(t) ? t : []);
      setHistory(Array.isArray(h) ? h : []);
      addLog(`Heartbeat ${new Date().toLocaleTimeString()}`);
    } catch (e) {
      console.error(e);
    }
  }

  async function fetchCompliance() {
    const data = await authFetch(`${API_BASE}/reports/compliance`)
      .then((r) => r.json())
      .catch(() => null);
    setCompliance(data);
  }

  useEffect(() => {
    fetchAll();
  }, []);
  useEffect(() => {
    const id = setInterval(fetchAll, 5000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (page === "compliance") fetchCompliance();
  }, [page]);

  // ── Actions ──
  async function addAsset() {
    if (!newAsset.name || !newAsset.target) {
      setAssetMsg("Name and Target required.");
      return;
    }
    const res = await authFetch(`${API_BASE}/assets/`, {
      method: "POST",
      body: JSON.stringify(newAsset),
    });
    const d = await res.json();
    if (d.id) {
      setAssetMsg("Asset added!");
      setNewAsset({
        name: "",
        target: "",
        asset_type: "Server",
        criticality: "Medium",
      });
      setShowAddAsset(false);
      addLog(`Asset added: ${newAsset.name}`);
      fetchAll();
    } else setAssetMsg("Failed.");
  }

  async function triggerScan() {
    if (!scanAssetId || !scanTarget) {
      setMsg("Asset and target required.");
      return;
    }
    setLoading(true);
    setScanProgress(10);
    setMsg("Scan started...");
    addLog(`Scan → Asset ${scanAssetId} | ${scanTarget}`);
    const timer = setInterval(
      () => setScanProgress((p) => (p < 90 ? p + 10 : p)),
      700,
    );
    try {
      const res = await authFetch(
        `${API_BASE}/scan/${scanAssetId}?target=${encodeURIComponent(scanTarget)}`,
        { method: "POST" },
      );
      const d = await res.json();
      setScanProgress(100);
      setMsg(d.message || "Scan completed");
      addLog(`Scan complete: ${d.message || "Done"}`);
      await fetchAll();
    } catch {
      setMsg("Scan failed.");
      addLog("ERROR: Scan failed.");
    } finally {
      clearInterval(timer);
      setTimeout(() => setScanProgress(0), 1200);
      setLoading(false);
    }
  }

  async function runParallelScans() {
    if (!assets.length) {
      setMsg("No assets to scan.");
      return;
    }
    setParallelLoading(true);
    setMsg("Parallel scanning...");
    addLog(`⚡ Parallel scan: ${assets.length} assets`);
    try {
      const res = await authFetch(`${API_BASE}/scan/parallel`, {
        method: "POST",
      });
      const d = await res.json();
      setMsg(d.message || "Done");
      d.results?.forEach((r) =>
        addLog(
          `Asset ${r.asset_id}: ${r.status} — ${r.findings ?? 0} findings`,
        ),
      );
      await fetchAll();
    } catch {
      setMsg("Parallel scan failed.");
    } finally {
      setParallelLoading(false);
    }
  }

  async function updateVulnStatus(id, status) {
    await authFetch(
      `${API_BASE}/vulnerabilities/${id}/status?status=${status}`,
      { method: "PUT" },
    );
    setEditingVuln(null);
    addLog(`Vuln #${id} → ${status}`);
    fetchAll();
  }

  async function updateTicketStatus(id, status) {
    await authFetch(`${API_BASE}/tickets/${id}/status?status=${status}`, {
      method: "PUT",
    });
    setEditingTicket(null);
    addLog(`Ticket #${id} → ${status}`);
    fetchAll();
  }

  async function downloadPDF() {
    setPdfLoading(true);
    addLog("Generating PDF...");
    try {
      const res = await authFetch(`${API_BASE}/reports/vulnerabilities/pdf`);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `VulnGuard_SOC_Report_${new Date().toISOString().split("T")[0]}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      addLog("PDF downloaded ✓");
    } catch {
      addLog("ERROR: PDF failed");
    } finally {
      setPdfLoading(false);
    }
  }

  // ── Computed ──
  const priorityCounts = useMemo(() => {
    const out = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    vulns.forEach((v) => {
      if (out[v.priority] !== undefined) out[v.priority]++;
    });
    return out;
  }, [vulns]);

  const statusCounts = useMemo(() => {
    const out = { Open: 0, Fixed: 0, Accepted: 0 };
    vulns.forEach((v) => {
      if (out[v.status] !== undefined) out[v.status]++;
    });
    return out;
  }, [vulns]);

  function priorityPill(p) {
    const t = (p || "").toLowerCase();
    if (t === "critical") return <Pill tone="critical">Critical</Pill>;
    if (t === "high") return <Pill tone="high">High</Pill>;
    if (t === "medium") return <Pill tone="medium">Medium</Pill>;
    if (t === "low") return <Pill tone="low">Low</Pill>;
    return <Pill>{p || "N/A"}</Pill>;
  }

  const criticalOpen = vulns.filter(
    (v) => v.priority === "Critical" && v.status === "Open",
  ).length;

  const inp = {
    background: C.surface,
    border: `1px solid ${C.border}`,
    borderRadius: 8,
    padding: "10px 14px",
    color: C.text,
    fontFamily: "monospace",
    fontSize: 12,
    outline: "none",
  };

  // ── Sidebar Nav ──
  const NAV = [
    { id: "dashboard", icon: "⬡", label: "Dashboard" },
    { id: "analytics", icon: "◈", label: "Analytics" },
    { id: "alerts", icon: "⚡", label: "Alert Center" },
    { id: "assets", icon: "◎", label: "Assets" },
    { id: "threats", icon: "◆", label: "Threats" },
    { id: "webscan", icon: "◉", label: "Web Scanner" },
    { id: "netscan", icon: "◑", label: "Net Scanner" },
    { id: "threatintel", icon: "◀", label: "Threat Intel" },
    { id: "tickets", icon: "▣", label: "Tickets" },
    { id: "cases", icon: "📁", label: "Case Board" },
    { id: "history", icon: "↺", label: "History" },
    { id: "compliance", icon: "✦", label: "Compliance" },
    { id: "logs", icon: "≡", label: "Log Explorer" },
    { id: "terminal", icon: "$", label: "Terminal" },
  ];

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        background: C.bg,
        fontFamily: "'Segoe UI',sans-serif",
        color: C.text,
        overflow: "hidden",
      }}
    >
      <style>{`
        ::-webkit-scrollbar{width:6px;height:6px}
        ::-webkit-scrollbar-track{background:${C.surface}}
        ::-webkit-scrollbar-thumb{background:${C.border};border-radius:3px}
        ::-webkit-scrollbar-thumb:hover{background:${C.accent}44}
        input::placeholder{color:${C.muted}}
        select option{background:${C.card}}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
      `}</style>

      {/* ── SIDEBAR ── */}
      <div
        style={{
          width: sidebarOpen ? 220 : 60,
          background: C.surface,
          borderRight: `1px solid ${C.border}`,
          display: "flex",
          flexDirection: "column",
          transition: "width 0.3s",
          overflow: "hidden",
          flexShrink: 0,
        }}
      >
        {/* Logo */}
        <div
          style={{
            padding: sidebarOpen ? "18px 16px" : "18px 10px",
            borderBottom: `1px solid ${C.border}`,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: C.accent + "20",
              border: `1px solid ${C.accent}44`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: C.accent,
              fontSize: 18,
              flexShrink: 0,
            }}
          >
            ◈
          </div>
          {sidebarOpen && (
            <div>
              <div
                style={{
                  fontFamily: "monospace",
                  fontWeight: 900,
                  fontSize: 13,
                  letterSpacing: 2,
                  color: C.text,
                }}
              >
                PURPLEOPS
              </div>
              <div
                style={{
                  fontSize: 9,
                  color: C.accent,
                  fontFamily: "monospace",
                  letterSpacing: 3,
                }}
              >
                AI v1.0
              </div>
            </div>
          )}
        </div>

        {/* Nav Items */}
        <nav style={{ flex: 1, padding: "10px 8px", overflowY: "auto" }}>
          {NAV.map((item) => (
            <div
              key={item.id}
              onClick={() => setPage(item.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: sidebarOpen ? "9px 12px" : "9px",
                borderRadius: 8,
                cursor: "pointer",
                marginBottom: 2,
                background: page === item.id ? C.accent + "15" : "transparent",
                border: `1px solid ${page === item.id ? C.accent + "44" : "transparent"}`,
                transition: "all 0.15s",
                color: page === item.id ? C.accent : C.muted,
                overflow: "hidden",
              }}
              onMouseEnter={(e) => {
                if (page !== item.id) e.currentTarget.style.background = C.dim;
              }}
              onMouseLeave={(e) => {
                if (page !== item.id)
                  e.currentTarget.style.background = "transparent";
              }}
            >
              <span style={{ fontSize: 14, flexShrink: 0 }}>{item.icon}</span>
              {sidebarOpen && (
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: page === item.id ? 700 : 400,
                    whiteSpace: "nowrap",
                    fontFamily: "monospace",
                  }}
                >
                  {item.label}
                </span>
              )}
            </div>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div
          style={{ padding: "10px 8px", borderTop: `1px solid ${C.border}` }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "6px 4px",
              marginBottom: 8,
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: C.accent + "30",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: C.accent,
                fontSize: 12,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              SOC
            </div>
            {sidebarOpen && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.text }}>
                  {currentUser}
                </div>
                <div
                  style={{
                    fontSize: 10,
                    color:
                      currentRole === "Admin"
                        ? C.red
                        : currentRole === "Analyst"
                          ? C.yellow
                          : C.cyan,
                    fontFamily: "monospace",
                  }}
                >
                  ● {currentRole.toUpperCase()}
                </div>
              </div>
            )}
          </div>
          <button
            onClick={downloadPDF}
            disabled={pdfLoading}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: sidebarOpen ? "7px 10px" : "7px",
              borderRadius: 6,
              background: C.indigo + "22",
              color: C.indigo,
              border: `1px solid ${C.indigo}44`,
              cursor: "pointer",
              fontSize: 11,
              fontFamily: "monospace",
              width: "100%",
              marginBottom: 6,
              opacity: pdfLoading ? 0.5 : 1,
              boxSizing: "border-box",
            }}
          >
            <Download size={12} />
            {sidebarOpen && (pdfLoading ? "Generating..." : "Download PDF")}
          </button>
          <button
            onClick={logout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: sidebarOpen ? "7px 10px" : "7px",
              borderRadius: 6,
              background: C.red + "15",
              color: C.red,
              border: `1px solid ${C.red}33`,
              cursor: "pointer",
              fontSize: 11,
              fontFamily: "monospace",
              width: "100%",
              boxSizing: "border-box",
            }}
          >
            <LogOut size={12} />
            {sidebarOpen && "Logout"}
          </button>
        </div>
      </div>

      {/* ── MAIN AREA ── */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* TOPBAR */}
        <div
          style={{
            height: 56,
            background: C.surface,
            borderBottom: `1px solid ${C.border}`,
            display: "flex",
            alignItems: "center",
            padding: "0 20px",
            gap: 14,
            flexShrink: 0,
          }}
        >
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              background: "none",
              border: "none",
              color: C.muted,
              cursor: "pointer",
              padding: 4,
              display: "flex",
              alignItems: "center",
            }}
          >
            {sidebarOpen ? <ChevronLeft size={18} /> : <Menu size={18} />}
          </button>
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              background: C.card,
              border: `1px solid ${C.border}`,
              borderRadius: 8,
              padding: "6px 14px",
              gap: 8,
              maxWidth: 320,
            }}
          >
            <Search size={13} style={{ color: C.muted }} />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search alerts, IPs, hosts..."
              style={{
                background: "none",
                border: "none",
                color: C.text,
                fontFamily: "monospace",
                fontSize: 12,
                outline: "none",
                flex: 1,
              }}
            />
          </div>
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: C.accent,
                fontFamily: "monospace",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: C.accent,
                  display: "inline-block",
                }}
              />
              LIVE
            </div>
            <div
              style={{ position: "relative", cursor: "pointer" }}
              onClick={() => setPage("alerts")}
            >
              <Bell size={18} style={{ color: C.muted }} />
              {criticalOpen > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: -4,
                    right: -4,
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: C.red,
                    fontSize: 9,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    color: "#fff",
                  }}
                >
                  {criticalOpen}
                </span>
              )}
            </div>
            <button
              onClick={async () => {
                setRefreshing(true);
                await fetchAll();
                setTimeout(() => setRefreshing(false), 800);
              }}
              style={{
                background: C.accent + "15",
                border: `1px solid ${C.accent}44`,
                color: C.accent,
                cursor: "pointer",
                padding: "5px 12px",
                borderRadius: 6,
                fontSize: 12,
                fontFamily: "monospace",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <RefreshCcw
                size={12}
                style={{
                  animation: refreshing ? "spin 0.8s linear infinite" : "none",
                }}
              />{" "}
              Refresh
            </button>
          </div>
        </div>

        {/* ── PAGE CONTENT ── */}
        <div style={{ flex: 1, overflow: "auto", padding: 24 }}>
          {/* ══ DASHBOARD ══ */}
          {page === "dashboard" && (
            <div>
              <SectionHeader
                title="SOC COMMAND CENTER"
                sub="Real-time security operations overview"
              />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(4,1fr)",
                  gap: 14,
                  marginBottom: 20,
                }}
              >
                <CyberStatCard
                  label="Total Assets"
                  value={summary?.assets ?? 0}
                  sub="monitored"
                  color={C.accent}
                  icon="🖥️"
                />
                <CyberStatCard
                  label="Vulnerabilities"
                  value={summary?.vulnerabilities ?? 0}
                  sub={`${priorityCounts.Critical} critical`}
                  color={C.red}
                  icon="🚨"
                />
                <CyberStatCard
                  label="Open Issues"
                  value={summary?.status_breakdown?.open ?? 0}
                  sub="need attention"
                  color={C.yellow}
                  icon="⚠️"
                />
                <CyberStatCard
                  label="Active Tickets"
                  value={tickets.filter((t) => t.status !== "Closed").length}
                  sub="SOC cases"
                  color={C.cyan}
                  icon="📁"
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 300px",
                  gap: 16,
                  marginBottom: 16,
                }}
              >
                {/* Live Alert Feed */}
                <CyberCard>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 14,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "monospace",
                        fontWeight: 700,
                        color: C.text,
                      }}
                    >
                      ⚡ LIVE ALERT FEED
                    </span>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        fontSize: 11,
                        color: C.accent,
                      }}
                    >
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: C.accent,
                          display: "inline-block",
                        }}
                      />{" "}
                      LIVE
                    </span>
                  </div>
                  {(vulns
                    .filter(
                      (v) => v.priority === "Critical" || v.priority === "High",
                    )
                    .slice(0, 4).length > 0
                    ? vulns
                        .filter(
                          (v) =>
                            v.priority === "Critical" || v.priority === "High",
                        )
                        .slice(0, 4)
                        .map((v) => ({
                          id: v.id,
                          severity: (v.priority || "").toLowerCase(),
                          type: v.service || "Unknown",
                          host:
                            assets.find((a) => a.id === v.asset_id)?.name ||
                            `Asset ${v.asset_id}`,
                          ip:
                            assets.find((a) => a.id === v.asset_id)?.target ||
                            "—",
                          time: "live",
                          real: true,
                        }))
                    : DEMO_ALERTS.slice(0, 4)
                  ).map((a) => (
                    <div
                      key={a.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "9px 10px",
                        background: C.surface,
                        borderRadius: 8,
                        marginBottom: 6,
                        borderLeft: `3px solid ${SEV_COLOR[a.severity] || C.muted}`,
                      }}
                    >
                      <Badge severity={a.severity} />
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontSize: 12,
                            color: C.text,
                            fontWeight: 600,
                          }}
                        >
                          {a.type}
                        </div>
                        <div
                          style={{
                            fontSize: 10,
                            color: C.muted,
                            fontFamily: "monospace",
                          }}
                        >
                          {a.host} • {a.ip}
                        </div>
                      </div>
                      {a.real && (
                        <span
                          style={{
                            fontSize: 9,
                            background: C.accent + "22",
                            color: C.accent,
                            padding: "1px 5px",
                            borderRadius: 3,
                            fontFamily: "monospace",
                          }}
                        >
                          LIVE
                        </span>
                      )}
                    </div>
                  ))}
                </CyberCard>

                {/* Threat Meter */}
                <CyberCard>
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontWeight: 700,
                      color: C.text,
                      marginBottom: 14,
                    }}
                  >
                    ⚠ THREAT LEVEL
                  </div>
                  {[
                    {
                      label: "Malware",
                      val: Math.min(100, priorityCounts.Critical * 20 + 10),
                      color: C.red,
                    },
                    {
                      label: "Intrusion",
                      val: Math.min(100, priorityCounts.High * 15 + 5),
                      color: C.yellow,
                    },
                    {
                      label: "Web Vulns",
                      val: Math.min(100, priorityCounts.Medium * 10 + 5),
                      color: "#ff6b35",
                    },
                    {
                      label: "Low Risk",
                      val: Math.min(100, priorityCounts.Low * 8 + 5),
                      color: C.cyan,
                    },
                  ].map(({ label, val, color }) => (
                    <div key={label} style={{ marginBottom: 12 }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 12,
                          marginBottom: 4,
                        }}
                      >
                        <span style={{ color: C.muted }}>{label}</span>
                        <span style={{ color, fontFamily: "monospace" }}>
                          {val}%
                        </span>
                      </div>
                      <div
                        style={{
                          height: 6,
                          background: C.dim,
                          borderRadius: 3,
                        }}
                      >
                        <div
                          style={{
                            width: `${val}%`,
                            height: "100%",
                            background: color,
                            borderRadius: 3,
                            transition: "width 1s",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </CyberCard>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                  marginBottom: 16,
                }}
              >
                <CyberCard>
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontWeight: 700,
                      color: C.text,
                      marginBottom: 14,
                    }}
                  >
                    ◆ PRIORITY BREAKDOWN
                  </div>
                  <PriorityDonut data={priorityCounts} />
                </CyberCard>
                <CyberCard>
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontWeight: 700,
                      color: C.text,
                      marginBottom: 14,
                    }}
                  >
                    ▣ STATUS OVERVIEW
                  </div>
                  <StatusBar data={statusCounts} />
                </CyberCard>
              </div>

              <CyberCard style={{ marginBottom: 16 }}>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontWeight: 700,
                    color: C.text,
                    marginBottom: 14,
                  }}
                >
                  ↺ VULNERABILITY TREND
                </div>
                <TrendLine history={history} />
              </CyberCard>

              {/* Scan Control */}
              <CyberCard>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 14,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "monospace",
                      fontWeight: 700,
                      color: C.text,
                    }}
                  >
                    ◉ SCAN CONTROL CENTER
                  </span>
                  <button
                    onClick={runParallelScans}
                    disabled={parallelLoading}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 14px",
                      borderRadius: 6,
                      background: C.yellow + "20",
                      color: C.yellow,
                      border: `1px solid ${C.yellow}44`,
                      cursor: "pointer",
                      fontSize: 11,
                      fontFamily: "monospace",
                      opacity: parallelLoading ? 0.5 : 1,
                    }}
                  >
                    {parallelLoading ? (
                      <Loader2
                        size={12}
                        style={{ animation: "spin 1s linear infinite" }}
                      />
                    ) : (
                      <Zap size={12} />
                    )}
                    {parallelLoading ? "Scanning..." : "⚡ Parallel Scan All"}
                  </button>
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: C.muted,
                    fontFamily: "monospace",
                    marginBottom: 12,
                  }}
                >
                  IP → Nmap | URL → OWASP ZAP | ⚡ Parallel scans all assets at
                  once
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr auto",
                    gap: 10,
                  }}
                >
                  <select
                    style={inp}
                    value={scanAssetId}
                    onChange={(e) => {
                      setScanAssetId(e.target.value);
                      const a = assets.find(
                        (a) => String(a.id) === e.target.value,
                      );
                      if (a) setScanTarget(a.target);
                    }}
                  >
                    <option value="">— Select Asset —</option>
                    {assets.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} (ID: {a.id})
                      </option>
                    ))}
                  </select>
                  <input
                    style={inp}
                    placeholder="Target (auto-filled or override)"
                    value={scanTarget}
                    onChange={(e) => setScanTarget(e.target.value)}
                  />
                  <button
                    onClick={triggerScan}
                    disabled={loading}
                    style={{
                      padding: "0 20px",
                      borderRadius: 8,
                      background: loading ? C.dim : C.accent,
                      color: loading ? C.muted : "#000",
                      border: "none",
                      cursor: loading ? "not-allowed" : "pointer",
                      fontWeight: 800,
                      fontFamily: "monospace",
                      fontSize: 13,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    {loading ? (
                      <>
                        <Loader2
                          size={14}
                          style={{ animation: "spin 1s linear infinite" }}
                        />{" "}
                        Scanning...
                      </>
                    ) : (
                      <>
                        <Radar size={14} /> Start Scan
                      </>
                    )}
                  </button>
                </div>
                {scanProgress > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <div
                      style={{ height: 4, background: C.dim, borderRadius: 2 }}
                    >
                      <div
                        style={{
                          width: `${scanProgress}%`,
                          height: "100%",
                          background: C.accent,
                          borderRadius: 2,
                          transition: "width 0.1s",
                          boxShadow: `0 0 8px ${C.accent}`,
                        }}
                      />
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: C.muted,
                        fontFamily: "monospace",
                        marginTop: 6,
                      }}
                    >
                      Progress: {scanProgress}%
                    </div>
                  </div>
                )}
                {msg && (
                  <div
                    style={{
                      marginTop: 10,
                      fontSize: 12,
                      color: C.muted,
                      fontFamily: "monospace",
                    }}
                  >
                    {msg}
                  </div>
                )}
              </CyberCard>
            </div>
          )}

          {/* ══ ANALYTICS ══ */}
          {page === "analytics" && (
            <div>
              <SectionHeader
                title="ANALYTICS"
                sub="Vulnerability trends and risk analysis"
              />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                  marginBottom: 16,
                }}
              >
                <CyberCard>
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontWeight: 700,
                      color: C.text,
                      marginBottom: 14,
                    }}
                  >
                    ◆ Priority Distribution
                  </div>
                  <PriorityDonut data={priorityCounts} />
                </CyberCard>
                <CyberCard>
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontWeight: 700,
                      color: C.text,
                      marginBottom: 14,
                    }}
                  >
                    ▣ Status Breakdown
                  </div>
                  <StatusBar data={statusCounts} />
                </CyberCard>
              </div>
              <CyberCard style={{ marginBottom: 16 }}>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontWeight: 700,
                    color: C.text,
                    marginBottom: 14,
                  }}
                >
                  ↺ Scan History Trend
                </div>
                <ScanAreaChart data={history} />
              </CyberCard>
              <CyberCard style={{ marginBottom: 16 }}>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontWeight: 700,
                    color: C.text,
                    marginBottom: 14,
                  }}
                >
                  ◎ Top Risky Assets
                </div>
                <TopRisksChart assets={assets} vulns={vulns} />
              </CyberCard>
              <CyberCard>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontWeight: 700,
                    color: C.text,
                    marginBottom: 14,
                  }}
                >
                  ⬡ Total Vulnerability Trend
                </div>
                <TrendLine history={history} />
              </CyberCard>
            </div>
          )}

          {/* ══ ALERT CENTER ══ */}
          {page === "alerts" && <AlertCenter vulns={vulns} assets={assets} />}

          {/* ══ ASSETS ══ */}
          {page === "assets" && (
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 20,
                }}
              >
                <SectionHeader
                  title="ASSET INVENTORY"
                  sub="Manage monitored assets and targets"
                />
                <button
                  onClick={() => {
                    setShowAddAsset(!showAddAsset);
                    setAssetMsg("");
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "8px 16px",
                    borderRadius: 8,
                    background: showAddAsset ? C.dim : C.accent + "20",
                    color: showAddAsset ? C.muted : C.accent,
                    border: `1px solid ${showAddAsset ? C.border : C.accent + "44"}`,
                    cursor: "pointer",
                    fontFamily: "monospace",
                    fontSize: 12,
                  }}
                >
                  {showAddAsset ? (
                    <>
                      <X size={13} /> Cancel
                    </>
                  ) : (
                    <>
                      <Plus size={13} /> Add Asset
                    </>
                  )}
                </button>
              </div>
              {showAddAsset && (
                <CyberCard style={{ marginBottom: 16 }}>
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontWeight: 700,
                      color: C.text,
                      marginBottom: 14,
                    }}
                  >
                    ◈ Add New Asset
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 12,
                      marginBottom: 12,
                    }}
                  >
                    <div>
                      <label
                        style={{
                          fontSize: 11,
                          color: C.muted,
                          fontFamily: "monospace",
                          display: "block",
                          marginBottom: 6,
                        }}
                      >
                        ASSET NAME *
                      </label>
                      <input
                        style={{
                          ...inp,
                          width: "100%",
                          boxSizing: "border-box",
                        }}
                        placeholder="e.g. Web Server"
                        value={newAsset.name}
                        onChange={(e) =>
                          setNewAsset({ ...newAsset, name: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label
                        style={{
                          fontSize: 11,
                          color: C.muted,
                          fontFamily: "monospace",
                          display: "block",
                          marginBottom: 6,
                        }}
                      >
                        TARGET *
                      </label>
                      <input
                        style={{
                          ...inp,
                          width: "100%",
                          boxSizing: "border-box",
                        }}
                        placeholder="192.168.1.1 or http://..."
                        value={newAsset.target}
                        onChange={(e) =>
                          setNewAsset({ ...newAsset, target: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label
                        style={{
                          fontSize: 11,
                          color: C.muted,
                          fontFamily: "monospace",
                          display: "block",
                          marginBottom: 6,
                        }}
                      >
                        TYPE
                      </label>
                      <select
                        style={{
                          ...inp,
                          width: "100%",
                          boxSizing: "border-box",
                        }}
                        value={newAsset.asset_type}
                        onChange={(e) =>
                          setNewAsset({
                            ...newAsset,
                            asset_type: e.target.value,
                          })
                        }
                      >
                        {[
                          "Server",
                          "Web",
                          "Database",
                          "Network",
                          "Workstation",
                        ].map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        style={{
                          fontSize: 11,
                          color: C.muted,
                          fontFamily: "monospace",
                          display: "block",
                          marginBottom: 6,
                        }}
                      >
                        CRITICALITY
                      </label>
                      <select
                        style={{
                          ...inp,
                          width: "100%",
                          boxSizing: "border-box",
                        }}
                        value={newAsset.criticality}
                        onChange={(e) =>
                          setNewAsset({
                            ...newAsset,
                            criticality: e.target.value,
                          })
                        }
                      >
                        {["Critical", "High", "Medium", "Low"].map((o) => (
                          <option key={o}>{o}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 12 }}
                  >
                    <button
                      onClick={addAsset}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "9px 18px",
                        borderRadius: 8,
                        background: C.accent,
                        color: "#000",
                        border: "none",
                        cursor: "pointer",
                        fontWeight: 700,
                        fontFamily: "monospace",
                        fontSize: 12,
                      }}
                    >
                      <Check size={13} /> Save Asset
                    </button>
                    {assetMsg && (
                      <span
                        style={{
                          fontSize: 12,
                          color: assetMsg.includes("added") ? C.accent : C.red,
                          fontFamily: "monospace",
                        }}
                      >
                        {assetMsg}
                      </span>
                    )}
                  </div>
                </CyberCard>
              )}
              <CyberCard style={{ padding: 0, overflow: "hidden" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "60px 1fr 1fr 100px 100px 80px",
                    padding: "10px 16px",
                    background: C.surface,
                    fontSize: 11,
                    color: C.muted,
                    fontFamily: "monospace",
                    textTransform: "uppercase",
                    letterSpacing: 1,
                  }}
                >
                  <span>ID</span>
                  <span>Name</span>
                  <span>Target</span>
                  <span>Type</span>
                  <span>Criticality</span>
                  <span>Action</span>
                </div>
                {assets.map((a) => (
                  <div
                    key={a.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "60px 1fr 1fr 100px 100px 80px",
                      padding: "13px 16px",
                      borderTop: `1px solid ${C.border}`,
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        color: C.muted,
                        fontFamily: "monospace",
                      }}
                    >
                      {a.id}
                    </span>
                    <span
                      style={{ fontSize: 13, color: C.text, fontWeight: 600 }}
                    >
                      {a.name}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        color: C.cyan,
                        fontFamily: "monospace",
                      }}
                    >
                      {a.target}
                    </span>
                    <span style={{ fontSize: 12, color: C.muted }}>
                      {a.asset_type}
                    </span>
                    <span>{priorityPill(a.criticality)}</span>
                    <button
                      onClick={() => {
                        setScanAssetId(String(a.id));
                        setScanTarget(a.target);
                        setPage("dashboard");
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        padding: "5px 10px",
                        borderRadius: 6,
                        background: C.accent + "20",
                        color: C.accent,
                        border: `1px solid ${C.accent}44`,
                        cursor: "pointer",
                        fontSize: 11,
                        fontFamily: "monospace",
                      }}
                    >
                      <Radar size={11} /> Scan
                    </button>
                  </div>
                ))}
                {!assets.length && (
                  <div
                    style={{
                      padding: "32px 0",
                      textAlign: "center",
                      fontSize: 13,
                      color: C.muted,
                      fontFamily: "monospace",
                    }}
                  >
                    No assets yet. Click "Add Asset" to get started.
                  </div>
                )}
              </CyberCard>
            </div>
          )}

          {/* ══ THREATS ══ */}
          {page === "threats" && (
            <div>
              <SectionHeader
                title="VULNERABILITY INTELLIGENCE"
                sub="All findings with real CVE data"
              />
              <CyberCard style={{ padding: 0, overflow: "hidden" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "50px 1fr 100px 100px 80px 80px 90px 70px",
                    padding: "10px 16px",
                    background: C.surface,
                    fontSize: 11,
                    color: C.muted,
                    fontFamily: "monospace",
                    textTransform: "uppercase",
                    letterSpacing: 1,
                  }}
                >
                  <span>ID</span>
                  <span>Asset / Service</span>
                  <span>CVE ID</span>
                  <span>CVSS</span>
                  <span>Priority</span>
                  <span>Status</span>
                  <span>Action</span>
                  <span></span>
                </div>
                {vulns.map((v) => (
                  <div
                    key={v.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "50px 1fr 100px 100px 80px 80px 90px 70px",
                      padding: "13px 16px",
                      borderTop: `1px solid ${C.border}`,
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        color: C.muted,
                        fontFamily: "monospace",
                      }}
                    >
                      {v.id}
                    </span>
                    <div>
                      <div
                        style={{ fontSize: 13, color: C.text, fontWeight: 600 }}
                      >
                        {v.service}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: C.muted,
                          fontFamily: "monospace",
                        }}
                      >
                        {assets.find((a) => a.id === v.asset_id)?.name ||
                          `Asset ${v.asset_id}`}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: 11,
                        color: v.cve_id ? C.cyan : C.muted,
                        fontFamily: "monospace",
                      }}
                    >
                      {v.cve_id || "—"}
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        color: C.text,
                        fontFamily: "monospace",
                      }}
                    >
                      {v.cvss_score || v.risk_score || "—"}
                    </span>
                    <span>{priorityPill(v.priority)}</span>
                    <span>
                      {editingVuln === v.id ? (
                        <select
                          style={{ ...inp, fontSize: 11, padding: "4px 6px" }}
                          defaultValue={v.status}
                          onChange={(e) =>
                            updateVulnStatus(v.id, e.target.value)
                          }
                        >
                          <option>Open</option>
                          <option>Fixed</option>
                          <option>Accepted</option>
                        </select>
                      ) : (
                        <span
                          style={{
                            fontSize: 11,
                            fontFamily: "monospace",
                            padding: "2px 8px",
                            borderRadius: 4,
                            background:
                              v.status === "Fixed"
                                ? C.accent + "22"
                                : v.status === "Accepted"
                                  ? C.blue + "22"
                                  : C.red + "22",
                            color:
                              v.status === "Fixed"
                                ? C.accent
                                : v.status === "Accepted"
                                  ? C.blue
                                  : C.red,
                          }}
                        >
                          {v.status}
                        </span>
                      )}
                    </span>
                    <button
                      onClick={() =>
                        setEditingVuln(editingVuln === v.id ? null : v.id)
                      }
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        padding: "5px 10px",
                        borderRadius: 6,
                        background: C.dim,
                        color: C.muted,
                        border: `1px solid ${C.border}`,
                        cursor: "pointer",
                        fontSize: 11,
                      }}
                    >
                      <Edit3 size={11} />{" "}
                      {editingVuln === v.id ? "Cancel" : "Edit"}
                    </button>
                  </div>
                ))}
                {!vulns.length && (
                  <div
                    style={{
                      padding: "32px 0",
                      textAlign: "center",
                      fontSize: 13,
                      color: C.muted,
                      fontFamily: "monospace",
                    }}
                  >
                    No vulnerabilities found. Run a scan first.
                  </div>
                )}
              </CyberCard>
            </div>
          )}

          {/* ══ WEB SCANNER ══ */}
          {page === "webscan" && (
            <WebScanner authFetch={authFetch} assets={assets} addLog={addLog} />
          )}

          {/* ══ NET SCANNER ══ */}
          {page === "netscan" && (
            <NetScanner authFetch={authFetch} assets={assets} addLog={addLog} />
          )}

          {/* ══ THREAT INTEL ══ */}
          {page === "threatintel" && <ThreatIntel />}

          {/* ══ TICKETS ══ */}
          {page === "tickets" && (
            <div>
              <SectionHeader
                title="SOC TICKET MANAGEMENT"
                sub="Track remediation workflow"
              />
              <CyberCard style={{ padding: 0, overflow: "hidden" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "60px 1fr 100px 1fr 100px 80px",
                    padding: "10px 16px",
                    background: C.surface,
                    fontSize: 11,
                    color: C.muted,
                    fontFamily: "monospace",
                    textTransform: "uppercase",
                    letterSpacing: 1,
                  }}
                >
                  <span>ID</span>
                  <span>Asset</span>
                  <span>Severity</span>
                  <span>Title</span>
                  <span>Status</span>
                  <span>Action</span>
                </div>
                {tickets.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "60px 1fr 100px 1fr 100px 80px",
                      padding: "13px 16px",
                      borderTop: `1px solid ${C.border}`,
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        color: C.muted,
                        fontFamily: "monospace",
                      }}
                    >
                      {t.id}
                    </span>
                    <span style={{ fontSize: 13, color: C.text }}>
                      {assets.find((a) => a.id === t.asset_id)?.name ||
                        `Asset ${t.asset_id}`}
                    </span>
                    <span>{priorityPill(t.severity)}</span>
                    <span
                      style={{ fontSize: 13, color: C.text, fontWeight: 600 }}
                    >
                      {t.title}
                    </span>
                    <span>
                      {editingTicket === t.id ? (
                        <select
                          style={{ ...inp, fontSize: 11, padding: "4px 6px" }}
                          defaultValue={t.status}
                          onChange={(e) =>
                            updateTicketStatus(t.id, e.target.value)
                          }
                        >
                          <option>Open</option>
                          <option>In-Progress</option>
                          <option>Closed</option>
                        </select>
                      ) : (
                        <span
                          style={{
                            fontSize: 11,
                            fontFamily: "monospace",
                            padding: "2px 8px",
                            borderRadius: 4,
                            background:
                              t.status === "Closed"
                                ? C.accent + "22"
                                : t.status === "In-Progress"
                                  ? C.yellow + "22"
                                  : C.red + "22",
                            color:
                              t.status === "Closed"
                                ? C.accent
                                : t.status === "In-Progress"
                                  ? C.yellow
                                  : C.red,
                          }}
                        >
                          {t.status}
                        </span>
                      )}
                    </span>
                    <button
                      onClick={() =>
                        setEditingTicket(editingTicket === t.id ? null : t.id)
                      }
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        padding: "5px 10px",
                        borderRadius: 6,
                        background: C.dim,
                        color: C.muted,
                        border: `1px solid ${C.border}`,
                        cursor: "pointer",
                        fontSize: 11,
                      }}
                    >
                      <Edit3 size={11} />{" "}
                      {editingTicket === t.id ? "Cancel" : "Edit"}
                    </button>
                  </div>
                ))}
                {!tickets.length && (
                  <div
                    style={{
                      padding: "32px 0",
                      textAlign: "center",
                      fontSize: 13,
                      color: C.muted,
                      fontFamily: "monospace",
                    }}
                  >
                    No tickets yet. Auto-created on Critical/High findings.
                  </div>
                )}
              </CyberCard>
            </div>
          )}

          {/* ══ CASE BOARD ══ */}
          {page === "cases" && (
            <div>
              <SectionHeader
                title="CASE MANAGEMENT"
                sub={`${tickets.length} live tickets from backend`}
              />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2,1fr)",
                  gap: 16,
                }}
              >
                {tickets.length === 0 && (
                  <div
                    style={{
                      gridColumn: "span 2",
                      textAlign: "center",
                      padding: "48px 0",
                      color: C.muted,
                      fontFamily: "monospace",
                      fontSize: 13,
                    }}
                  >
                    No tickets yet. Tickets are auto-created when Critical/High
                    vulnerabilities are found.
                  </div>
                )}
                {tickets.map((t) => {
                  const PC = {
                    critical: C.red,
                    high: "#ff6b35",
                    medium: C.yellow,
                    low: C.cyan,
                  };
                  const sev = (t.severity || "medium").toLowerCase();
                  const statusColor =
                    t.status === "Closed"
                      ? C.accent
                      : t.status === "In-Progress"
                        ? C.yellow
                        : C.red;
                  const statusLabel =
                    t.status === "Closed"
                      ? "resolved"
                      : t.status === "In-Progress"
                        ? "investigating"
                        : "active";
                  return (
                    <div
                      key={t.id}
                      style={{
                        background: C.card,
                        border: `1px solid ${C.border}`,
                        borderRadius: 12,
                        padding: 20,
                        borderTop: `3px solid ${PC[sev] || C.muted}`,
                        transition: "transform 0.15s, box-shadow 0.15s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow = `0 8px 24px ${C.bg}`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    >
                      {/* Header */}
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          marginBottom: 10,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 11,
                            color: C.muted,
                            fontFamily: "monospace",
                          }}
                        >
                          CS-{String(t.id).padStart(3, "0")}
                          <span
                            style={{
                              background: C.accent + "22",
                              color: C.accent,
                              padding: "1px 5px",
                              borderRadius: 3,
                              marginLeft: 6,
                              fontSize: 9,
                            }}
                          >
                            LIVE
                          </span>
                        </span>
                        <span
                          style={{
                            fontSize: 11,
                            padding: "2px 10px",
                            borderRadius: 4,
                            fontFamily: "monospace",
                            fontWeight: 700,
                            background: statusColor + "22",
                            color: statusColor,
                          }}
                        >
                          {statusLabel}
                        </span>
                      </div>

                      {/* Title */}
                      <h3
                        style={{
                          margin: "0 0 8px",
                          fontSize: 15,
                          color: C.text,
                          fontWeight: 700,
                        }}
                      >
                        {t.title}
                      </h3>

                      {/* Asset */}
                      <div
                        style={{
                          fontSize: 11,
                          color: C.cyan,
                          fontFamily: "monospace",
                          marginBottom: 10,
                        }}
                      >
                        🖥{" "}
                        {assets.find((a) => a.id === t.asset_id)?.name ||
                          `Asset ${t.asset_id}`}{" "}
                        •{" "}
                        {assets.find((a) => a.id === t.asset_id)?.target || ""}
                      </div>

                      {/* Meta */}
                      <div
                        style={{
                          display: "flex",
                          gap: 14,
                          fontSize: 12,
                          color: C.muted,
                          marginBottom: 14,
                        }}
                      >
                        <span>🎯 {t.severity || "Medium"} severity</span>
                        <span>
                          🕐{" "}
                          {t.created_at
                            ? new Date(t.created_at).toLocaleDateString()
                            : "Recent"}
                        </span>
                      </div>

                      {/* Severity bar */}
                      <div style={{ marginBottom: 14 }}>
                        <div
                          style={{
                            height: 4,
                            background: C.dim,
                            borderRadius: 2,
                          }}
                        >
                          <div
                            style={{
                              width:
                                sev === "critical"
                                  ? "100%"
                                  : sev === "high"
                                    ? "75%"
                                    : sev === "medium"
                                      ? "50%"
                                      : "25%",
                              height: "100%",
                              background: PC[sev] || C.muted,
                              borderRadius: 2,
                              transition: "width 1s",
                            }}
                          />
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr 1fr",
                          gap: 8,
                        }}
                      >
                        <button
                          onClick={() =>
                            updateTicketStatus(t.id, "In-Progress")
                          }
                          disabled={t.status === "In-Progress"}
                          style={{
                            padding: "8px",
                            borderRadius: 6,
                            background:
                              t.status === "In-Progress"
                                ? C.yellow + "30"
                                : C.yellow + "15",
                            color:
                              t.status === "In-Progress"
                                ? C.yellow + "88"
                                : C.yellow,
                            border: `1px solid ${C.yellow}44`,
                            cursor:
                              t.status === "In-Progress"
                                ? "not-allowed"
                                : "pointer",
                            fontSize: 11,
                            fontFamily: "monospace",
                            fontWeight: 700,
                            transition: "all 0.2s",
                          }}
                          onMouseEnter={(e) => {
                            if (t.status !== "In-Progress")
                              e.currentTarget.style.background =
                                C.yellow + "30";
                          }}
                          onMouseLeave={(e) => {
                            if (t.status !== "In-Progress")
                              e.currentTarget.style.background =
                                C.yellow + "15";
                          }}
                        >
                          🔍 Investigate
                        </button>
                        <button
                          onClick={() => updateTicketStatus(t.id, "Closed")}
                          disabled={t.status === "Closed"}
                          style={{
                            padding: "8px",
                            borderRadius: 6,
                            background:
                              t.status === "Closed"
                                ? C.accent + "30"
                                : C.accent + "15",
                            color:
                              t.status === "Closed"
                                ? C.accent + "88"
                                : C.accent,
                            border: `1px solid ${C.accent}44`,
                            cursor:
                              t.status === "Closed" ? "not-allowed" : "pointer",
                            fontSize: 11,
                            fontFamily: "monospace",
                            fontWeight: 700,
                            transition: "all 0.2s",
                          }}
                          onMouseEnter={(e) => {
                            if (t.status !== "Closed")
                              e.currentTarget.style.background =
                                C.accent + "30";
                          }}
                          onMouseLeave={(e) => {
                            if (t.status !== "Closed")
                              e.currentTarget.style.background =
                                C.accent + "15";
                          }}
                        >
                          ✓ Close
                        </button>
                        <button
                          onClick={() => updateTicketStatus(t.id, "Open")}
                          disabled={t.status === "Open"}
                          style={{
                            padding: "8px",
                            borderRadius: 6,
                            background:
                              t.status === "Open" ? C.red + "30" : C.dim,
                            color: t.status === "Open" ? C.red + "88" : C.muted,
                            border: `1px solid ${C.border}`,
                            cursor:
                              t.status === "Open" ? "not-allowed" : "pointer",
                            fontSize: 11,
                            fontFamily: "monospace",
                            fontWeight: 700,
                            transition: "all 0.2s",
                          }}
                          onMouseEnter={(e) => {
                            if (t.status !== "Open")
                              e.currentTarget.style.background = C.red + "15";
                            e.currentTarget.style.color = C.red;
                          }}
                          onMouseLeave={(e) => {
                            if (t.status !== "Open")
                              e.currentTarget.style.background = C.dim;
                            e.currentTarget.style.color = C.muted;
                          }}
                        >
                          ↺ Reopen
                        </button>
                      </div>

                      {/* Status indicator bottom */}
                      <div
                        style={{
                          marginTop: 12,
                          padding: "8px 12px",
                          background: C.surface,
                          borderRadius: 6,
                          fontFamily: "monospace",
                          fontSize: 11,
                          color: statusColor,
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            background: statusColor,
                            display: "inline-block",
                          }}
                        />
                        {t.status === "Open"
                          ? "Awaiting investigation"
                          : t.status === "In-Progress"
                            ? "Under active investigation"
                            : "Case resolved and closed"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ══ HISTORY ══ */}
          {page === "history" && (
            <div>
              <SectionHeader
                title="SCAN HISTORY"
                sub="Historical scan data and trends"
              />
              <CyberCard style={{ marginBottom: 16 }}>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontWeight: 700,
                    color: C.text,
                    marginBottom: 14,
                  }}
                >
                  ↺ Scan Trend
                </div>
                <ScanAreaChart data={history} />
              </CyberCard>
              <CyberCard style={{ padding: 0, overflow: "hidden" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "80px 1fr 80px 80px 80px 80px 80px",
                    padding: "10px 16px",
                    background: C.surface,
                    fontSize: 11,
                    color: C.muted,
                    fontFamily: "monospace",
                    textTransform: "uppercase",
                    letterSpacing: 1,
                  }}
                >
                  <span>Scan #</span>
                  <span>Asset</span>
                  <span>Total</span>
                  <span>Critical</span>
                  <span>High</span>
                  <span>Medium</span>
                  <span>Low</span>
                </div>
                {history.map((h, i) => (
                  <div
                    key={h.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "80px 1fr 80px 80px 80px 80px 80px",
                      padding: "12px 16px",
                      borderTop: `1px solid ${C.border}`,
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        color: C.muted,
                        fontFamily: "monospace",
                      }}
                    >
                      #{i + 1}
                    </span>
                    <span style={{ fontSize: 13, color: C.text }}>
                      {assets.find((a) => a.id === h.asset_id)?.name ||
                        `Asset ${h.asset_id}`}
                    </span>
                    <span style={{ fontWeight: 700, color: C.text }}>
                      {h.total_vulns}
                    </span>
                    <span>
                      <Pill tone="critical">{h.critical}</Pill>
                    </span>
                    <span>
                      <Pill tone="high">{h.high}</Pill>
                    </span>
                    <span>
                      <Pill tone="medium">{h.medium}</Pill>
                    </span>
                    <span>
                      <Pill tone="low">{h.low}</Pill>
                    </span>
                  </div>
                ))}
                {!history.length && (
                  <div
                    style={{
                      padding: "32px 0",
                      textAlign: "center",
                      fontSize: 13,
                      color: C.muted,
                      fontFamily: "monospace",
                    }}
                  >
                    No scan history yet.
                  </div>
                )}
              </CyberCard>
            </div>
          )}

          {/* ══ COMPLIANCE ══ */}
          {page === "compliance" && (
            <div>
              <SectionHeader
                title="COMPLIANCE MAPPING"
                sub="NIST SP 800-53 + ISO 27001 Annex A"
              />
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3,1fr)",
                  gap: 14,
                  marginBottom: 16,
                }}
              >
                <CyberStatCard
                  label="Total Vulnerabilities"
                  value={compliance?.total_vulnerabilities ?? "—"}
                  color={C.red}
                  icon="🛡️"
                />
                <CyberStatCard
                  label="NIST Controls Triggered"
                  value={compliance?.summary?.nist_controls_triggered ?? "—"}
                  color={C.indigo}
                  icon="📋"
                />
                <CyberStatCard
                  label="ISO Controls Triggered"
                  value={compliance?.summary?.iso_controls_triggered ?? "—"}
                  color={C.cyan}
                  icon="✦"
                />
              </div>
              {compliance?.summary?.framework && (
                <div
                  style={{
                    background: C.card,
                    border: `1px solid ${C.indigo}44`,
                    borderRadius: 8,
                    padding: "10px 16px",
                    marginBottom: 16,
                    fontSize: 12,
                    color: C.indigo,
                    fontFamily: "monospace",
                  }}
                >
                  ▸ Framework: {compliance.summary.framework}
                </div>
              )}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 16,
                  marginBottom: 16,
                }}
              >
                <CyberCard>
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontWeight: 700,
                      color: C.text,
                      marginBottom: 14,
                    }}
                  >
                    ◈ NIST SP 800-53 — Top Controls
                  </div>
                  <NistChart data={compliance?.nist_control_frequency || {}} />
                </CyberCard>
                <CyberCard>
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontWeight: 700,
                      color: C.text,
                      marginBottom: 14,
                    }}
                  >
                    ✦ ISO 27001 — Top Controls
                  </div>
                  <NistChart data={compliance?.iso_control_frequency || {}} />
                </CyberCard>
              </div>
              <CyberCard style={{ padding: 0, overflow: "hidden" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "14px 16px",
                    background: C.surface,
                    borderBottom: `1px solid ${C.border}`,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "monospace",
                      fontWeight: 700,
                      color: C.text,
                    }}
                  >
                    ◆ VULNERABILITY → COMPLIANCE MAPPING
                  </span>
                  <button
                    onClick={downloadPDF}
                    disabled={pdfLoading}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 14px",
                      borderRadius: 6,
                      background: C.indigo + "20",
                      color: C.indigo,
                      border: `1px solid ${C.indigo}44`,
                      cursor: "pointer",
                      fontSize: 11,
                      fontFamily: "monospace",
                      opacity: pdfLoading ? 0.5 : 1,
                    }}
                  >
                    <Download size={12} />{" "}
                    {pdfLoading ? "Generating..." : "Download Full PDF Report"}
                  </button>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "60px 100px 80px 80px 1fr 1fr 80px",
                    padding: "10px 16px",
                    background: C.surface,
                    fontSize: 11,
                    color: C.muted,
                    fontFamily: "monospace",
                    textTransform: "uppercase",
                    letterSpacing: 1,
                    borderBottom: `1px solid ${C.border}`,
                  }}
                >
                  <span>ID</span>
                  <span>Service</span>
                  <span>Priority</span>
                  <span>CVE</span>
                  <span>NIST Controls</span>
                  <span>ISO Controls</span>
                  <span>Status</span>
                </div>
                {compliance?.compliance_mappings?.map((m, i) => (
                  <div
                    key={i}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "60px 100px 80px 80px 1fr 1fr 80px",
                      padding: "12px 16px",
                      borderTop: `1px solid ${C.border}`,
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11,
                        color: C.muted,
                        fontFamily: "monospace",
                      }}
                    >
                      {m.vuln_id}
                    </span>
                    <span
                      style={{ fontSize: 12, color: C.text, fontWeight: 600 }}
                    >
                      {m.service}
                    </span>
                    <span>{priorityPill(m.priority)}</span>
                    <span
                      style={{
                        fontSize: 11,
                        color: m.cve_id ? C.cyan : C.muted,
                        fontFamily: "monospace",
                      }}
                    >
                      {m.cve_id || "—"}
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                      {m.nist?.controls?.map((c) => (
                        <span
                          key={c}
                          style={{
                            fontSize: 10,
                            padding: "2px 6px",
                            borderRadius: 3,
                            background: C.indigo + "22",
                            color: C.indigo,
                            fontFamily: "monospace",
                          }}
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                      {m.iso?.controls?.map((c) => (
                        <span
                          key={c}
                          style={{
                            fontSize: 10,
                            padding: "2px 6px",
                            borderRadius: 3,
                            background: C.cyan + "22",
                            color: C.cyan,
                            fontFamily: "monospace",
                          }}
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                    <span
                      style={{
                        fontSize: 11,
                        fontFamily: "monospace",
                        padding: "2px 8px",
                        borderRadius: 4,
                        background:
                          m.status === "Fixed"
                            ? C.accent + "22"
                            : m.status === "Accepted"
                              ? C.blue + "22"
                              : C.red + "22",
                        color:
                          m.status === "Fixed"
                            ? C.accent
                            : m.status === "Accepted"
                              ? C.blue
                              : C.red,
                      }}
                    >
                      {m.status}
                    </span>
                  </div>
                ))}
                {!compliance?.compliance_mappings?.length && (
                  <div
                    style={{
                      padding: "32px 0",
                      textAlign: "center",
                      fontSize: 13,
                      color: C.muted,
                      fontFamily: "monospace",
                    }}
                  >
                    No compliance data. Run a scan first.
                  </div>
                )}
              </CyberCard>
            </div>
          )}

          {/* ══ LOG EXPLORER ══ */}
          {page === "logs" && <LogExplorer terminalLogs={terminalLogs} />}

          {/* ══ TERMINAL ══ */}
          {page === "terminal" && (
            <div>
              <SectionHeader
                title="SOC TERMINAL"
                sub="Live PurpleOps activity log"
              />
              <CyberCard style={{ padding: 16 }}>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: 11,
                    color: C.accent,
                    marginBottom: 10,
                  }}
                >
                  ● PurpleOps-soc terminal — {new Date().toLocaleDateString()}
                </div>
                <div
                  style={{
                    background: "#000",
                    borderRadius: 8,
                    padding: 16,
                    height: 400,
                    overflow: "auto",
                    fontFamily: "monospace",
                    fontSize: 12,
                    lineHeight: 2,
                  }}
                >
                  {terminalLogs.map((l, i) => (
                    <div
                      key={i}
                      style={{
                        color: l.includes("ERROR")
                          ? C.red
                          : l.includes("✓") || l.includes("complete")
                            ? C.accent
                            : l.includes("⚡")
                              ? C.yellow
                              : C.muted,
                      }}
                    >
                      <span style={{ color: C.muted, marginRight: 12 }}>
                        {new Date().toLocaleTimeString()}
                      </span>
                      &gt; {l}
                    </div>
                  ))}
                </div>
              </CyberCard>
            </div>
          )}

          <div
            style={{
              textAlign: "center",
              marginTop: 32,
              fontSize: 11,
              color: C.muted,
              fontFamily: "monospace",
              letterSpacing: 1,
            }}
          >
            PurpleOps • SOC & Vulnerability Intelligence Platform • FastAPI +
            Nmap + OWASP ZAP + NVD
          </div>
        </div>
      </div>
    </div>
  );
}

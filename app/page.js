"use client";
import { useState } from "react";
import { useStore } from "../lib/store";
import { UNIVERSITIES } from "../lib/data";
import { Feed, Arena, Battles, Connect, Profile } from "../components/screens";

const NAV = [
  ["Home", "🏠"],
  ["Arena", "🏆"],
  ["Battles", "⚔️"],
  ["Connect", "💬"],
  ["Me", "👤"],
];

export default function Page() {
  const { state, dispatch, ready, me, myUni } = useStore();
  const [tab, setTab] = useState("Home");
  const [viewUser, setViewUser] = useState(null);

  if (!ready) return null;
  if (!me) return <Onboarding dispatch={dispatch} />;

  const openUser = (id) => { if (id === "me") { setTab("Me"); setViewUser(null); } else setViewUser(id); };
  const shown = viewUser ? state.users.find((u) => u.id === viewUser) : null;

  return (
    <div className="app">
      <header className="top">
        <div className="logo"><div className="mark">CL</div>Campus Life</div>
        <div className="aura-chip">∞ {me.aura}</div>
      </header>

      {shown ? (
        <Profile state={state} dispatch={dispatch} user={shown} isMe={false} onBack={() => setViewUser(null)} />
      ) : (
        <>
          {tab === "Home" && <Feed state={state} dispatch={dispatch} me={me} myUni={myUni} openUser={openUser} />}
          {tab === "Arena" && <Arena state={state} me={me} myUni={myUni} openUser={openUser} />}
          {tab === "Battles" && <Battles state={state} dispatch={dispatch} myUni={myUni} />}
          {tab === "Connect" && <Connect state={state} dispatch={dispatch} myUni={myUni} openUser={openUser} />}
          {tab === "Me" && <Profile state={state} dispatch={dispatch} user={me} isMe />}
        </>
      )}

      <nav className="nav">
        <div className="nav-inner">
          {NAV.map(([n, ic]) => (
            <button key={n} className={tab === n && !shown ? "on" : ""} onClick={() => { setTab(n); setViewUser(null); window.scrollTo(0, 0); }}>
              <span className="ic">{ic}</span>{n}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

function Onboarding({ dispatch }) {
  const [f, setF] = useState({ name: "", username: "", uni: "gu", course: "B.Tech", year: "1st" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const ok = f.name.trim() && /^[a-z0-9._]{3,20}$/.test(f.username);
  return (
    <div className="app" style={{ paddingTop: 40 }}>
      <div className="logo" style={{ fontSize: 28 }}><div className="mark" style={{ width: 44, height: 44, fontSize: 18 }}>CL</div>Campus Life</div>
      <div className="h1" style={{ fontSize: 32, marginTop: 28, lineHeight: 1.1 }}>Your campus vs<br /><span style={{ color: "var(--accent)" }}>every campus.</span></div>
      <p className="muted" style={{ fontSize: 15, margin: "10px 0 24px", lineHeight: 1.5 }}>
        Earn Aura for your university. Climb from campus to district, state and national leaderboards.
      </p>
      <div className="stack">
        <input placeholder="Full name" value={f.name} onChange={set("name")} />
        <input placeholder="username (a-z, 0-9, . _)" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value.toLowerCase() })} />
        <select value={f.uni} onChange={set("uni")}>
          {UNIVERSITIES.map((u) => <option key={u.id} value={u.id}>{u.name}, {u.state}</option>)}
        </select>
        <div className="grid2">
          <select value={f.course} onChange={set("course")}>{["B.Tech", "BCA", "BBA", "B.Com", "B.Des", "BA", "B.Sc", "MBA", "M.Tech"].map((c) => <option key={c}>{c}</option>)}</select>
          <select value={f.year} onChange={set("year")}>{["1st", "2nd", "3rd", "4th", "5th"].map((y) => <option key={y}>{y}</option>)}</select>
        </div>
        <button className="btn" style={{ width: "100%", padding: 14 }} disabled={!ok} onClick={() => dispatch({ type: "signup", user: { ...f, name: f.name.trim() } })}>Join the arena →</button>
      </div>
    </div>
  );
}

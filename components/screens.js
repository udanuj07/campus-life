"use client";
import { useMemo, useState } from "react";
import { UNIVERSITIES, CHALLENGES, AURA_RULES, uniById, levelFromAura } from "../lib/data";
import { Avatar, UniBadge, Tabs, Modal, RichText, ago, left } from "./ui";

/* ---------- University scoring: aura per active student, so small colleges can win ---------- */
export function useUniScores(state) {
  return useMemo(() => {
    return UNIVERSITIES.map((u) => {
      const total = u.aura + (state.uniBonus[u.id] || 0);
      return { ...u, total, score: Math.round((total / u.students) * 10) / 10 };
    }).sort((a, b) => b.score - a.score);
  }, [state.uniBonus]);
}

/* ================= HOME FEED ================= */
export function Feed({ state, dispatch, me, myUni, openUser }) {
  const [scope, setScope] = useState("Campus");
  const [compose, setCompose] = useState(false);
  const [open, setOpen] = useState(null);
  const userOf = (id) => state.users.find((u) => u.id === id);

  const posts = state.posts.filter((p) => {
    const a = uniById(userOf(p.author)?.uni);
    if (scope === "Campus") return a?.id === myUni.id;
    if (scope === "Rivals") return a?.district === myUni.district && a?.id !== myUni.id;
    if (scope === "State") return a?.state === myUni.state;
    return true;
  });

  return (
    <>
      <Tabs items={["Campus", "Rivals", "State", "India"]} value={scope} onChange={setScope} />
      {posts.length === 0 && <div className="empty">Nothing here yet. Be the first to post for {scope === "Campus" ? myUni.short : scope}!</div>}
      {posts.map((p) => {
        const a = userOf(p.author);
        const au = uniById(a.uni);
        const liked = p.likes.includes("me");
        return (
          <div className="card" key={p.id}>
            <div className="row" onClick={() => openUser(a.id)} style={{ cursor: "pointer" }}>
              <Avatar user={a} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row" style={{ gap: 6 }}>
                  <b>{a.name}</b><span className="muted">@{a.username} · {ago(p.time)}</span>
                </div>
                <div className="muted">{au.name} {au.id !== myUni.id && <span className="pill pink" style={{ marginLeft: 4 }}>other campus</span>}</div>
              </div>
            </div>
            <RichText text={p.text} />
            {p.image && <img className="post-img" src={p.image} alt="" />}
            <div className="actions">
              <button className={"act" + (liked ? " on" : "")} onClick={() => dispatch({ type: "like", id: p.id })}>{liked ? "❤️" : "🤍"} {p.likes.length}</button>
              <button className="act" onClick={() => setOpen(p.id)}>💬 {p.comments.length}</button>
              <button className="act" onClick={() => navigator.share?.({ text: p.text, url: location.href }).catch(() => {})}>↗</button>
            </div>
          </div>
        );
      })}
      <button className="fab" onClick={() => setCompose(true)} aria-label="New post">+</button>
      {compose && <Composer onClose={() => setCompose(false)} dispatch={dispatch} />}
      {open && <Comments post={state.posts.find((p) => p.id === open)} userOf={userOf} dispatch={dispatch} onClose={() => setOpen(null)} />}
    </>
  );
}

function Composer({ onClose, dispatch }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const pick = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const img = new Image();
    const r = new FileReader();
    r.onload = () => {
      img.onload = () => {
        const c = document.createElement("canvas");
        const s = Math.min(1, 900 / img.width);
        c.width = img.width * s; c.height = img.height * s;
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        setImage(c.toDataURL("image/jpeg", 0.75));
      };
      img.src = r.result;
    };
    r.readAsDataURL(f);
  };
  return (
    <Modal onClose={onClose}>
      <div className="stack">
        <div className="h2">New post <span className="pill lime">+2 Aura</span></div>
        <textarea rows={4} autoFocus placeholder="What's happening on campus? Use #hashtags" value={text} onChange={(e) => setText(e.target.value)} />
        {image && <img className="post-img" src={image} alt="" />}
        <div className="row between">
          <label className="btn ghost small" style={{ cursor: "pointer" }}>📷 Photo<input type="file" accept="image/*" hidden onChange={pick} /></label>
          <button className="btn" disabled={!text.trim()} onClick={() => { dispatch({ type: "post", text: text.trim(), image }); onClose(); }}>Post</button>
        </div>
      </div>
    </Modal>
  );
}

function Comments({ post, userOf, dispatch, onClose }) {
  const [t, setT] = useState("");
  return (
    <Modal onClose={onClose}>
      <div className="h2" style={{ marginBottom: 12 }}>Comments</div>
      {post.comments.length === 0 && <div className="muted">No comments yet.</div>}
      {post.comments.map((c, i) => (
        <div key={i} className="row" style={{ marginBottom: 10, alignItems: "flex-start" }}>
          <Avatar user={userOf(c.by)} size={32} />
          <div><b style={{ fontSize: 14 }}>@{userOf(c.by)?.username}</b><div>{c.text}</div></div>
        </div>
      ))}
      <div className="row" style={{ marginTop: 12 }}>
        <input placeholder="Add a comment" value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => e.key === "Enter" && t.trim() && (dispatch({ type: "comment", id: post.id, text: t.trim() }), setT(""))} />
        <button className="btn small" onClick={() => t.trim() && (dispatch({ type: "comment", id: post.id, text: t.trim() }), setT(""))}>Send</button>
      </div>
    </Modal>
  );
}

/* ================= ARENA (multi-level leaderboards) ================= */
const LEVELS = ["Campus", "District", "State", "India"];

export function Arena({ state, me, myUni, openUser }) {
  const [level, setLevel] = useState("District");
  const [info, setInfo] = useState(false);
  const unis = useUniScores(state);
  const myLvl = levelFromAura(me.aura);
  const pct = me.aura % 100;

  const rank = (list) => list.findIndex((u) => u.id === myUni.id) + 1;
  const dist = unis.filter((u) => u.district === myUni.district);
  const st = unis.filter((u) => u.state === myUni.state);

  let rows;
  if (level === "Campus") {
    rows = state.users.filter((u) => u.uni === myUni.id).sort((a, b) => b.aura - a.aura).map((u) => ({ id: u.id, label: u.name, sub: "@" + u.username, value: u.aura, user: u, me: u.id === "me" }));
  } else {
    const list = level === "District" ? dist : level === "State" ? st : unis;
    rows = list.map((u) => ({ id: u.id, label: u.name, sub: `${u.district}, ${u.state}`, value: u.score, uni: u, me: u.id === myUni.id }));
  }

  // Season countdown: seasons reset on the 1st of each month
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  return (
    <>
      <div className="hero">
        <div className="row between">
          <span className="muted" style={{ color: "#d7d0ff", fontWeight: 700, letterSpacing: 1.5, fontSize: 12 }}>YOUR AURA</span>
          <span className="pill lime">Level {myLvl}</span>
        </div>
        <div className="big" style={{ margin: "10px 0 14px" }}>{me.aura}</div>
        <div className="bar"><div style={{ width: pct + "%" }} /></div>
        <div className="row between" style={{ marginTop: 8, fontSize: 13, color: "#d7d0ff" }}>
          <span>{100 - pct} to Level {myLvl + 1}</span>
          <button onClick={() => setInfo(true)} style={{ textDecoration: "underline" }}>How to earn</button>
        </div>
      </div>

      <div className="grid2" style={{ marginBottom: 14 }}>
        <div className="stat"><b>#{rank(dist)}</b><span className="muted">in {myUni.district.split(" ")[0]}</span></div>
        <div className="stat"><b>#{rank(st)}</b><span className="muted">in {myUni.state}</span></div>
        <div className="stat"><b>#{rank(unis)}</b><span className="muted">in India</span></div>
        <div className="stat"><b>{left(end.getTime())}</b><span className="muted">this season</span></div>
      </div>

      <Tabs items={LEVELS} value={level} onChange={setLevel} />

      <div className="card">
        <div className="row between" style={{ marginBottom: 6 }}>
          <div className="h2">{level === "Campus" ? `${myUni.short} top students` : `${level} university ranking`}</div>
          <span className="muted">{level === "Campus" ? "Aura" : "Aura / student"}</span>
        </div>
        {rows.length >= 3 && (
          <div className="podium">
            {[1, 0, 2].map((i) => (
              <div key={i}>
                <div style={{ display: "grid", placeItems: "center", marginBottom: 6 }}>
                  {i === 0 && <div style={{ fontSize: 22 }}>👑</div>}
                  {rows[i].user ? <Avatar user={rows[i].user} size={i === 0 ? 56 : 46} /> : <UniBadge uni={rows[i].uni} size={i === 0 ? 56 : 46} />}
                  <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>{rows[i].user ? rows[i].label.split(" ")[0] : rows[i].uni.short}</div>
                  <div className="muted">{rows[i].value}</div>
                </div>
                <div className={"step" + (i === 0 ? " first" : "")} style={{ height: i === 0 ? 70 : i === 1 ? 50 : 40 }}>{i + 1}</div>
              </div>
            ))}
          </div>
        )}
        {rows.map((r, i) => (
          <div key={r.id} className={"rank-row" + (r.me ? " me" : "")} onClick={() => r.user && openUser(r.user.id)} style={{ cursor: r.user ? "pointer" : "default" }}>
            <div className="rank-n">{i + 1}</div>
            {r.user ? <Avatar user={r.user} size={36} /> : <UniBadge uni={r.uni} size={36} />}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 600, fontSize: 15 }}>{r.label}{r.me && <span className="pill lime" style={{ marginLeft: 6 }}>{r.user ? "You" : "Your uni"}</span>}</div>
              <div className="muted">{r.sub}</div>
            </div>
            <b style={{ color: "var(--accent)" }}>{r.value}</b>
          </div>
        ))}
      </div>

      {level === "India" && <StateMap unis={unis} />}

      {info && (
        <Modal onClose={() => setInfo(false)}>
          <div className="h2" style={{ marginBottom: 10 }}>How Aura works</div>
          {AURA_RULES.map(([k, v]) => (
            <div key={k} className="rank-row"><div style={{ flex: 1 }}>{k}</div><b style={{ color: "var(--accent)" }}>{typeof v === "number" ? "+" + v : v}</b></div>
          ))}
          <p className="muted" style={{ marginTop: 12, lineHeight: 1.5 }}>
            Your Aura also counts for your university. Universities are ranked by <b>Aura per student</b>, so a small college can beat a big one. Seasons reset monthly, and the top universities keep a permanent season badge.
          </p>
        </Modal>
      )}
    </>
  );
}

function StateMap({ unis }) {
  const states = {};
  unis.forEach((u) => {
    states[u.state] = states[u.state] || { total: 0, students: 0, top: u };
    states[u.state].total += u.total; states[u.state].students += u.students;
  });
  const list = Object.entries(states).map(([s, v]) => ({ s, score: v.total / v.students, top: v.top })).sort((a, b) => b.score - a.score);
  const max = list[0].score;
  return (
    <div className="card">
      <div className="h2" style={{ marginBottom: 10 }}>State heatmap</div>
      <div className="map">
        {list.map((x, i) => (
          <div key={x.s} className="cell" style={{ background: `rgba(198,255,61,${0.12 + 0.55 * (x.score / max)})`, color: x.score / max > 0.75 ? "#0B0B1A" : "var(--text)" }}>
            #{i + 1} {x.s}<div style={{ fontWeight: 400, fontSize: 12, opacity: .8 }}>Top: {x.top.short} · {x.score.toFixed(1)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ================= BATTLES (rivalries + challenges) ================= */
export function Battles({ state, dispatch, myUni }) {
  const [tab, setTab] = useState("Rivalry");
  const unis = useUniScores(state);
  const rivals = unis.filter((u) => u.district === myUni.district && u.id !== myUni.id);
  const [rivalId, setRivalId] = useState(rivals[0]?.id || unis.find((u) => u.id !== myUni.id).id);
  const mine = unis.find((u) => u.id === myUni.id);
  const rival = unis.find((u) => u.id === rivalId);
  const share = (mine.score / (mine.score + rival.score)) * 100;
  const [submit, setSubmit] = useState(null);

  return (
    <>
      <Tabs items={["Rivalry", "Challenges", "Wins"]} value={tab} onChange={setTab} />

      {tab === "Rivalry" && (
        <>
          <div className="card">
            <div className="row between" style={{ marginBottom: 14 }}>
              <span className="pill pink">● LIVE · Campus War of the week</span>
              <span className="muted">ends Sunday</span>
            </div>
            <div className="vs">
              <div><div className="badge" style={{ background: mine.color }}>{mine.short}</div><b style={{ fontSize: 14 }}>{mine.name}</b><div className="muted">{mine.score} / student</div></div>
              <div style={{ fontWeight: 900, fontSize: 22, color: "var(--accent)" }}>VS</div>
              <div><div className="badge" style={{ background: rival.color }}>{rival.short}</div><b style={{ fontSize: 14 }}>{rival.name}</b><div className="muted">{rival.score} / student</div></div>
            </div>
            <div className="split"><div style={{ width: share + "%", background: mine.color }} /><div style={{ flex: 1, background: rival.color }} /></div>
            <div className="row between muted"><span>{share.toFixed(0)}%</span><span>{(100 - share).toFixed(0)}%</span></div>
            <p style={{ marginTop: 12, fontSize: 14 }}>
              {share >= 50 ? `🔥 ${mine.short} is leading! Keep posting and winning challenges to hold it.` : `⚠️ ${rival.short} is ahead. Every post, like and win you earn pushes ${mine.short} up.`}
            </p>
          </div>
          <div className="card">
            <div className="h2" style={{ marginBottom: 8 }}>Pick a rival</div>
            <select value={rivalId} onChange={(e) => setRivalId(e.target.value)}>
              {unis.filter((u) => u.id !== myUni.id).map((u) => <option key={u.id} value={u.id}>{u.name} ({u.state})</option>)}
            </select>
          </div>
        </>
      )}

      {tab === "Challenges" && CHALLENGES.map((c) => {
        const joined = state.joined.includes(c.id);
        const won = state.wins.includes(c.id);
        return (
          <div className="card" key={c.id}>
            <div className="row between">
              <span className="pill">{c.type} · {c.level} level</span>
              <span className="muted">{left(c.ends)}</span>
            </div>
            <div className="h2" style={{ margin: "10px 0 4px" }}>{c.title}</div>
            <div className="muted">🏆 {c.prize} · by {c.sponsor} · {c.teams + (joined ? 1 : 0)} entries</div>
            <div className="row between" style={{ marginTop: 12 }}>
              <span className="pill lime">+{c.reward} Aura on win</span>
              {won ? <span className="pill lime">✓ Verified win</span>
                : joined ? <button className="btn small" onClick={() => setSubmit(c)}>Submit result</button>
                : <button className="btn small" onClick={() => dispatch({ type: "join", id: c.id })}>Join (+5)</button>}
            </div>
          </div>
        );
      })}

      {tab === "Wins" && (
        state.achievements.length === 0
          ? <div className="empty">No wins yet. Join a challenge and represent {myUni.short}! 💪</div>
          : state.achievements.map((a) => (
            <div className="card row" key={a.id}>
              <div style={{ fontSize: 28 }}>🏅</div>
              <div style={{ flex: 1 }}><b>{a.title}</b><div className="muted">{a.kind} · {new Date(a.time).toLocaleDateString()}</div></div>
              <span className={"pill " + (a.verified ? "lime" : "")}>{a.verified ? "✓ Verified" : "Pending"}</span>
            </div>
          ))
      )}

      {submit && (
        <Modal onClose={() => setSubmit(null)}>
          <div className="stack">
            <div className="h2">Submit result: {submit.title}</div>
            <p className="muted">Upload your certificate or result link. The organiser verifies it before Aura is added. (In this demo it's verified instantly.)</p>
            <input placeholder="Result link or certificate ID" />
            <button className="btn" onClick={() => { dispatch({ type: "win", id: submit.id, title: submit.title, reward: submit.reward }); setSubmit(null); }}>Submit for verification</button>
          </div>
        </Modal>
      )}
    </>
  );
}

/* ================= CONNECT (cross-campus people + chat) ================= */
const REPLIES = ["Hey! 👋", "Sure, let's team up 🔥", "Which challenge are you joining?", "See you in the arena 😤", "Haha nice, which uni are you from?"];

export function Connect({ state, dispatch, myUni, openUser }) {
  const [tab, setTab] = useState("Discover");
  const [q, setQ] = useState("");
  const [chat, setChat] = useState(null);
  const others = state.users.filter((u) => u.id !== "me" && (u.name + u.username + uniById(u.uni).name).toLowerCase().includes(q.toLowerCase()));
  const chats = Object.keys(state.chats);

  return (
    <>
      <Tabs items={["Discover", "Chats"]} value={tab} onChange={setTab} />
      {tab === "Discover" && (
        <>
          <input placeholder="Search students or universities" value={q} onChange={(e) => setQ(e.target.value)} style={{ marginBottom: 14 }} />
          <div className="muted" style={{ marginBottom: 8 }}>Teammates from other campuses</div>
          {others.sort((a, b) => (a.uni === myUni.id) - (b.uni === myUni.id)).map((u) => {
            const f = state.following.includes(u.id);
            return (
              <div className="card row" key={u.id} style={{ padding: 12 }}>
                <div onClick={() => openUser(u.id)} className="row" style={{ flex: 1, cursor: "pointer", minWidth: 0 }}>
                  <Avatar user={u} />
                  <div style={{ minWidth: 0 }}><b>{u.name}</b><div className="muted">{uniById(u.uni).short} · {u.course} {u.year} yr · ∞ {u.aura}</div></div>
                </div>
                <button className={"btn small" + (f ? " ghost" : "")} onClick={() => dispatch({ type: "follow", id: u.id })}>{f ? "Following" : "Follow"}</button>
                <button className="btn small ghost" onClick={() => setChat(u.id)}>💬</button>
              </div>
            );
          })}
        </>
      )}
      {tab === "Chats" && (chats.length === 0
        ? <div className="empty">No conversations yet. Find a teammate in Discover 👀</div>
        : chats.map((id) => {
          const u = state.users.find((x) => x.id === id);
          const last = state.chats[id].at(-1);
          return (
            <div className="card row" key={id} onClick={() => setChat(id)} style={{ cursor: "pointer", padding: 12 }}>
              <Avatar user={u} />
              <div style={{ flex: 1, minWidth: 0 }}><b>{u.name}</b><div className="muted" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{last.from === "me" ? "You: " : ""}{last.text}</div></div>
              <span className="muted">{ago(last.time)}</span>
            </div>
          );
        }))}
      {chat && <Chat user={state.users.find((u) => u.id === chat)} msgs={state.chats[chat] || []} dispatch={dispatch} onClose={() => setChat(null)} />}
    </>
  );
}

function Chat({ user, msgs, dispatch, onClose }) {
  const [t, setT] = useState("");
  const send = () => {
    if (!t.trim()) return;
    dispatch({ type: "message", to: user.id, text: t.trim() });
    setT("");
    setTimeout(() => dispatch({ type: "message", to: user.id, from: user.id, text: REPLIES[Math.floor(Math.random() * REPLIES.length)] }), 1200);
  };
  return (
    <Modal onClose={onClose}>
      <div className="row" style={{ marginBottom: 12 }}><Avatar user={user} size={36} /><div><b>{user.name}</b><div className="muted">{uniById(user.uni).name}</div></div></div>
      <div style={{ minHeight: 200, maxHeight: "50dvh", overflowY: "auto", display: "flex", flexDirection: "column" }}>
        {msgs.length === 0 && <div className="muted" style={{ margin: "auto" }}>Say hi to {user.name.split(" ")[0]} 👋</div>}
        {msgs.map((m, i) => <div key={i} className={"bubble " + (m.from === "me" ? "me" : "them")}>{m.text}</div>)}
      </div>
      <div className="row" style={{ marginTop: 12 }}>
        <input placeholder="Message" value={t} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
        <button className="btn small" onClick={send}>Send</button>
      </div>
    </Modal>
  );
}

/* ================= PROFILE (portfolio) ================= */
export function Profile({ state, dispatch, user, isMe, onBack }) {
  const uni = uniById(user.uni);
  const [add, setAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState("Hackathon");
  const posts = state.posts.filter((p) => p.author === user.id);
  const achievements = isMe ? state.achievements : [];
  const followers = isMe ? 0 : 12 + (user.aura % 37);

  return (
    <>
      {!isMe && <button className="btn ghost small" onClick={onBack} style={{ marginBottom: 12 }}>← Back</button>}
      <div className="card" style={{ textAlign: "center", paddingTop: 24 }}>
        <div style={{ display: "grid", placeItems: "center" }}><Avatar user={user} size={84} /></div>
        <div className="h1">{user.name} <span style={{ color: "var(--accent)" }}>✓</span></div>
        <div className="muted">@{user.username}</div>
        <div className="muted" style={{ marginTop: 6 }}>{uni.name} · {user.course} · {user.year} Year</div>
        <div className="grid2" style={{ gridTemplateColumns: "1fr 1fr 1fr", marginTop: 16 }}>
          <div className="stat"><b>{followers}</b><span className="muted">followers</span></div>
          <div className="stat"><b>{isMe ? state.following.length : 8 + (user.aura % 23)}</b><span className="muted">following</span></div>
          <div className="stat"><b style={{ color: "var(--accent)" }}>∞ {user.aura}</b><span className="muted">Level {levelFromAura(user.aura)}</span></div>
        </div>
        {!isMe && (
          <button className={"btn" + (state.following.includes(user.id) ? " ghost" : "")} style={{ marginTop: 14, width: "100%" }} onClick={() => dispatch({ type: "follow", id: user.id })}>
            {state.following.includes(user.id) ? "Following" : "Follow"}
          </button>
        )}
      </div>

      <div className="card">
        <div className="row between" style={{ marginBottom: 10 }}>
          <div className="h2">🏆 Portfolio</div>
          {isMe && <button className="btn small" onClick={() => setAdd(true)}>+ Add</button>}
        </div>
        {achievements.length === 0
          ? <div className="muted">{isMe ? "Add your hackathons, fest wins, internships and certificates. Verified achievements boost your Aura and your university." : "No public achievements yet."}</div>
          : achievements.map((a) => (
            <div key={a.id} className="rank-row">
              <div style={{ flex: 1 }}><b>{a.title}</b><div className="muted">{a.kind}</div></div>
              <span className={"pill " + (a.verified ? "lime" : "")}>{a.verified ? "✓ Verified" : "Pending"}</span>
            </div>
          ))}
        {isMe && achievements.length > 0 && (
          <button className="btn ghost small" style={{ marginTop: 10 }} onClick={() => navigator.clipboard?.writeText(`${user.name}'s Campus Life portfolio: ${achievements.map((a) => a.title).join(", ")}`)}>Copy portfolio for LinkedIn / resume</button>
        )}
      </div>

      <div className="h2" style={{ margin: "4px 0 10px" }}>Posts</div>
      {posts.length === 0 ? <div className="empty">No posts yet.</div> : posts.map((p) => (
        <div className="card" key={p.id}><RichText text={p.text} />{p.image && <img className="post-img" src={p.image} alt="" />}<div className="muted" style={{ marginTop: 8 }}>❤️ {p.likes.length} · 💬 {p.comments.length} · {ago(p.time)}</div></div>
      ))}

      {isMe && <button className="btn ghost small" style={{ marginTop: 10 }} onClick={() => confirm("Reset all demo data?") && dispatch({ type: "reset" })}>Reset demo data</button>}

      {add && (
        <Modal onClose={() => setAdd(false)}>
          <div className="stack">
            <div className="h2">Add achievement <span className="pill lime">+15 Aura</span></div>
            <input placeholder="e.g. Winner, Smart India Hackathon 2026" value={title} onChange={(e) => setTitle(e.target.value)} />
            <select value={kind} onChange={(e) => setKind(e.target.value)}>
              {["Hackathon", "Sports", "Cultural fest", "Internship", "Certificate", "Research paper", "Startup"].map((k) => <option key={k}>{k}</option>)}
            </select>
            <p className="muted">Goes to your college admin for verification.</p>
            <button className="btn" disabled={!title.trim()} onClick={() => { dispatch({ type: "achievement", item: { title: title.trim(), kind } }); setAdd(false); setTitle(""); }}>Add</button>
          </div>
        </Modal>
      )}
    </>
  );
}

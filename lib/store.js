"use client";
import { useEffect, useReducer, useState } from "react";
import { SEED_POSTS, SEED_USERS, uniById } from "./data";

const KEY = "campus-life-v1";

const initial = {
  me: null,
  users: SEED_USERS,
  posts: SEED_POSTS,
  following: [],
  joined: [],
  wins: [],
  achievements: [],
  chats: {}, // userId -> [{from, text, time}]
  uniBonus: {}, // uniId -> extra aura earned by users this session
};

function addAura(state, userId, amount) {
  const user = state.users.find((u) => u.id === userId);
  if (!user) return state;
  return {
    ...state,
    users: state.users.map((u) => (u.id === userId ? { ...u, aura: u.aura + amount } : u)),
    uniBonus: { ...state.uniBonus, [user.uni]: (state.uniBonus[user.uni] || 0) + amount },
  };
}

function reducer(state, a) {
  switch (a.type) {
    case "load":
      return a.state;
    case "signup": {
      const me = { id: "me", aura: 0, ...a.user };
      return { ...state, me: "me", users: [...state.users.filter((u) => u.id !== "me"), me] };
    }
    case "updateMe":
      return { ...state, users: state.users.map((u) => (u.id === "me" ? { ...u, ...a.patch } : u)) };
    case "post": {
      const tags = [...a.text.matchAll(/#(\w+)/g)].map((m) => m[1]);
      const post = { id: "p" + Date.now(), author: "me", text: a.text, image: a.image, tags, time: Date.now(), likes: [], comments: [] };
      return addAura({ ...state, posts: [post, ...state.posts] }, "me", 2);
    }
    case "like": {
      const post = state.posts.find((p) => p.id === a.id);
      const liked = post.likes.includes("me");
      let s = { ...state, posts: state.posts.map((p) => (p.id === a.id ? { ...p, likes: liked ? p.likes.filter((x) => x !== "me") : [...p.likes, "me"] } : p)) };
      if (!liked && post.author !== "me") {
        const me = state.users.find((u) => u.id === "me");
        const author = state.users.find((u) => u.id === post.author);
        s = addAura(s, post.author, author.uni === me.uni ? 1 : 2); // cross-campus likes are worth more
      }
      return s;
    }
    case "comment":
      return { ...state, posts: state.posts.map((p) => (p.id === a.id ? { ...p, comments: [...p.comments, { by: "me", text: a.text }] } : p)) };
    case "follow":
      return { ...state, following: state.following.includes(a.id) ? state.following.filter((x) => x !== a.id) : [...state.following, a.id] };
    case "join":
      if (state.joined.includes(a.id)) return state;
      return addAura({ ...state, joined: [...state.joined, a.id] }, "me", 5);
    case "win":
      if (state.wins.includes(a.id)) return state;
      return addAura({ ...state, wins: [...state.wins, a.id], achievements: [{ id: "a" + Date.now(), title: a.title, kind: "Challenge win", verified: true, time: Date.now() }, ...state.achievements] }, "me", a.reward);
    case "achievement":
      return addAura({ ...state, achievements: [{ id: "a" + Date.now(), ...a.item, verified: false, time: Date.now() }, ...state.achievements] }, "me", 15);
    case "message": {
      const list = state.chats[a.to] || [];
      return { ...state, chats: { ...state.chats, [a.to]: [...list, { from: a.from || "me", text: a.text, time: Date.now() }] } };
    }
    case "reset":
      return initial;
    default:
      return state;
  }
}

export function useStore() {
  const [state, dispatch] = useReducer(reducer, initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) dispatch({ type: "load", state: { ...initial, ...JSON.parse(raw) } });
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }, [state, ready]);
  const me = state.users.find((u) => u.id === "me");
  return { state, dispatch, ready, me, myUni: me ? uniById(me.uni) : null };
}

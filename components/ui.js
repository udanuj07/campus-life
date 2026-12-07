"use client";
import { uniById } from "../lib/data";

export function Avatar({ user, size = 42 }) {
  const uni = uniById(user?.uni);
  const initials = (user?.name || "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className="avatar" style={{ width: size, height: size, background: uni?.color || "#7C5CFF", fontSize: size * 0.36 }}>
      {initials}
    </div>
  );
}

export function UniBadge({ uni, size = 42 }) {
  return (
    <div className="avatar" style={{ width: size, height: size, background: uni.color, fontSize: size * 0.3 }}>
      {uni.short}
    </div>
  );
}

export function Tabs({ items, value, onChange }) {
  return (
    <div className="tabs">
      {items.map((t) => (
        <button key={t} className={"tab" + (value === t ? " on" : "")} onClick={() => onChange(t)}>{t}</button>
      ))}
    </div>
  );
}

export function Modal({ onClose, children }) {
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}

export const ago = (t) => {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return "now";
  if (s < 3600) return Math.floor(s / 60) + "m";
  if (s < 86400) return Math.floor(s / 3600) + "h";
  return Math.floor(s / 86400) + "d";
};

export const left = (t) => {
  const s = Math.max(0, (t - Date.now()) / 1000);
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600);
  return d > 0 ? `${d}d ${h}h left` : `${h}h left`;
};

export function RichText({ text }) {
  return (
    <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.5, marginTop: 10 }}>
      {text.split(/(#\w+)/g).map((part, i) => (part.startsWith("#") ? <span key={i} className="tag">{part}</span> : part))}
    </p>
  );
}

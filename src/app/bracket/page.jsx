"use client";

import React, { useState, useEffect, useMemo, useRef, useLayoutEffect, useCallback } from "react";
import { Play, X, Trophy, RotateCcw, ExternalLink, Music2, Lock, Check, Printer } from "lucide-react";

/* ---------------------------------- DATA ---------------------------------- */
/* [name, streams, spotifyTrackId, isFeature] — seed = index+1, ordered by
   all-time Spotify streams (kworb, 2026/08/05). Alternate versions of the same
   song collapsed into the highest-streamed one. */
const RAW = [
  ["Stick Season", 1881271390, "7ibpNcYxrstM16ehN7OwbK", false],
  ["Northern Attitude", 708746068, "0F2ptTeWy3Yf7kuFMyNdSb", false],
  ["You\u2019re Gonna Go Far", 589352803, "4nHJcUtNSUVjXRnjdP29Bk", false],
  ["Dial Drunk (with Post Malone)", 579814386, "22VHOlVYBqytsrAqV8yXBK", false],
  ["All My Love", 472454086, "11F1Tpe5da6M6vKLbUjauU", false],
  ["Hurt Somebody", 438002264, "2Zg0aB5oVQlbQE1vzQmIIY", false],
  ["False Confidence", 373959146, "7nDFTHHwfe32a8qdp9XqPy", false],
  ["Orange Juice", 336563225, "4KwhK2ileXV2wSfp78pqOx", false],
  ["Call Your Mom", 306634608, "3yn01PcU95PTbiZ3xvop2j", false],
  ["Maine", 304550904, "3Z2anmIVG8b1GelyeFQdnP", false],
  ["Sarah\u2019s Place (feat. Noah Kahan)", 301836557, "1fvC3CmNAbsx0V9ULMU8NB", true],
  ["Everywhere, Everything (with Gracie Abrams)", 276958397, "745JbQYxoYIegHzHTUxETp", false],
  ["Homesick", 261942737, "4GQTPAuWzCgF3QQG75vYE1", false],
  ["New Perspective", 241409529, "1mAfZYkVfwcPuqqPJZ1Opu", false],
  ["The View Between Villages", 221147562, "51HurwUcQOP7DaGR4ORYZ3", false],
  ["Forever", 204963023, "0FlwhvrncUKrEAhzunmCKm", false],
  ["She Calls Me Back (with Kacey Musgraves)", 201760802, "0MpQPb1hrwk4dPiyWEGmer", false],
  ["The Great Divide", 199523120, "4ck9vo0gEmjVHWUb5q2rYe", false],
  ["Mess", 195170915, "1BlQWQgGP84r4GYUVty4Ar", false],
  ["Young Blood", 170280651, "5ngcqrs4Xq915GUqNtNNr5", false],
  ["Growing Sideways", 166305476, "2dvEJon5AhhjLs6j8w91Hn", false],
  ["Glue Myself Shut", 145335907, "67q8yivDoOPXCYodi1zTix", false],
  ["Part of Me", 143380274, "1o5WgxPWvoVgo20DQItKOE", false],
  ["Paul Revere", 137425666, "1dHtMSJ1Ozg2Ja6GX4McAO", false],
  ["Strawberry Wine", 131680638, "66wJkV0KgbGSBHkHDd8tp2", false],
  ["Porch Light", 130680637, "7N3d1hsZZpmmnovfAtnVFU", false],
  ["No Complaints", 120544411, "52DudaVZObvmBgEX6IObHX", false],
  ["Sink", 119366087, "3lTxG17fsMrjrNkTNJ9NaZ", false],
  ["Doors", 116145085, "3iU2qsthCTo5EeTE03l3Si", false],
  ["Orbiter", 112543903, "77fL8ATR0dpUDLI0XLmDBV", false],
  ["Your Needs, My Needs", 104108988, "5S9hlmzNQwZuhynLfxZ8Lg", false],
  ["Come Over", 100326868, "2P8i4ibQlXovki9IIPPubS", false],
  ["Someone Like You (feat. Joy Oladokun)", 98856195, "0hiHNxqKGf3GZgVTIOAiiK", false],
  ["Willing and Able", 98561049, "6pk6E0SZxILzfaAGFngxEs", false],
  ["Need Your Love (with Noah Kahan)", 96037877, "6hciDCyJDYCsYQp2lH6kdA", true],
  ["Passenger", 87406437, "7BS6Xfx1NOJbEy4TE9TPAM", false],
  ["End of August", 82690929, "4fEUmNN8KK5sNqvKjBstKg", false],
  ["Crazier Things (with Noah Kahan)", 81208132, "3K7vPyMCcecKRotnu08MMP", true],
  ["Godlight", 79535392, "3cgf3PmzUZKLCRulrKrzZG", false],
  ["Dashboard", 78453303, "6rlU0kRQNjMZ7t5I92yCIi", false],
  ["If We Were Vampires (feat. Wesley Schultz)", 76600874, "6LKvzEJQTIm2RrWAMPwQH6", false],
  ["American Cars", 74895410, "3WRgRy12YW4I9mjodKXWwy", false],
  ["Tough (feat. Noah Kahan)", 74645111, "3a1Zmq0P1E6W80x8EOcVNP", true],
  ["Cowboys Cry Too (with Noah Kahan)", 74448205, "1t2MQpMDtJT5VL2tAPHrGN", true],
  ["Staying Still", 71131491, "35po0dhj4pRkbVDeooNVBW", false],
  ["Halloween", 69535261, "3Vi7JrafGbqd1lwwO1EiOm", false],
  ["A Troubled Mind", 67066027, "3onPL6KjCPM0K8wZkDeU7y", false],
  ["Anyway", 66753361, "5FwlCxV2Q4xjTywLsD3Kxe", false],
  ["Downfall", 65168869, "5tGnphp8D9Doa2ZULhJSMx", false],
  ["Still", 63016974, "3GHHAffcXFz36X313sC0mU", false],
  ["Haircut", 60770946, "4rECUI03C2RMqr5GYvqjlJ", false],
  ["Deny Deny Deny", 55784276, "6OICC2Us0JVbUgGXFJJOzZ", false],
  ["Cynic", 55380685, "6IW6mD0OrfYXXkTgdLBQ83", false],
  ["Carlo\u2019s Song", 53634696, "7qjCmoM2kKXAt2QIPhLVIg", false],
  ["Hold It Down", 52943479, "6xNaObGQT8V8OM5OEm6p3G", false],
  ["Dan", 52887585, "3x0J8f16jDLhOr4ohzoq9u", false],
  ["Up All Night (with The Lumineers & Noah Kahan)", 52267254, "4fZ07aBMo69QTEKo4OC4Dz", true],
  ["Please", 49010027, "1Su4HXSrbzj02CPBOoVLli", false],
  ["Paid Time Off", 48037465, "7mOe6qQYMq1MCzJcifwPu4", false],
  ["Fine", 47715348, "2elxgOyiNPM0QYjixON7cn", false],
  ["Catastrophize", 45437033, "3JXuMsnzwmqEEqQexK0q8b", false],
  ["Close Behind", 45333491, "3TtKAlue2cQRqx1MMnxrba", false],
  ["Tidal", 44925716, "2DPI5lHpb0wmjaL222fPdF", false],
  ["Pride (with mxmtoon)", 43929962, "708HrtYYClY6j6EOiToEBy", false],
  ["Animal", 43865215, "00vhtWzNIISd9I04Cl3K7N", false],
  ["23", 43785235, "3EnTGnmNu1TDEcpbbTajuo", false],
  ["All Them Horses", 41544757, "4y3VBhJPEztyRmNxfK3tZ5", false],
  ["Caves", 38203922, "1Pcz3lqppUM5OROz81qRAa", false],
  ["Hallelujah", 37494500, "0MFDzxcs2Zk47nLq7ukC4S", false],
  ["We Go Way Back", 37356532, "0BCWfP8NXjwmINTW1MyMu1", false],
  ["Pain Is Cold Water", 36123827, "1XUlg6YCcns9gsJAB4DoFi", false],
  ["A Few Of Your Own", 35949291, "2O4dfLvOE0VBqDmGQiw7fR", false],
  ["Lighthouse", 34856333, "5eAR1QuDO23Em4r8o5yLul", false],
  ["Spoiled", 33865018, "0Shd736f6A7tJxzCTUI69X", false],
  ["Headed North", 33057105, "18nzftpeT2fUyazRK3rDek", false],
  ["Bad Luck", 31771030, "05CRP83e1AD3kl6rP1r5aB", false],
  ["Save Me", 29281850, "6e9NA7CWZwoT6V2c91fw8q", false],
  ["Howling", 28343224, "07Bf6NNEWHOgivLQbb1Akg", false],
  ["Come Down", 24104347, "4QjtXlzepoVp3YXMvwxyyr", false],
  ["Busyhead", 23959671, "2rh74erKixxVL5jybdahEd", false],
  ["MEAN! (with Noah Kahan)", 20420156, "7vMusXp03B9ydnQl3LGtk7", true],
  ["We\u2019re All Gonna Die (with Noah Kahan)", 20184979, "2Eb2TKNAaE15Fqd4A3MFWU", true],
  ["Fear of Water", 14687111, "3NGulWlwuwKJNdLJNe07qR", false],
  ["Hollow", 14003462, "1DQiQmwleN5zdUSWZlMpGQ", false],
  ["Bury Me", 12851957, "7pMcFGqSPspI93eucFYVrI", false],
  ["Pieces (feat. Noah Kahan)", 12316732, "0vG2V29bRz4uZWtCandbh2", true],
];

const SONGS = RAW.map((r, i) => ({ seed: i + 1, name: r[0], streams: r[1], trackId: r[2], id: r[2], feat: r[3] }));
const SONG_BY_SEED = {}; SONGS.forEach((s) => (SONG_BY_SEED[s.seed] = s));

/* --------------------------- BRACKET GENERATION --------------------------- */
const SEED_ORDER_16 = [1, 16, 8, 9, 5, 12, 4, 13, 6, 11, 3, 14, 7, 10, 2, 15];
const REGION_NAMES = ["Stick Season", "Busyhead", "I Was / I Am", "Cape Elizabeth"];
const REGION_ACCENT = ["#e6a94e", "#8fb0ab", "#c8a06a", "#c06a43"];

// Serpentine seed -> region for a clean 64 field
function placement(o) {
  const g = Math.floor((o - 1) / 4); // 0..15  -> regionSeed-1
  const p = (o - 1) % 4;
  const region = g % 2 === 0 ? p : 3 - p;
  return { region, regionSeed: g + 1 };
}
const REGION_SEED_TO_MAIN = [{}, {}, {}, {}];
for (let o = 1; o <= 64; o++) { const { region, regionSeed } = placement(o); REGION_SEED_TO_MAIN[region][regionSeed] = o; }

// Build all matches keyed by id. Refs: {song}, {seed} (main seed 1..64, resolves through play-in), {win: matchId}
const MATCHES = {};
// Play-in: main seed s (43..64) contested by song seed s vs song seed 129-s
for (let s = 43; s <= 64; s++) {
  MATCHES["pi" + s] = { id: "pi" + s, a: { song: SONG_BY_SEED[s] }, b: { song: SONG_BY_SEED[129 - s] } };
}
for (let r = 0; r < 4; r++) {
  for (let i = 0; i < 8; i++) {
    const sa = REGION_SEED_TO_MAIN[r][SEED_ORDER_16[2 * i]];
    const sb = REGION_SEED_TO_MAIN[r][SEED_ORDER_16[2 * i + 1]];
    MATCHES[`r${r}-64-${i}`] = { id: `r${r}-64-${i}`, a: { seed: sa }, b: { seed: sb } };
  }
  for (let i = 0; i < 4; i++) MATCHES[`r${r}-32-${i}`] = { id: `r${r}-32-${i}`, a: { win: `r${r}-64-${2 * i}` }, b: { win: `r${r}-64-${2 * i + 1}` } };
  for (let i = 0; i < 2; i++) MATCHES[`r${r}-16-${i}`] = { id: `r${r}-16-${i}`, a: { win: `r${r}-32-${2 * i}` }, b: { win: `r${r}-32-${2 * i + 1}` } };
  MATCHES[`r${r}-8-0`] = { id: `r${r}-8-0`, a: { win: `r${r}-16-0` }, b: { win: `r${r}-16-1` } };
}
MATCHES["sf-L"] = { id: "sf-L", a: { win: "r0-8-0" }, b: { win: "r3-8-0" } };
MATCHES["sf-R"] = { id: "sf-R", a: { win: "r1-8-0" }, b: { win: "r2-8-0" } };
MATCHES["final"] = { id: "final", a: { win: "sf-L" }, b: { win: "sf-R" } };

const TOTAL_GAMES = Object.keys(MATCHES).length; // 85

function resolveRef(ref, W) {
  if (!ref) return null;
  if (ref.song) return ref.song;
  if (ref.seed != null) return ref.seed <= 42 ? SONG_BY_SEED[ref.seed] : W["pi" + ref.seed] || null;
  if (ref.win) return W[ref.win] || null;
  return null;
}
const matchSongs = (id, W) => { const m = MATCHES[id]; return [resolveRef(m.a, W), resolveRef(m.b, W)]; };

// dependency-ordered ids
const ORDER = [];
for (let s = 43; s <= 64; s++) ORDER.push("pi" + s);
for (let r = 0; r < 4; r++) { for (let i = 0; i < 8; i++) ORDER.push(`r${r}-64-${i}`); for (let i = 0; i < 4; i++) ORDER.push(`r${r}-32-${i}`); for (let i = 0; i < 2; i++) ORDER.push(`r${r}-16-${i}`); ORDER.push(`r${r}-8-0`); }
ORDER.push("sf-L", "sf-R", "final");

function computeWinners(picks) {
  const W = {};
  for (const id of ORDER) {
    const m = MATCHES[id];
    const A = resolveRef(m.a, W), B = resolveRef(m.b, W);
    let win = null;
    if (A && B) { const p = picks[id]; if (p === A.id) win = A; else if (p === B.id) win = B; }
    W[id] = win;
  }
  return W;
}
function prunePicks(picks) {
  let p = { ...picks };
  for (let k = 0; k < 12; k++) {
    const W = computeWinners(p);
    let changed = false;
    for (const id of Object.keys(p)) {
      const [A, B] = matchSongs(id, W);
      if (!(A && B) || (p[id] !== A.id && p[id] !== B.id)) { delete p[id]; changed = true; }
    }
    if (!changed) break;
  }
  return p;
}

const fmt = (n) => n >= 1e9 ? (n / 1e9).toFixed(2) + "B" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : (n / 1e3).toFixed(0) + "K";
function roundLabel(id) {
  if (id.startsWith("pi")) return "Play-In";
  if (id.includes("-64-")) return "Round of 64";
  if (id.includes("-32-")) return "Round of 32";
  if (id.includes("-16-")) return "Sweet 16";
  if (id.includes("-8-")) return "Division Final";
  if (id.startsWith("sf")) return "Final Four";
  if (id === "final") return "Championship";
  return "";
}

/* ------------------------------ ALBUM COVERS ------------------------------ */
const coverCache = new Map();
async function fetchCover(trackId, signal) {
  if (coverCache.has(trackId)) return coverCache.get(trackId);
  const url = "https://open.spotify.com/oembed?url=" + encodeURIComponent("https://open.spotify.com/track/" + trackId);
  const res = await fetch(url, { signal });
  const data = await res.json();
  coverCache.set(trackId, data.thumbnail_url || null);
  return data.thumbnail_url || null;
}

/* -------------------------------- CONNECTORS ------------------------------ */
const nodeMap = new Map();
const reg = (id, el) => { if (el) nodeMap.set(id, el); else nodeMap.delete(id); };

function ConnectedBracket({ cols, edges, bodyH, W, colW = 188, gap = 34, renderNode }) {
  const bodyRef = useRef(null);
  const [paths, setPaths] = useState([]);
  const [dim, setDim] = useState({ w: 0, h: 0 });
  const measure = useCallback(() => {
    const body = bodyRef.current; if (!body) return;
    try {
      const ps = [];
      for (const e of edges) {
        const c = nodeMap.get(e.child), p = nodeMap.get(e.parent);
        if (!c || !p) continue;
        const x1 = c.offsetLeft + c.offsetWidth, y1 = c.offsetTop + c.offsetHeight / 2;
        const x2 = p.offsetLeft, y2 = p.offsetTop + p.offsetHeight / 2;
        const dx = Math.max((x2 - x1) / 2, 14);
        ps.push({ d: `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`, child: e.child });
      }
      setPaths(ps);
      setDim({ w: body.scrollWidth, h: body.scrollHeight });
    } catch (err) { /* connectors are decorative; layout still stands */ }
  }, [edges]);
  useLayoutEffect(() => { measure(); const id = requestAnimationFrame(measure); return () => cancelAnimationFrame(id); }, [measure]);
  useEffect(() => {
    const body = bodyRef.current; if (!body) return;
    const ro = new ResizeObserver(measure); ro.observe(body);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, [measure]);
  return (
    <div className="bkt-body" ref={bodyRef} style={{ height: bodyH }}>
      <svg className="bkt-svg" width={dim.w} height={dim.h}>
        {paths.map((p, i) => (
          <path key={i} d={p.d} fill="none"
            stroke={W[p.child] ? "var(--amber)" : "var(--line2)"}
            strokeWidth={W[p.child] ? 2.4 : 1.4}
            opacity={W[p.child] ? 0.95 : 0.5} />
        ))}
      </svg>
      {cols.map((col, ci) => (
        <div className="bkt-col" key={ci} style={{ height: bodyH, flex: `0 0 ${colW}px`, marginRight: ci < cols.length - 1 ? gap : 0 }}>
          {col.map((node) => <div className="bkt-slot" key={node.id}>{renderNode(node)}</div>)}
        </div>
      ))}
    </div>
  );
}

/* -------------------------------- CELLS ----------------------------------- */
function SongRow({ song, isWin, dim }) {
  if (!song) return <div className="row tbd"><span className="seedpill">–</span><span className="rowname">Awaiting a winner</span></div>;
  return (
    <div className={"row" + (isWin ? " win" : "") + (dim ? " dim" : "")}>
      <span className="seedpill">{song.seed}</span>
      <span className="rowname" title={song.name}>{song.name}</span>
      {song.feat && <span className="feattag">FEAT</span>}
      {isWin && <Check size={13} className="wincheck" />}
    </div>
  );
}

function MatchCell({ id, W, onOpen }) {
  const [A, B] = matchSongs(id, W);
  const win = W[id];
  const ready = A && B;
  return (
    <div ref={(el) => reg(id, el)}
      className={"cell" + (ready ? "" : " locked") + (win ? " decided" : "")}
      onClick={() => ready && onOpen(id)}
      role={ready ? "button" : undefined} tabIndex={ready ? 0 : undefined}
      onKeyDown={(e) => { if (ready && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onOpen(id); } }}>
      <SongRow song={A} isWin={win && A && win.id === A.id} dim={win && A && win.id !== A.id} />
      <div className="cell-div">{ready ? "" : <Lock size={11} />}</div>
      <SongRow song={B} isWin={win && B && win.id === B.id} dim={win && B && win.id !== B.id} />
    </div>
  );
}

function ChampCell({ region, W }) {
  const win = W[`r${region}-8-0`];
  return (
    <div ref={(el) => reg(`champ-${region}`, el)} className={"champcell" + (win ? " on" : "")} style={{ "--acc": REGION_ACCENT[region] }}>
      <span className="champregion">{REGION_NAMES[region]}</span>
      <span className="champname">{win ? win.name : "TBD"}</span>
    </div>
  );
}

/* --------------------------- MATCHUP OVERLAY ------------------------------ */
function SongPanel({ song, matchId, W, selected, onPick }) {
  const [cover, setCover] = useState(coverCache.get(song.trackId));
  const [failed, setFailed] = useState(false);
  const [play, setPlay] = useState(false);
  const hue = (song.trackId.charCodeAt(0) * 13 + song.trackId.charCodeAt(4) * 7) % 360;
  useEffect(() => {
    if (cover !== undefined) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4500);
    fetchCover(song.trackId, ctrl.signal).then((u) => { setCover(u); if (!u) setFailed(true); }).catch(() => setFailed(true));
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [song.trackId]);
  const pick = () => onPick(song);
  const initials = song.name.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <div className={"panel" + (selected ? " selected" : "")} onClick={pick}>
      <div className="cover" aria-hidden style={{ "--h": hue }}>
        {cover && !failed ? <img src={cover} alt="" onError={() => setFailed(true)} />
          : <div className="cover-fallback">
              <span className="cf-seed">{song.seed}</span>
              <Music2 size={26} />
              <span className="cf-init">{initials}</span>
            </div>}
        {selected && <div className="cover-badge"><Check size={18} /></div>}
      </div>
      <div className="panel-name">{song.name}</div>
      <div className="panel-meta">
        <span>#{song.seed} seed</span><span className="dot">·</span><span>{fmt(song.streams)} streams</span>
        {song.feat && <><span className="dot">·</span><span className="feattag sm">FEATURE</span></>}
      </div>
      <div className="playbar" onClick={(e) => e.stopPropagation()}>
        {!play ? (
          <button className="playbtn" onClick={() => setPlay(true)}><Play size={15} /> Play</button>
        ) : (
          <iframe title={song.name} className="spotify" src={`https://open.spotify.com/embed/track/${song.trackId}?utm_source=generator`}
            width="100%" height="152" frameBorder="0" allow="autoplay; encrypted-media; clipboard-write" loading="lazy" />
        )}
        <a className="spotlink" href={`https://open.spotify.com/track/${song.trackId}`} target="_blank" rel="noreferrer">
          Open in Spotify <ExternalLink size={11} />
        </a>
      </div>
      <button className={"radio" + (selected ? " on" : "")} onClick={(e) => { e.stopPropagation(); pick(); }}>
        <span className="dotmark" />{selected ? "Winner" : "Pick this song"}
      </button>
    </div>
  );
}

function Overlay({ matchId, W, closing, onPick, onClose }) {
  const [A, B] = matchSongs(matchId, W);
  const win = W[matchId];
  useEffect(() => {
    const h = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  if (!A || !B) return null;
  const region = matchId.startsWith("r") ? Number(matchId[1]) : null;
  return (
    <div className={"overlay" + (closing ? " closing" : "")} onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <div className="sheet-round">{roundLabel(matchId)}{region != null && <span className="sheet-region" style={{ color: REGION_ACCENT[region] }}> · {REGION_NAMES[region]}</span>}</div>
          <button className="closebtn" onClick={onClose} aria-label="Close matchup"><X size={18} /></button>
        </div>
        <div className="matchgrid">
          <SongPanel song={A} matchId={matchId} W={W} selected={win && win.id === A.id} onPick={onPick} />
          <div className="vs">VS</div>
          <SongPanel song={B} matchId={matchId} W={W} selected={win && win.id === B.id} onPick={onPick} />
        </div>
        <div className="sheet-foot">Play both, then pick your winner — tap the cover, name, or radio. The screen fades back to the bracket.</div>
      </div>
    </div>
  );
}

/* ------------------------------ FINAL FOUR -------------------------------- */
function FFCell({ id, title, W, onOpen, aLabel, bLabel, accentA, accentB }) {
  const [A, B] = matchSongs(id, W);
  const win = W[id];
  const ready = A && B;
  const Row = ({ song, label, isWin, accent }) =>
    song ? (
      <div className={"ffrow" + (isWin ? " win" : "") + (win && !isWin ? " dim" : "")}>
        <span className="seedpill">{song.seed}</span>
        <span className="rowname" title={song.name}>{song.name}</span>
        {song.feat && <span className="feattag">FEAT</span>}
        {isWin && <Check size={13} className="wincheck" />}
      </div>
    ) : (
      <div className="ffrow placeholder"><span className="ffdot" style={{ borderColor: accent }} /><span className="rowname">{label}</span></div>
    );
  return (
    <div className={"ffcell" + (ready ? "" : " locked") + (win ? " decided" : "")}
      onClick={() => ready && onOpen(id)} role={ready ? "button" : undefined} tabIndex={ready ? 0 : undefined}
      onKeyDown={(e) => { if (ready && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onOpen(id); } }}>
      <div className="ffcell-h">{title}{!ready && <Lock size={11} />}</div>
      <Row song={A} label={aLabel} isWin={win && A && win.id === A.id} accent={accentA} />
      <div className="ffcell-div" />
      <Row song={B} label={bLabel} isWin={win && B && win.id === B.id} accent={accentB} />
    </div>
  );
}
function FinalFour({ W, onOpen }) {
  const champ = W["final"];
  const liveL = !!W["sf-L"], liveR = !!W["sf-R"];
  return (
    <div className="ff2">
      <div className="ff2-semis">
        <div className="ff2-semi">
          <FFCell id="sf-L" title="Semifinal 1" W={W} onOpen={onOpen}
            aLabel={`${REGION_NAMES[0]} champion`} bLabel={`${REGION_NAMES[3]} champion`}
            accentA={REGION_ACCENT[0]} accentB={REGION_ACCENT[3]} />
        </div>
        <div className="ff2-semi">
          <FFCell id="sf-R" title="Semifinal 2" W={W} onOpen={onOpen}
            aLabel={`${REGION_NAMES[1]} champion`} bLabel={`${REGION_NAMES[2]} champion`}
            accentA={REGION_ACCENT[1]} accentB={REGION_ACCENT[2]} />
        </div>
      </div>
      <div className="ff2-connect">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M25 2 L50 98" fill="none" stroke={liveL ? "var(--amber)" : "var(--line2)"} strokeWidth={liveL ? 2 : 1.2} opacity={liveL ? 0.95 : 0.5} vectorEffect="non-scaling-stroke" />
          <path d="M75 2 L50 98" fill="none" stroke={liveR ? "var(--amber)" : "var(--line2)"} strokeWidth={liveR ? 2 : 1.2} opacity={liveR ? 0.95 : 0.5} vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="ff2-final">
        <div className="ff2-final-cell">
          <FFCell id="final" title="Championship" W={W} onOpen={onOpen}
            aLabel="Semifinal 1 winner" bLabel="Semifinal 2 winner"
            accentA="var(--amber)" accentB="var(--amber)" />
        </div>
      </div>
      <div className={"ff2-trophy" + (champ ? " on" : "")}>
        <Trophy size={22} />
        <div><div className="ff2-tlab">Champion</div><div className="ff2-tname">{champ ? champ.name : "To be crowned"}</div></div>
      </div>
    </div>
  );
}

/* ------------------------------- PRINT VIEW ------------------------------- */
function PrintCell({ id, W }) {
  const [A, B] = matchSongs(id, W);
  const w = W[id];
  const line = (s) => (s ? `${s.seed} ${s.name}` : "\u2014");
  return (
    <div className="pgame">
      <div className={"pr" + (w && A && w.id === A.id ? " pw" : "")}>{line(A)}</div>
      <div className={"pr" + (w && B && w.id === B.id ? " pw" : "")}>{line(B)}</div>
    </div>
  );
}
function PrintView({ W }) {
  const champ = W["final"];
  return (
    <div className="printroot">
      <section className="ppage">
        <h3 className="ptitle">Stick Season Showdown — Play-In Round</h3>
        <div className="psub">Seeds 43–86 · 22 games · winners advance to the Round of 64</div>
        <div className="pi-print">
          {Array.from({ length: 22 }, (_, k) => 43 + k).map((s) => (
            <div className="pipg" key={s}><div className="pt">{s} vs {129 - s}</div><PrintCell id={"pi" + s} W={W} /></div>
          ))}
        </div>
      </section>
      <section className="ppage">
        <h3 className="ptitle">Stick Season Showdown — The Bracket</h3>
        <div className="psub">Round of 64 → Championship{champ ? "  ·  Champion: " + champ.name : ""}</div>
        <div className="pgrid">
          {[0, 1, 2, 3].map((r) => (
            <div className="pregion" key={r}>
              <div className="pregion-h">{REGION_NAMES[r]} Region</div>
              <div className="pbracket">
                <div className="pcol"><div className="pcolh">Round of 64</div><div className="pcolbody">{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <PrintCell key={i} id={`r${r}-64-${i}`} W={W} />)}</div></div>
                <div className="pcol"><div className="pcolh">Round of 32</div><div className="pcolbody">{[0, 1, 2, 3].map((i) => <PrintCell key={i} id={`r${r}-32-${i}`} W={W} />)}</div></div>
                <div className="pcol"><div className="pcolh">Sweet 16</div><div className="pcolbody">{[0, 1].map((i) => <PrintCell key={i} id={`r${r}-16-${i}`} W={W} />)}</div></div>
                <div className="pcol"><div className="pcolh">Div. Final</div><div className="pcolbody"><PrintCell id={`r${r}-8-0`} W={W} /></div></div>
                <div className="pcol pchampcol"><div className="pcolh">Champion</div><div className="pcolbody"><div className="pchamp">{W[`r${r}-8-0`]?.name || "\u2014"}</div></div></div>
              </div>
            </div>
          ))}
        </div>
        <div className="pff">
          <div className="pff-b"><div className="pff-lab">Final Four — Left</div><PrintCell id="sf-L" W={W} /></div>
          <div className="pff-b"><div className="pff-lab">Final Four — Right</div><PrintCell id="sf-R" W={W} /></div>
          <div className="pff-b"><div className="pff-lab">Championship</div><PrintCell id="final" W={W} /></div>
          <div className="pff-champ"><div className="pff-lab">Champion</div><div className="pchamp-final">{champ ? champ.name : "\u2014"}</div></div>
        </div>
      </section>
    </div>
  );
}

/* --------------------------------- APP ------------------------------------ */
const regionCols = (r) => [
  [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ id: `r${r}-64-${i}` })),
  [0, 1, 2, 3].map((i) => ({ id: `r${r}-32-${i}` })),
  [0, 1].map((i) => ({ id: `r${r}-16-${i}` })),
  [{ id: `r${r}-8-0` }],
];
function regionEdges(r) {
  const e = [];
  for (let i = 0; i < 4; i++) { e.push({ child: `r${r}-64-${2 * i}`, parent: `r${r}-32-${i}` }); e.push({ child: `r${r}-64-${2 * i + 1}`, parent: `r${r}-32-${i}` }); }
  for (let i = 0; i < 2; i++) { e.push({ child: `r${r}-32-${2 * i}`, parent: `r${r}-16-${i}` }); e.push({ child: `r${r}-32-${2 * i + 1}`, parent: `r${r}-16-${i}` }); }
  e.push({ child: `r${r}-16-0`, parent: `r${r}-8-0` }); e.push({ child: `r${r}-16-1`, parent: `r${r}-8-0` });
  return e;
}
const FF_COLS = [
  [{ id: "champ-0", type: "champ", region: 0 }, { id: "champ-3", type: "champ", region: 3 }, { id: "champ-1", type: "champ", region: 1 }, { id: "champ-2", type: "champ", region: 2 }],
  [{ id: "sf-L" }, { id: "sf-R" }],
  [{ id: "final" }],
];
const FF_EDGES = [
  { child: "champ-0", parent: "sf-L" }, { child: "champ-3", parent: "sf-L" },
  { child: "champ-1", parent: "sf-R" }, { child: "champ-2", parent: "sf-R" },
  { child: "sf-L", parent: "final" }, { child: "sf-R", parent: "final" },
];

export default function App() {
  const [picks, setPicks] = useState({});
  const [loaded, setLoaded] = useState(false);
  const [overlay, setOverlay] = useState(null); // matchId
  const [closing, setClosing] = useState(false);
  const [showPI, setShowPI] = useState(true);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("nk-picks");
      if (raw) setPicks(JSON.parse(raw));
    } catch (e) {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem("nk-picks", JSON.stringify(picks)); } catch (e) {}
  }, [picks, loaded]);

  const W = useMemo(() => computeWinners(picks), [picks]);
  const champion = W["final"];
  const made = useMemo(() => Object.keys(picks).filter((id) => MATCHES[id]).length, [picks]);

  const openOverlay = (id) => { setClosing(false); setOverlay(id); };
  const closeOverlay = () => { setClosing(true); setTimeout(() => { setOverlay(null); setClosing(false); }, 360); };
  const pick = (id, song) => {
    setPicks((prev) => prunePicks({ ...prev, [id]: song.id }));
    setClosing(true);
    setTimeout(() => { setOverlay(null); setClosing(false); }, 380);
  };
  const doReset = () => { setPicks({}); setConfirming(false); };

  const jump = (sel) => { const el = document.querySelector(sel); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); };

  return (
    <div className="nk">
      <style>{CSS}</style>

      <header className="masthead">
        <div className="mast-left">
          <div className="eyebrow">86 songs · seeded by Spotify streams · one champion</div>
          <h1>The Stick Season Showdown</h1>
          <p className="sub">Every Noah Kahan track — plus the ones he only lent a verse to — bracketed out. A 22-game play-in trims the field to a clean 64, then four regions fight to the Championship.</p>
          <nav className="jumpnav">
            <button onClick={() => jump("#final-four")}>Final Four</button>
            <button onClick={() => jump("#play-in")}>Play-In</button>
            {REGION_NAMES.map((n, i) => <button key={i} onClick={() => jump("#region-" + i)}>{n}</button>)}
          </nav>
        </div>
        <div className="mast-right">
          <div className="crown">
            <Trophy size={22} />
            <div>
              <div className="crown-label">Champion</div>
              <div className={"crown-name" + (champion ? " on" : "")}>{champion ? champion.name : "Undecided"}</div>
            </div>
          </div>
          <div className="progress">
            <div className="progress-bar"><span style={{ width: `${(made / TOTAL_GAMES) * 100}%` }} /></div>
            <div className="progress-num">{made} / {TOTAL_GAMES} matchups picked</div>
          </div>
          <div className="actions">
            <button className="ghostbtn" onClick={() => { try { window.print(); } catch (e) {} }}><Printer size={13} /> Print</button>
            {!confirming ? (
              <button className="resetbtn" onClick={() => setConfirming(true)}><RotateCcw size={13} /> Clear bracket</button>
            ) : (
              <span className="confirm">
                Clear all {made}?
                <button className="confirm-yes" onClick={doReset}>Clear</button>
                <button className="confirm-no" onClick={() => setConfirming(false)}>Cancel</button>
              </span>
            )}
          </div>
        </div>
      </header>

      {/* FINAL FOUR */}
      <section id="final-four" className="block ff">
        <div className="block-head"><span className="block-kicker">The summit</span><h2>Final Four &amp; Championship</h2></div>
        <FinalFour W={W} onOpen={openOverlay} />
      </section>

      {/* PLAY-IN */}
      <section id="play-in" className="block">
        <div className="block-head">
          <span className="block-kicker">First, the play-in</span>
          <h2>Play-In Round <span className="cnt">22 games</span></h2>
          <button className="collapse" onClick={() => setShowPI((v) => !v)}>{showPI ? "Hide" : "Show"}</button>
        </div>
        <p className="block-note">Seeds 43–86 meet here (43 vs 86, 44 vs 85, and so on). Each winner claims a seed line in the main draw.</p>
        {showPI && (
          <div className="pi-grid">
            {Array.from({ length: 22 }, (_, k) => 43 + k).map((s) => {
              const id = "pi" + s;
              return (
                <div className="pi-card" key={id}>
                  <div className="pi-tag">{s} vs {129 - s}</div>
                  <MatchCell id={id} W={W} onOpen={openOverlay} />
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* REGIONS */}
      {[0, 1, 2, 3].map((r) => (
        <section id={"region-" + r} className="block region" key={r} style={{ "--acc": REGION_ACCENT[r] }}>
          <div className="block-head region-head">
            <span className="region-chip" />
            <h2>{REGION_NAMES[r]} <span className="region-sub">Region</span></h2>
          </div>
          <div className="scroller">
            <div className="round-labels">
              {["Round of 64", "Round of 32", "Sweet 16", "Division Final"].map((l, i) => (
                <div key={i} className="round-label" style={{ flex: `0 0 188px`, marginRight: i < 3 ? 34 : 0 }}>{l}</div>
              ))}
            </div>
            <ConnectedBracket cols={regionCols(r)} edges={regionEdges(r)} bodyH={608} W={W}
              renderNode={(node) => <MatchCell id={node.id} W={W} onOpen={openOverlay} />} />
          </div>
        </section>
      ))}

      <footer className="foot">Stream counts via kworb (all-time Spotify, Aug 2026). Playback &amp; art through Spotify. Picks save to this browser.</footer>

      <PrintView W={W} />

      {overlay && <Overlay matchId={overlay} W={W} closing={closing} onPick={(song) => pick(overlay, song)} onClose={closeOverlay} />}
    </div>
  );
}

/* --------------------------------- STYLE ---------------------------------- */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap');
.nk{--bg:#0f1913;--bg2:#14211a;--panel:#1a2b22;--panel2:#213a2e;--line:#2f453a;--line2:#436051;--text:#ece6d6;--muted:#9bb0a4;--amber:#e6a94e;--amber2:#f2c982;--rust:#c06a43;
 background:radial-gradient(1200px 600px at 80% -10%, #1b2c22 0%, var(--bg) 60%);color:var(--text);
 font-family:'Inter',system-ui,sans-serif;min-height:100vh;padding:0 0 60px;}
.nk *{box-sizing:border-box;}
.nk h1,.nk h2{font-family:'Fraunces',Georgia,serif;font-weight:600;margin:0;letter-spacing:-.01em;}

/* masthead */
.nk .masthead{display:flex;gap:28px;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;
 padding:34px clamp(18px,4vw,52px) 26px;border-bottom:1px solid var(--line);
 background:linear-gradient(180deg, rgba(20,33,26,.6), transparent);}
.nk .eyebrow{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--amber);font-weight:600;margin-bottom:10px;}
.nk .masthead h1{font-size:clamp(30px,5vw,52px);line-height:1;}
.nk .sub{max-width:56ch;color:var(--muted);margin:12px 0 16px;font-size:14px;line-height:1.55;}
.nk .jumpnav{display:flex;gap:8px;flex-wrap:wrap;}
.nk .jumpnav button{background:var(--panel);border:1px solid var(--line);color:var(--muted);padding:6px 12px;border-radius:999px;font-size:12px;cursor:pointer;transition:.15s;font-family:inherit;}
.nk .jumpnav button:hover{color:var(--text);border-color:var(--line2);}
.nk .mast-right{display:flex;flex-direction:column;gap:12px;min-width:250px;}
.nk .crown{display:flex;gap:12px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:12px 16px;}
.nk .crown svg{color:var(--amber);flex:none;}
.nk .crown-label{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);}
.nk .crown-name{font-family:'Fraunces',serif;font-size:19px;color:var(--muted);}
.nk .crown-name.on{color:var(--amber2);}
.nk .progress-bar{height:7px;border-radius:999px;background:var(--panel2);overflow:hidden;border:1px solid var(--line);}
.nk .progress-bar span{display:block;height:100%;background:linear-gradient(90deg,var(--rust),var(--amber));transition:width .4s;}
.nk .progress-num{font-size:11px;color:var(--muted);margin-top:5px;font-variant-numeric:tabular-nums;}
.nk .resetbtn{align-self:flex-start;display:flex;align-items:center;gap:6px;background:transparent;border:1px solid var(--line);color:var(--muted);
 padding:7px 12px;border-radius:9px;font-size:12px;cursor:pointer;font-family:inherit;transition:.15s;}
.nk .resetbtn:hover{color:var(--rust);border-color:var(--rust);}

/* blocks */
.nk .block{padding:30px clamp(18px,4vw,52px) 6px;}
.nk .block-head{display:flex;align-items:baseline;gap:14px;margin-bottom:6px;flex-wrap:wrap;}
.nk .block-kicker,.nk .block h2 .cnt{color:var(--amber);}
.nk .block-kicker{font-size:11px;letter-spacing:.15em;text-transform:uppercase;font-weight:600;flex-basis:100%;}
.nk .block-head h2{font-size:clamp(22px,3vw,30px);}
.nk .block h2 .cnt{font-family:'Inter';font-size:12px;font-weight:600;background:rgba(230,169,78,.12);padding:3px 9px;border-radius:999px;margin-left:8px;vertical-align:middle;}
.nk .block-note{color:var(--muted);font-size:13px;margin:2px 0 16px;max-width:70ch;}
.nk .collapse{margin-left:auto;background:var(--panel);border:1px solid var(--line);color:var(--muted);border-radius:8px;padding:5px 12px;font-size:12px;cursor:pointer;font-family:inherit;}
.nk .scroller{overflow-x:auto;overflow-y:hidden;padding-bottom:14px;}
.nk .scroller.center{display:flex;justify-content:center;}
.nk .scroller::-webkit-scrollbar{height:9px;}
.nk .scroller::-webkit-scrollbar-thumb{background:var(--line);border-radius:9px;}

/* bracket engine */
.nk .bkt-body{position:relative;display:flex;align-items:stretch;}
.nk .bkt-svg{position:absolute;top:0;left:0;pointer-events:none;z-index:0;}
.nk .bkt-col{display:flex;flex-direction:column;justify-content:space-around;position:relative;z-index:1;}
.nk .bkt-slot{display:flex;align-items:center;}
.nk .round-labels{display:flex;margin-bottom:8px;}
.nk .round-label{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:600;}

/* cell */
.nk .cell{width:100%;background:var(--panel);border:1px solid var(--line);border-radius:10px;overflow:hidden;cursor:pointer;transition:.15s;}
.nk .cell:hover{border-color:var(--line2);transform:translateY(-1px);}
.nk .cell.locked{cursor:default;opacity:.6;}
.nk .cell.locked:hover{transform:none;border-color:var(--line);}
.nk .cell.decided{border-color:rgba(230,169,78,.5);}
.nk .row{display:flex;align-items:center;gap:8px;padding:8px 10px;min-height:29px;}
.nk .row.win{background:linear-gradient(90deg,rgba(230,169,78,.16),transparent);}
.nk .row.dim{opacity:.45;}
.nk .row.tbd{color:var(--muted);font-style:italic;}
.nk .seedpill{flex:none;width:24px;height:20px;display:flex;align-items:center;justify-content:center;background:var(--panel2);border-radius:5px;
 font-size:11px;font-weight:700;color:var(--muted);font-variant-numeric:tabular-nums;}
.nk .row.win .seedpill{background:var(--amber);color:#20180a;}
.nk .rowname{font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:500;}
.nk .row.win .rowname{color:var(--amber2);font-weight:600;}
.nk .wincheck{color:var(--amber);flex:none;margin-left:auto;}
.nk .feattag{flex:none;font-size:8px;letter-spacing:.08em;font-weight:700;color:var(--rust);border:1px solid rgba(192,106,67,.5);border-radius:4px;padding:1px 4px;}
.nk .feattag.sm{color:var(--rust);}
.nk .cell-div{height:1px;background:var(--line);position:relative;display:flex;align-items:center;justify-content:center;}
.nk .cell-div svg{background:var(--panel);color:var(--muted);padding:0 3px;position:absolute;}

/* champ cells */
.nk .champcell{width:100%;background:var(--panel);border:1px solid var(--line);border-left:3px solid var(--acc);border-radius:10px;padding:11px 13px;}
.nk .champcell.on{background:linear-gradient(90deg,rgba(230,169,78,.1),var(--panel));}
.nk .champregion{display:block;font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--acc);font-weight:700;}
.nk .champname{display:block;font-family:'Fraunces',serif;font-size:16px;margin-top:3px;color:var(--muted);}
.nk .champcell.on .champname{color:var(--amber2);}

/* play-in grid */
.nk .pi-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;}
.nk .pi-card{background:var(--bg2);border:1px solid var(--line);border-radius:12px;padding:10px;}
.nk .pi-tag{font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);font-weight:700;margin:0 2px 7px;font-variant-numeric:tabular-nums;}

/* region head */
.nk .region-head{align-items:center;}
.nk .region-chip{width:12px;height:12px;border-radius:3px;background:var(--acc);box-shadow:0 0 14px var(--acc);}
.nk .region-sub{font-family:'Inter';font-size:12px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);}

/* overlay */
.nk .overlay{position:fixed;inset:0;z-index:50;background:rgba(8,14,10,.78);backdrop-filter:blur(7px);
 display:flex;align-items:center;justify-content:center;padding:20px;animation:fadein .28s ease;}
.nk .overlay.closing{animation:fadeout .34s ease forwards;}
@keyframes fadein{from{opacity:0}to{opacity:1}}
@keyframes fadeout{from{opacity:1}to{opacity:0}}
.nk .sheet{width:min(760px,100%);background:linear-gradient(180deg,var(--panel),var(--bg2));border:1px solid var(--line2);
 border-radius:20px;padding:20px;box-shadow:0 30px 80px rgba(0,0,0,.5);animation:pop .3s cubic-bezier(.2,.9,.3,1.2);}
.nk .overlay.closing .sheet{animation:popout .34s ease forwards;}
@keyframes pop{from{transform:translateY(14px) scale(.97);opacity:0}to{transform:none;opacity:1}}
@keyframes popout{to{transform:translateY(10px) scale(.98);opacity:0}}
.nk .sheet-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;}
.nk .sheet-round{font-size:12px;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:var(--amber);}
.nk .sheet-region{font-weight:600;}
.nk .closebtn{background:var(--panel2);border:1px solid var(--line);color:var(--muted);border-radius:9px;width:34px;height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;}
.nk .closebtn:hover{color:var(--text);}
.nk .matchgrid{display:grid;grid-template-columns:1fr auto 1fr;gap:14px;align-items:start;}
.nk .vs{align-self:center;font-family:'Fraunces',serif;font-size:20px;color:var(--muted);font-weight:600;}
.nk .panel{background:var(--bg2);border:1px solid var(--line);border-radius:16px;padding:14px;cursor:pointer;transition:.15s;text-align:center;}
.nk .panel:hover{border-color:var(--line2);}
.nk .panel.selected{border-color:var(--amber);background:linear-gradient(180deg,rgba(230,169,78,.1),var(--bg2));box-shadow:0 0 0 1px var(--amber) inset;}
.nk .cover{position:relative;width:100%;aspect-ratio:1;border-radius:12px;overflow:hidden;background:var(--panel2);margin-bottom:12px;}
.nk .cover img{width:100%;height:100%;object-fit:cover;display:block;}
.nk .cover-fallback{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;
 color:var(--muted);background:radial-gradient(circle at 50% 30%,var(--panel2),#16241d);}
.nk .cover-fallback span{font-family:'Fraunces',serif;font-size:34px;color:var(--line2);}
.nk .cover-badge{position:absolute;top:8px;right:8px;background:var(--amber);color:#20180a;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;}
.nk .panel-name{font-family:'Fraunces',serif;font-size:18px;line-height:1.2;font-weight:600;margin-bottom:6px;}
.nk .panel-meta{font-size:11.5px;color:var(--muted);display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap;margin-bottom:12px;font-variant-numeric:tabular-nums;}
.nk .panel-meta .dot{opacity:.5;}
.nk .playbar{margin-bottom:12px;}
.nk .playbtn{width:100%;display:flex;align-items:center;justify-content:center;gap:7px;background:#1db954;color:#04160b;border:none;
 border-radius:10px;padding:11px;font-size:14px;font-weight:700;cursor:pointer;font-family:inherit;transition:.15s;}
.nk .playbtn:hover{filter:brightness(1.08);}
.nk .spotify{border-radius:12px;display:block;}
.nk .spotlink{display:inline-flex;align-items:center;gap:4px;font-size:11px;color:var(--muted);text-decoration:none;margin-top:8px;}
.nk .spotlink:hover{color:var(--text);}
.nk .radio{width:100%;display:flex;align-items:center;justify-content:center;gap:9px;background:var(--panel2);border:1px solid var(--line);
 color:var(--text);border-radius:11px;padding:11px;font-size:13.5px;font-weight:600;cursor:pointer;font-family:inherit;transition:.15s;}
.nk .radio:hover{border-color:var(--line2);}
.nk .radio.on{background:var(--amber);color:#20180a;border-color:var(--amber);}
.nk .dotmark{width:16px;height:16px;border-radius:50%;border:2px solid var(--muted);flex:none;position:relative;}
.nk .radio.on .dotmark{border-color:#20180a;}
.nk .radio.on .dotmark::after{content:"";position:absolute;inset:2px;border-radius:50%;background:#20180a;}
.nk .sheet-foot{text-align:center;font-size:11.5px;color:var(--muted);margin-top:14px;}
.nk .foot{text-align:center;color:var(--muted);font-size:11px;padding:30px 20px 0;opacity:.7;}

.nk .cover-fallback{position:relative;background:linear-gradient(150deg,hsl(var(--h,140) 32% 27%),#16241d 72%);}
.nk .cf-seed{position:absolute;top:9px;left:11px;font-family:'Fraunces',serif;font-size:14px;color:rgba(236,230,214,.5);}
.nk .cf-init{font-family:'Fraunces',serif;font-size:30px;color:rgba(236,230,214,.3);margin-top:4px;}
.nk .playbtn{text-decoration:none;}
.nk .actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;}
.nk .ghostbtn{display:flex;align-items:center;gap:6px;background:var(--panel);border:1px solid var(--line);color:var(--muted);padding:7px 12px;border-radius:9px;font-size:12px;cursor:pointer;font-family:inherit;transition:.15s;}
.nk .ghostbtn:hover{color:var(--text);border-color:var(--line2);}
.nk .confirm{display:inline-flex;align-items:center;gap:8px;font-size:12px;color:var(--muted);}
.nk .confirm-yes{background:var(--rust);color:#fff;border:none;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;}
.nk .confirm-no{background:transparent;border:1px solid var(--line);color:var(--muted);border-radius:8px;padding:7px 12px;font-size:12px;cursor:pointer;font-family:inherit;}

/* final four */
.nk .ff2{max-width:840px;margin:0 auto;padding:8px 0 4px;}
.nk .ff2-semis{display:flex;gap:56px;justify-content:center;align-items:stretch;}
.nk .ff2-semi{flex:1;max-width:360px;display:flex;}
.nk .ffcell{width:100%;background:var(--panel);border:1px solid var(--line);border-radius:13px;overflow:hidden;cursor:pointer;transition:.15s;}
.nk .ffcell:hover{border-color:var(--line2);transform:translateY(-1px);}
.nk .ffcell.locked{cursor:default;}
.nk .ffcell.locked:hover{transform:none;border-color:var(--line);}
.nk .ffcell.decided{border-color:rgba(230,169,78,.5);}
.nk .ffcell-h{display:flex;align-items:center;gap:7px;font-size:10px;letter-spacing:.13em;text-transform:uppercase;color:var(--muted);font-weight:700;padding:9px 13px 7px;border-bottom:1px solid var(--line);}
.nk .ffrow{display:flex;align-items:center;gap:9px;padding:11px 13px;min-height:42px;}
.nk .ffrow.win{background:linear-gradient(90deg,rgba(230,169,78,.16),transparent);}
.nk .ffrow.win .rowname{color:var(--amber2);font-weight:600;}
.nk .ffrow.win .seedpill{background:var(--amber);color:#20180a;}
.nk .ffrow.dim{opacity:.45;}
.nk .ffrow.placeholder .rowname{color:var(--muted);font-style:italic;font-size:12.5px;}
.nk .ffdot{width:10px;height:10px;border-radius:50%;border:1.5px solid var(--line2);flex:none;margin-left:6px;}
.nk .ffcell-div{height:1px;background:var(--line);}
.nk .ff2-connect{height:46px;}
.nk .ff2-connect svg{width:100%;height:100%;display:block;}
.nk .ff2-final{display:flex;justify-content:center;}
.nk .ff2-final-cell{width:360px;}
.nk .ff2-trophy{display:flex;gap:13px;align-items:center;justify-content:center;margin:20px auto 0;max-width:360px;padding:13px 20px;border:1px solid var(--line);border-radius:14px;background:var(--panel);}
.nk .ff2-trophy svg{color:var(--muted);flex:none;}
.nk .ff2-trophy.on{border-color:var(--amber);background:linear-gradient(180deg,rgba(230,169,78,.13),var(--panel));}
.nk .ff2-trophy.on svg{color:var(--amber);}
.nk .ff2-tlab{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);}
.nk .ff2-tname{font-family:'Fraunces',serif;font-size:19px;color:var(--muted);}
.nk .ff2-trophy.on .ff2-tname{color:var(--amber2);}
@media(max-width:640px){.nk .ff2-semis{flex-direction:column;gap:16px;}.nk .ff2-semi{max-width:none;}.nk .ff2-connect{height:20px;}}

/* print */
.nk .printroot{display:none;}
@media print{
 @page{size:landscape;margin:0.4in;}
 .nk{background:#fff !important;padding:0 !important;color:#111;}
 .nk > *{display:none !important;}
 .nk > .printroot{display:block !important;}
 .nk .printroot{color:#111;font-family:'Inter',system-ui,sans-serif;}
 .nk .ppage{page-break-after:always;}
 .nk .ppage:last-child{page-break-after:auto;}
 .nk .ptitle{font-family:'Fraunces',Georgia,serif;font-size:16px;margin:0 0 2px;color:#111;}
 .nk .psub{font-size:8px;color:#555;margin:0 0 9px;text-transform:uppercase;letter-spacing:.09em;}
 .nk .pi-print{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;}
 .nk .pipg{border:1px solid #c4c4c4;border-radius:4px;padding:3px 6px;}
 .nk .pt{font-size:7px;color:#888;letter-spacing:.05em;margin-bottom:2px;font-variant-numeric:tabular-nums;}
 .nk .pr{font-size:7.5px;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#444;}
 .nk .pr.pw{font-weight:700;color:#000;}
 .nk .pr.pw::after{content:" \\2713";}
 .nk .pgrid{display:grid;grid-template-columns:1fr 1fr;gap:9px 14px;}
 .nk .pregion-h{font-family:'Fraunces',serif;font-size:10px;margin:0 0 3px;border-bottom:1px solid #ccc;padding-bottom:1px;}
 .nk .pbracket{display:flex;height:205px;}
 .nk .pcol{flex:1;display:flex;flex-direction:column;min-width:0;padding:0 2px;}
 .nk .pcolh{font-size:5.5px;color:#999;text-transform:uppercase;letter-spacing:.04em;text-align:center;margin-bottom:2px;font-weight:600;}
 .nk .pcolbody{flex:1;display:flex;flex-direction:column;justify-content:space-around;}
 .nk .pchampcol .pcolbody{justify-content:center;}
 .nk .pgame{border-left:1px solid #dcdcdc;padding-left:3px;}
 .nk .pchamp{font-family:'Fraunces',serif;font-size:8.5px;font-weight:700;color:#000;line-height:1.2;}
 .nk .pff{margin-top:9px;border-top:1px solid #ccc;padding-top:7px;display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap;}
 .nk .pff-b{border:1px solid #c4c4c4;border-radius:4px;padding:4px 7px;min-width:150px;}
 .nk .pff-lab{font-size:6.5px;color:#888;text-transform:uppercase;letter-spacing:.07em;margin-bottom:2px;}
 .nk .pchamp-final{font-family:'Fraunces',serif;font-size:13px;font-weight:700;color:#000;}
}

@media(max-width:640px){
 .nk .matchgrid{grid-template-columns:1fr;}
 .nk .vs{justify-self:center;}
 .nk .masthead{flex-direction:column;align-items:flex-start;}
 .nk .mast-right{width:100%;}
}
@media(prefers-reduced-motion:reduce){.nk *{animation:none!important;transition:none!important;}}
`;

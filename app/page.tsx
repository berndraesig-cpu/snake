"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

type Point = { x: number; y: number };
type Score = { name: string; punkte: number; erstellt_am: string };

const SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 9, y: 10 },
  { x: 8, y: 10 },
  { x: 7, y: 10 }
];
const INITIAL_DIRECTION: Point = { x: 1, y: 0 };

function freshFood(snake: Point[]): Point {
  const free: Point[] = [];
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      if (!snake.some((part) => part.x === x && part.y === y)) free.push({ x, y });
    }
  }
  return free[Math.floor(Math.random() * free.length)] ?? { x: 0, y: 0 };
}

export default function Home() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 14, y: 10 });
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [playerName, setPlayerName] = useState("");
  const [highscores, setHighscores] = useState<Score[]>([]);
  const [message, setMessage] = useState("");
  const directionRef = useRef(direction);
  const snakeRef = useRef(snake);
  const scoreRef = useRef(score);

  const loadScores = useCallback(async () => {
    if (!supabase) {
      setMessage("Supabase-Konfiguration fehlt. Bitte .env.local anlegen.");
      return;
    }
    const { data, error } = await supabase
      .from("highscores")
      .select("name, punkte, erstellt_am")
      .order("punkte", { ascending: false })
      .order("erstellt_am", { ascending: true })
      .limit(10);
    if (error) setMessage(`Highscores konnten nicht geladen werden: ${error.message}`);
    else setHighscores(data ?? []);
  }, []);

  useEffect(() => { void loadScores(); }, [loadScores]);
  useEffect(() => { directionRef.current = direction; }, [direction]);
  useEffect(() => { snakeRef.current = snake; }, [snake]);
  useEffect(() => { scoreRef.current = score; }, [score]);

  const saveScore = useCallback(async (finalScore: number) => {
    if (!supabase || !playerName.trim()) return;
    const { error } = await supabase.from("highscores").insert({
      name: playerName.trim().slice(0, 20),
      punkte: finalScore
    });
    if (error) setMessage(`Score konnte nicht gespeichert werden: ${error.message}`);
    else {
      setMessage("Highscore gespeichert!");
      await loadScores();
    }
  }, [loadScores, playerName]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      const currentSnake = snakeRef.current;
      const head = currentSnake[0];
      const currentDirection = directionRef.current;
      const next = { x: head.x + currentDirection.x, y: head.y + currentDirection.y };
      const collided = next.x < 0 || next.y < 0 || next.x >= SIZE || next.y >= SIZE || currentSnake.some((part) => part.x === next.x && part.y === next.y);
      if (collided) {
        setRunning(false);
        setGameOver(true);
        void saveScore(scoreRef.current);
        return;
      }
      const ate = next.x === food.x && next.y === food.y;
      const nextSnake = [next, ...currentSnake];
      if (!ate) nextSnake.pop();
      setSnake(nextSnake);
      if (ate) {
        setScore((value) => value + 10);
        setFood(freshFood(nextSnake));
      }
    }, 115);
    return () => window.clearInterval(timer);
  }, [food, running, saveScore]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.matches("input, textarea, select, [contenteditable='true']")) return;
      const moves: Record<string, Point> = {
        ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 },
        ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
        w: { x: 0, y: -1 }, s: { x: 0, y: 1 },
        a: { x: -1, y: 0 }, d: { x: 1, y: 0 }
      };
      const next = moves[event.key];
      if (!next) return;
      event.preventDefault();
      const current = directionRef.current;
      if (next.x + current.x !== 0 || next.y + current.y !== 0) setDirection(next);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function start(event: FormEvent) {
    event.preventDefault();
    if (!playerName.trim()) { setMessage("Bitte gib einen Namen ein."); return; }
    const newSnake = INITIAL_SNAKE.map((point) => ({ ...point }));
    setSnake(newSnake); setFood(freshFood(newSnake)); setDirection(INITIAL_DIRECTION);
    setScore(0); setGameOver(false); setMessage(""); setRunning(true);
  }

  return (
    <main>
      <section className="hero">
        <p className="eyebrow">CLASSIC ARCADE</p><h1>SNAKE <span>ARENA</span></h1>
        <p className="subtitle">Sammle die Energiezellen. Ein Treffer beendet die Runde.</p>
      </section>
      <section className="game-layout">
        <div className="game-card">
          <div className="game-head"><span>PUNKTE <strong>{score}</strong></span><span>{running ? "● LÄUFT" : gameOver ? "✕ GAME OVER" : "○ BEREIT"}</span></div>
          <div className="board" aria-label="Snake Spielfeld">
            {Array.from({ length: SIZE * SIZE }, (_, index) => {
              const x = index % SIZE; const y = Math.floor(index / SIZE);
              const isHead = snake[0]?.x === x && snake[0]?.y === y;
              const isSnake = snake.some((part) => part.x === x && part.y === y);
              const isFood = food.x === x && food.y === y;
              return <div key={index} className={`cell ${isHead ? "head" : isSnake ? "snake" : ""} ${isFood ? "food" : ""}`} />;
            })}
          </div>
          <form onSubmit={start} className="controls">
            <input value={playerName} maxLength={20} onChange={(event) => setPlayerName(event.target.value)} placeholder="Dein Name" aria-label="Dein Name" />
            <button type="submit">{running ? "Neu starten" : "Spiel starten"}</button>
          </form>
          <p className="hint">Steuerung: Pfeiltasten oder W A S D</p>{message && <p className="message">{message}</p>}
        </div>
        <aside className="scores-card"><div className="scores-title"><span>TOP 10</span><button onClick={() => void loadScores()} aria-label="Highscores aktualisieren">↻</button></div>
          <ol>{highscores.length ? highscores.map((entry, i) => <li key={`${entry.name}-${entry.erstellt_am}-${i}`}><span className="rank">{String(i + 1).padStart(2, "0")}</span><span>{entry.name}</span><strong>{entry.punkte}</strong></li>) : <li className="empty">Noch keine Scores</li>}</ol>
          <p>Direkt aus Supabase geladen</p>
        </aside>
      </section>
    </main>
  );
}

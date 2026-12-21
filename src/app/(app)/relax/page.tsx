"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Brain, Puzzle, RotateCcw } from "lucide-react";
import quiz from "@/data/relax-quiz.json";
import { PageHeader } from "@/components/ui/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";

type Tab = "quiz" | "memory";

function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function QuizGame() {
  const qs = quiz as Array<{
    id: string;
    question: string;
    options: string[];
    answerIndex: number;
  }>;
  const [idx, setIdx] = React.useState(0);
  const [selected, setSelected] = React.useState<number | null>(null);
  const [score, setScore] = React.useState(0);

  const q = qs[idx];

  function next() {
    if (selected === null) return;
    const correct = selected === q.answerIndex;
    setScore((s) => s + (correct ? 1 : 0));
    setSelected(null);
    setIdx((i) => (i + 1) % qs.length);
  }

  function reset() {
    setIdx(0);
    setSelected(null);
    setScore(0);
  }

  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-[color:var(--oscar-fg)]">Quick Quiz</div>
          <div className="mt-1 text-sm text-[color:var(--oscar-fg)]/60">
            Low-stress practice for career basics.
          </div>
        </div>
        <div className="rounded-2xl border border-[color:var(--oscar-border)] bg-white/6 px-3 py-2 text-xs font-semibold text-[color:var(--oscar-fg)]/75">
          Score: {score}
        </div>
      </div>

      <div className="mt-5 rounded-3xl border border-[color:var(--oscar-border)] bg-white/6 p-5">
        <div className="text-xs font-semibold text-[color:var(--oscar-fg)]/65">Question</div>
        <div className="mt-2 text-base font-semibold text-[color:var(--oscar-fg)]">{q.question}</div>
      </div>

      <div className="mt-4 grid gap-2">
        {q.options.map((opt, i) => (
          <button
            key={opt}
            onClick={() => setSelected(i)}
            className={cn(
              "rounded-2xl border border-[color:var(--oscar-border)] bg-white/6 px-4 py-3 text-left text-sm font-semibold text-[color:var(--oscar-fg)]/80 transition hover:bg-white/10",
              selected === i && "bg-indigo-500/20 text-[color:var(--oscar-fg)] ring-1 ring-indigo-400/30",
            )}
          >
            {opt}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button variant="primary" onClick={next} disabled={selected === null}>
          Next
        </Button>
        <Button variant="secondary" onClick={reset}>
          <RotateCcw className="h-4 w-4" /> Reset
        </Button>
      </div>
    </GlassCard>
  );
}

type Player = "X" | "O" | null;
type Board = Player[];

function TicTacToeGame() {
  const [board, setBoard] = React.useState<Board>(() => Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = React.useState(true);
  const [moves, setMoves] = React.useState(0);

  const checkWinner = (squares: Board): Player => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
      [0, 4, 8], [2, 4, 6], // Diagonals
    ];

    for (const [a, b, c] of lines) {
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return null;
  };

  const getComputerMove = (squares: Board): number => {
    // Simple AI: Try to win, block player, or take center/corners
    const availableMoves = squares.map((sq, idx) => sq === null ? idx : null).filter(idx => idx !== null) as number[];
    
    if (availableMoves.length === 0) return -1;

    // Try to win
    for (const move of availableMoves) {
      const testBoard = [...squares];
      testBoard[move] = "O";
      if (checkWinner(testBoard) === "O") return move;
    }

    // Block player from winning
    for (const move of availableMoves) {
      const testBoard = [...squares];
      testBoard[move] = "X";
      if (checkWinner(testBoard) === "X") return move;
    }

    // Take center if available
    if (squares[4] === null) return 4;

    // Take corners
    const corners = [0, 2, 6, 8].filter(idx => squares[idx] === null);
    if (corners.length > 0) {
      return corners[Math.floor(Math.random() * corners.length)];
    }

    // Take any available space
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  };

  const winner = checkWinner(board);
  const isDraw = !winner && board.every(sq => sq !== null);
  const gameActive = !winner && !isDraw;

  React.useEffect(() => {
    if (!isPlayerTurn && gameActive) {
      const timer = setTimeout(() => {
        const move = getComputerMove(board);
        if (move !== -1) {
          const newBoard = [...board];
          newBoard[move] = "O";
          setBoard(newBoard);
          setMoves(m => m + 1);
          setIsPlayerTurn(true);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, board, gameActive, moves]);

  function handleCellClick(index: number) {
    if (!isPlayerTurn || board[index] || !gameActive) return;
    
    const newBoard = [...board];
    newBoard[index] = "X";
    setBoard(newBoard);
    setMoves(m => m + 1);
    setIsPlayerTurn(false);
  }

  function reset() {
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setMoves(0);
  }

  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-bold text-[color:var(--oscar-fg)]">Tic-Tac-Toe</div>
          <div className="mt-1 text-sm text-[color:var(--oscar-fg)]/60">
            Play against the computer. You are X, computer is O.
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="rounded-2xl border border-white/10 bg-white/6 px-3 py-2 text-xs font-semibold text-[color:var(--oscar-fg)]/75">
            Moves: {moves}
          </div>
          <Button size="sm" variant="secondary" onClick={reset}>
            <RotateCcw className="h-4 w-4" /> Reset
          </Button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3 max-w-xs mx-auto">
        {board.map((cell, index) => (
          <button
            key={index}
            onClick={() => handleCellClick(index)}
            disabled={cell !== null || !gameActive || !isPlayerTurn}
            className={cn(
              "aspect-square rounded-2xl border border-[color:var(--oscar-border)] bg-white/6 text-3xl font-bold text-[color:var(--oscar-fg)] transition",
              "hover:bg-white/10 disabled:opacity-60 disabled:cursor-not-allowed",
              cell === "X" && "bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/30",
              cell === "O" && "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30",
              cell === null && isPlayerTurn && gameActive && "hover:bg-indigo-500/10 cursor-pointer",
            )}
          >
            {cell}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {winner ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-5 rounded-3xl border border-indigo-500/20 bg-indigo-500/10 p-4 text-sm text-indigo-100 dark:text-indigo-200"
          >
            {winner === "X" ? "You won! Great job! ð" : "Computer won. Try again! ð"} Reset to play again.
          </motion.div>
        ) : isDraw ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-5 rounded-3xl border border-yellow-500/20 bg-yellow-500/10 p-4 text-sm text-yellow-100 dark:text-yellow-200"
          >
            It's a draw! Well played! Reset to play again.
          </motion.div>
        ) : !isPlayerTurn ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-5 rounded-3xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-100 dark:text-emerald-200"
          >
            Computer is thinking...
          </motion.div>
        ) : null}
      </AnimatePresence>
    </GlassCard>
  );
}

export default function RelaxPage() {
  const [tab, setTab] = React.useState<Tab>("quiz");
  const [breath, setBreath] = React.useState(10);

  React.useEffect(() => {
    const t = window.setInterval(() => {
      setBreath((s) => (s <= 1 ? 10 : s - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Relax Mode"
        subtitle="Mini-games to reset your brain between learning sessions."
      />

      <GlassCard className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold text-[color:var(--oscar-fg)]">
              Quick breathing reset
            </div>
            <div className="text-xs text-[color:var(--oscar-muted)]">
              Inhale for 4s, exhale for 6s. Repeat.
            </div>
          </div>
          <div className="rounded-2xl border border-[color:var(--oscar-border)] bg-white/40 px-3 py-2 text-sm font-bold text-[color:var(--oscar-fg)] dark:bg-white/8">
            {breath}s
          </div>
        </div>
      </GlassCard>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setTab("quiz")}
          className={cn(
            "inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/6 px-4 py-2 text-sm font-semibold text-[color:var(--oscar-fg)]/70 transition hover:bg-white/10",
            tab === "quiz" && "bg-white/12 text-[color:var(--oscar-fg)]",
          )}
        >
          <Brain className="h-4 w-4" /> Quiz
        </button>
        <button
          onClick={() => setTab("memory")}
          className={cn(
            "inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/6 px-4 py-2 text-sm font-semibold text-[color:var(--oscar-fg)]/70 transition hover:bg-white/10",
            tab === "memory" && "bg-white/12 text-[color:var(--oscar-fg)]",
          )}
        >
          <Puzzle className="h-4 w-4" /> Memory
        </button>
      </div>

      {tab === "quiz" ? <QuizGame /> : <TicTacToeGame />}
    </div>
  );
}


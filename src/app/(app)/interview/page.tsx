"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  Sparkles,
  Bot,
  Mic,
  MessageCircleHeart,
  Video,
  VideoOff,
  MicOff,
  Volume2,
  Play,
  Square,
} from "lucide-react";
import questions from "@/data/interview-questions.json";
import { GlassCard } from "@/components/ui/GlassCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { CircularTimer } from "@/components/interview/CircularTimer";
import { VideoInterview } from "@/components/interview/VideoInterview";
import { SimplifiedInterview } from "@/components/interview/SimplifiedInterview";
import { getLocal, setLocal } from "@/utils/storage";
import { useStats, type OscarStats } from "@/hooks/useStats";

type Q = {
  id: string;
  category: string;
  question: string;
  keywords: string[];
};

type SpeechRecognitionResultLike = {
  0: { transcript: string };
  isFinal: boolean;
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
};

type RecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

type RecognitionCtor = new () => RecognitionLike;

const SESSION_KEY = "oscar.interview.session.v1";
const HISTORY_KEY = "oscar.interview.history.v1";

function scoreAnswer(answer: string, q: Q) {
  const a = answer.toLowerCase();
  const hits = q.keywords.reduce((acc, k) => acc + (a.includes(k) ? 1 : 0), 0);
  const keywordScore = q.keywords.length ? hits / q.keywords.length : 0;
  const lengthScore = Math.max(0, Math.min(1, answer.trim().length / 220));
  const raw = 0.7 * keywordScore + 0.3 * lengthScore;
  return Math.round(raw * 100);
}

function updateInterviewAvg(stats: OscarStats, score: number) {
  const next = Math.round(stats.interviewScoreAvg * 0.7 + score * 0.3);
  return { ...stats, interviewScoreAvg: next };
}

type CoachMessage = { id: string; role: "bot" | "user"; text: string };

function buildCoachFeedback(question: Q, answer: string, score: number) {
  const lower = answer.toLowerCase();
  const missed = question.keywords.filter((k) => !lower.includes(k)).slice(0, 3);
  const quality =
    score >= 80
      ? "Strong answer. You covered key points clearly."
      : score >= 60
        ? "Good start. Your answer has potential but needs sharper structure."
        : "Needs improvement. Your answer is too generic for interview impact.";

  const improve =
    missed.length > 0
      ? `Add these missing ideas: ${missed.join(", ")}.`
      : "Now refine with one concrete metric and a clear result.";

  return `${quality} ${improve}`;
}

function deliveryMetrics(answer: string, seconds: number) {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const wpm = seconds > 0 ? Math.round((words / seconds) * 60) : 0;
  const fillers = (answer.toLowerCase().match(/\b(um|uh|like|you know|hmm)\b/g) || [])
    .length;
  return { words, wpm, fillers };
}

function confidenceFromMetrics(
  score: number,
  metrics: { wpm: number; fillers: number },
) {
  const paceScore =
    metrics.wpm >= 110 && metrics.wpm <= 165
      ? 1
      : metrics.wpm >= 90 && metrics.wpm <= 180
        ? 0.75
        : 0.45;
  const fillerPenalty = Math.max(0, 1 - metrics.fillers * 0.08);
  return Math.round((score * 0.65 + paceScore * 100 * 0.2 + fillerPenalty * 100 * 0.15));
}

type SessionSummary = {
  at: number;
  role: string;
  question: string;
  score: number;
  confidence: number;
  wpm: number;
  fillers: number;
};

const rolePrompts: Record<string, string> = {
  hr: "Focus on motivation, communication, and team fit.",
  technical: "Focus on technical depth, trade-offs, and implementation detail.",
  managerial: "Focus on leadership, ownership, conflict resolution, and outcomes.",
};

async function getAiInterviewReview(input: {
  question: string;
  answer: string;
  roleMode: "hr" | "technical" | "managerial";
  score: number;
}) {
  const res = await fetch("/api/ai/interview", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error("AI interview review unavailable");
  return (await res.json()) as {
    feedback: string;
    followUp: string;
    strengths: string;
    improvements: string;
  };
}

export default function InterviewPage() {
  const { stats, update } = useStats();
  const qs = questions as Q[];

  const [index, setIndex] = React.useState(0);
  const [remaining, setRemaining] = React.useState(60);
  const [answer, setAnswer] = React.useState("");
  const [analyzing, setAnalyzing] = React.useState(false);
  const [lastScore, setLastScore] = React.useState<number | null>(null);
  const [showCoachTip, setShowCoachTip] = React.useState(false);
  const [coachInput, setCoachInput] = React.useState("");
  const [voiceEnabled, setVoiceEnabled] = React.useState(false);
  const [voiceName, setVoiceName] = React.useState("");
  const [voices, setVoices] = React.useState<SpeechSynthesisVoice[]>([]);
  const [roleMode, setRoleMode] = React.useState<"hr" | "technical" | "managerial">("hr");
  const [voiceSupported, setVoiceSupported] = React.useState(false);
  const [listening, setListening] = React.useState(false);
  const [aiSpeaking, setAiSpeaking] = React.useState(false);
  const [listenSeconds, setListenSeconds] = React.useState(0);
  const [confidence, setConfidence] = React.useState<number | null>(null);
  const [history, setHistory] = React.useState<SessionSummary[]>([]);
  const [liveMode, setLiveMode] = React.useState(false);
  const [streaming, setStreaming] = React.useState(false);
  const [cameraReady, setCameraReady] = React.useState(false);
  const [startingLive, setStartingLive] = React.useState(false);
  const [permissionError, setPermissionError] = React.useState<string | null>(null);
const [useVideoMode, setUseVideoMode] = React.useState(false);
const [useSimplifiedMode, setUseSimplifiedMode] = React.useState(false);
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const mediaRef = React.useRef<MediaStream | null>(null);
  const recognitionRef = React.useRef<RecognitionLike | null>(null);
  const listenStartRef = React.useRef<number | null>(null);
  const [coachMessages, setCoachMessages] = React.useState<CoachMessage[]>([
    {
      id: "c-1",
      role: "bot",
      text: "Hi, I’m OSCAR Interview Coach. I’ll guide your prep, review answers, and suggest follow-ups.",
    },
  ]);

  const current = qs[Math.min(index, qs.length - 1)];
  const progress = qs.length ? index / qs.length : 0;

  React.useEffect(() => {
    const saved = getLocal<{
      index: number;
      remaining: number;
      answer: string;
      lastScore: number | null;
    } | null>(SESSION_KEY, null);
    if (saved) {
      setIndex(saved.index);
      setRemaining(saved.remaining);
      setAnswer(saved.answer);
      setLastScore(saved.lastScore);
    }
  }, []);

  React.useEffect(() => {
    setHistory(getLocal<SessionSummary[]>(HISTORY_KEY, []));
  }, []);

  React.useEffect(() => {
    setLocal(SESSION_KEY, { index, remaining, answer, lastScore });
  }, [index, remaining, answer, lastScore]);

  React.useEffect(() => {
    if (analyzing) return;
    if (remaining <= 0) return;
    const t = window.setInterval(() => setRemaining((s) => s - 1), 1000);
    return () => window.clearInterval(t);
  }, [remaining, analyzing]);

  React.useEffect(() => {
    const hasRecognition =
      typeof window !== "undefined" &&
      ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
    setVoiceSupported(hasRecognition);
  }, []);

  React.useEffect(() => {
    const load = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (!voiceName && list[0]) setVoiceName(list[0].name);
    };
    load();
    window.speechSynthesis.onvoiceschanged = load;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [voiceName]);

  React.useEffect(() => {
    return () => {
      if (mediaRef.current) {
        mediaRef.current.getTracks().forEach((t) => t.stop());
        mediaRef.current = null;
      }
      window.speechSynthesis.cancel();
      recognitionRef.current?.stop();
    };
  }, []);

  async function submit() {
    if (!current || analyzing) return;
    setAnalyzing(true);
    await new Promise((r) => setTimeout(r, 900));
    const score = scoreAnswer(answer, current);
    const metrics = deliveryMetrics(answer, Math.max(1, listenSeconds));
    const confidenceScore = confidenceFromMetrics(score, metrics);
    setLastScore(score);
    setConfidence(confidenceScore);
    update(updateInterviewAvg(stats, score));
    let coachText = buildCoachFeedback(current, answer, score);
    let followUp =
      "What challenge did you face and how did you solve it with measurable impact?";
    let extra =
      `Strengths: clear intent. Improve: add metrics and result-oriented ending.`;
    try {
      const ai = await getAiInterviewReview({
        question: current.question,
        answer,
        roleMode,
        score,
      });
      coachText = ai.feedback;
      followUp = ai.followUp;
      extra = `Strengths: ${ai.strengths}. Improve: ${ai.improvements}.`;
    } catch {
      // Fallback already prepared above.
    }
    setCoachMessages((m) => [
      ...m,
      { id: crypto.randomUUID(), role: "user", text: answer },
      { id: crypto.randomUUID(), role: "bot", text: coachText },
      {
        id: crypto.randomUUID(),
        role: "bot",
        text: `Delivery analysis: ${metrics.wpm} WPM, ${metrics.fillers} filler words, ${metrics.words} words total. Confidence ${confidenceScore}%.`,
      },
      { id: crypto.randomUUID(), role: "bot", text: extra },
      {
        id: crypto.randomUUID(),
        role: "bot",
        text: `Try this follow-up: "${followUp}"`,
      },
    ]);
    const item: SessionSummary = {
      at: Date.now(),
      role: roleMode,
      question: current.question,
      score,
      confidence: confidenceScore,
      wpm: metrics.wpm,
      fillers: metrics.fillers,
    };
    const nextHistory = [item, ...getLocal<SessionSummary[]>(HISTORY_KEY, [])].slice(0, 8);
    setHistory(nextHistory);
    setLocal(HISTORY_KEY, nextHistory);
    setAnalyzing(false);
  }

  function next() {
    const nextIndex = Math.min(index + 1, qs.length - 1);
    setIndex(nextIndex);
    setRemaining(60);
    setAnswer("");
    setLastScore(null);
    setListenSeconds(0);
    if (voiceEnabled) speakQuestion(qs[nextIndex]?.question);
  }

  function reset() {
    setIndex(0);
    setRemaining(60);
    setAnswer("");
    setLastScore(null);
    setAnalyzing(false);
    setListenSeconds(0);
    setConfidence(null);
    setLocal(SESSION_KEY, null);
    setCoachMessages([
      {
        id: "c-1",
        role: "bot",
        text: "Session reset. Choose role mode, then start your first mock interview.",
      },
    ]);
  }

  function speakQuestion(text?: string) {
    if (!text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (voiceName) {
      const selected = voices.find((v) => v.name === voiceName);
      if (selected) utterance.voice = selected;
    }
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onstart = () => setAiSpeaking(true);
    utterance.onend = () => setAiSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  function startListening() {
    if (!voiceSupported || listening) return;
    const ctor = (
      (window as unknown as { SpeechRecognition?: RecognitionCtor }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: RecognitionCtor })
        .webkitSpeechRecognition
    ) as RecognitionCtor | undefined;
    if (!ctor) return;

    const rec = new ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";
    rec.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        transcript += event.results[i][0].transcript;
      }
      setAnswer(transcript.trim());
    };
    rec.onerror = () => {
      setListening(false);
    };
    rec.onend = () => {
      setListening(false);
      if (listenStartRef.current) {
        setListenSeconds(Math.round((Date.now() - listenStartRef.current) / 1000));
      }
      listenStartRef.current = null;
    };
    recognitionRef.current = rec;
    listenStartRef.current = Date.now();
    setListening(true);
    rec.start();
  }

  function stopListening() {
    recognitionRef.current?.stop();
  }

  async function askCoach() {
    const text = coachInput.trim();
    if (!text || !current) return;
    setCoachInput("");
    let hint = text.toLowerCase().includes("answer")
      ? `Use STAR for this question: "${current.question}". Keep it 20-40 seconds with one measurable outcome.`
      : text.toLowerCase().includes("weak")
        ? "For weakness answers: pick a real weakness, show improvement plan, and close with progress."
        : "Coach tip: keep your answer structured as Situation → Action → Result, then add one metric.";
    if (answer.trim()) {
      try {
        const ai = await getAiInterviewReview({
          question: current.question,
          answer: `${answer}\n\nCoach question: ${text}`,
          roleMode,
          score: lastScore ?? 60,
        });
        hint = ai.feedback;
      } catch {
        // keep fallback hint
      }
    }
    setCoachMessages((m) => [
      ...m,
      { id: crypto.randomUUID(), role: "user", text },
      { id: crypto.randomUUID(), role: "bot", text: hint },
      {
        id: crypto.randomUUID(),
        role: "bot",
        text: `Role mode (${roleMode}): ${rolePrompts[roleMode]}`,
      },
    ]);
  }

  async function enableLiveMode() {
    setStartingLive(true);
    setPermissionError(null);
    setCameraReady(false);
    
    // Check if mediaDevices is available
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setPermissionError("Camera/microphone not supported in this browser. Please use Chrome, Edge, or Firefox.");
      setStartingLive(false);
      return;
    }

    try {
      // First check what devices are available
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      const audioDevices = devices.filter(device => device.kind === 'audioinput');
      
      if (videoDevices.length === 0) {
        setPermissionError("No camera found on this device.");
        setStartingLive(false);
        return;
      }
      
      if (audioDevices.length === 0) {
        setPermissionError("No microphone found on this device.");
        setStartingLive(false);
        return;
      }

      // Try to get media with specific constraints
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        },
      });
      
      mediaRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        
        // Add event listeners for better debugging
        videoRef.current.onloadedmetadata = () => {
          console.log('Video metadata loaded successfully');
          videoRef.current?.play().then(() => {
            setCameraReady(true);
            setLiveMode(true);
            setStreaming(true);
            setVoiceEnabled(true);
            speakQuestion(current?.question);
            setCoachMessages((m) => [
              ...m,
              {
                id: crypto.randomUUID(),
                role: "bot",
                text: `Live mode enabled! Using camera: ${videoDevices[0]?.label || 'Default camera'} and microphone: ${audioDevices[0]?.label || 'Default microphone'}`,
              },
            ]);
          }).catch(err => {
            console.error('Error playing video:', err);
            setPermissionError("Failed to start video playback. Please refresh and try again.");
            setLiveMode(false);
            setStreaming(false);
          });
        };
        
        videoRef.current.onerror = (err) => {
          console.error('Video error:', err);
          setPermissionError("Video error occurred. Please check camera permissions and try again.");
          setLiveMode(false);
          setStreaming(false);
        };
      }
      
    } catch (err) {
      console.error('Media access error:', err);
      const error = err as { name?: string; message?: string };
      const name = error?.name;
      const message = error?.message;
      
      let mapped = "Could not access camera/microphone. Please allow permissions in browser settings.";
      
      if (name === "NotAllowedError" || message?.includes("Permission denied")) {
        mapped = "Permission denied. Please allow camera/microphone access in your browser settings. Look for the camera icon in the address bar.";
      } else if (name === "NotFoundError" || message?.includes("not found")) {
        mapped = "No camera or microphone found on this device. Please ensure they are connected and not being used by another application.";
      } else if (name === "NotReadableError" || message?.includes("in use")) {
        mapped = "Camera or microphone is already being used by another application. Please close other apps using them and try again.";
      } else if (name === "OverconstrainedError" || message?.includes("constraints")) {
        mapped = "Camera doesn't support the required settings. Trying with basic settings...";
        
        // Fallback to basic constraints
        try {
          const fallbackStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
          });
          mediaRef.current = fallbackStream;
          if (videoRef.current) {
            videoRef.current.srcObject = fallbackStream;
            setLiveMode(true);
            setStreaming(true);
            setVoiceEnabled(true);
            speakQuestion(current?.question);
            setCoachMessages((m) => [
              ...m,
              {
                id: crypto.randomUUID(),
                role: "bot",
                text: "Live mode enabled with basic camera settings.",
              },
            ]);
          }
        } catch (fallbackErr) {
          mapped = "Failed to access camera even with basic settings. Please check your camera and try again.";
        }
      } else if (name === "TypeError") {
        mapped = "Invalid camera/microphone configuration. Please refresh the page and try again.";
      }
      
      setPermissionError(mapped);
      setLiveMode(false);
      setStreaming(false);
    } finally {
      setStartingLive(false);
    }
  }

  function disableLiveMode() {
    if (mediaRef.current) {
      mediaRef.current.getTracks().forEach((t) => t.stop());
      mediaRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setLiveMode(false);
    setStreaming(false);
    setCameraReady(false);
    setPermissionError(null);
  }

  return (
    <>
      {useSimplifiedMode ? (
        <SimplifiedInterview
          isLive={liveMode}
          onToggleLive={() => setLiveMode(!liveMode)}
          question={current?.question || ""}
          questionNumber={index + 1}
          totalQuestions={qs.length}
          onSubmit={submit}
          answer={answer}
          setAnswer={setAnswer}
          isAnalyzing={analyzing}
          onReset={reset}
        />
      ) : useVideoMode ? (
        <VideoInterview
          isLive={liveMode}
          onToggleLive={() => setLiveMode(!liveMode)}
          question={current?.question || ""}
          questionNumber={index + 1}
          totalQuestions={qs.length}
          onSubmit={submit}
          answer={answer}
          setAnswer={setAnswer}
          isAnalyzing={analyzing}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <PageHeader
            title="AI Interview (Offline)"
            subtitle='Timed questions, "Analyzing..." feedback, and a score meter â all offline.'
            right={
              <div className="flex items-center gap-2">
                <Button variant="primary" onClick={() => setUseSimplifiedMode(true)}>
                  <Video className="h-4 w-4 mr-2" />
                  Simple Interview Mode
                </Button>
                <Button variant="primary" onClick={() => setUseVideoMode(true)}>
                  <Video className="h-4 w-4 mr-2" />
                  Video Interview Mode
                </Button>
                <Button variant="ghost" onClick={reset}>
                  Reset
                </Button>
              </div>
            }
          />

        <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <GlassCard className="p-6">
            <div className="mb-4 rounded-3xl border border-[color:var(--oscar-border)] bg-white/45 p-4 dark:bg-white/6">
              <div className="flex flex-wrap items-center gap-3">
                <div className="text-sm font-semibold text-[color:var(--oscar-fg)]">
                  Live Interview Mode (Voice + Camera)
                </div>
                <div className="ml-auto flex items-center gap-2">
                  <Button
                    size="md"
                    variant={liveMode ? "danger" : "primary"}
                    onClick={liveMode ? disableLiveMode : () => void enableLiveMode()}
                    disabled={startingLive}
                  >
                    {liveMode ? (
                      <>
                        <VideoOff className="h-4 w-4" /> Stop Live Mode
                      </>
                    ) : (
                      <>
                        <Video className="h-4 w-4" />{" "}
                        {startingLive ? "Starting..." : "Start Live Interview"}
                      </>
                    )}
                  </Button>
                </div>
              <div className="text-sm font-semibold text-[color:var(--oscar-fg)]">
                Live Interview Mode (Voice + Camera)
              </div>
              <div className="ml-auto flex items-center gap-2">
                <Button
                  size="md"
                  variant={liveMode ? "danger" : "primary"}
                  onClick={liveMode ? disableLiveMode : () => void enableLiveMode()}
                  disabled={startingLive}
                >
                  {liveMode ? (
                    <>
                      <VideoOff className="h-4 w-4" /> Stop Live Mode
                    </>
                  ) : (
                    <>
                      <Video className="h-4 w-4" />{" "}
                      {startingLive ? "Starting..." : "Start Live Interview"}
                    </>
                  )}
                </Button>
              </div>
            </div>
            <div className="mt-2 text-xs text-[color:var(--oscar-muted)]">
              When enabled, OSCAR asks browser permission for camera + microphone.
              Processing is local to your current session.
            </div>
            <div className="mt-1 text-xs text-[color:var(--oscar-muted)]">
              Current role focus: {rolePrompts[roleMode]}
            </div>
            <div className="mt-2 text-xs text-[color:var(--oscar-muted)]">
              Steps: 1) Start Live Interview 2) Allow permissions 3) Click Start Voice
              Answer 4) Speak and Submit.
            </div>
            {!voiceSupported ? (
              <div className="mt-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                Voice recognition not supported in this browser. Use Chrome/Edge.
              </div>
            ) : null}
            {permissionError ? (
              <div className="mt-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {permissionError}
              </div>
            ) : null}

            <div className="mt-3 grid gap-3 md:grid-cols-[220px_1fr]">
              <div className="overflow-hidden rounded-2xl border border-[color:var(--oscar-border)] bg-black/40">
                {liveMode ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="aspect-video w-full object-cover"
                    onLoadedMetadata={() => {
                      void videoRef.current?.play();
                      setCameraReady(true);
                    }}
                  />
                ) : (
                  <div className="grid aspect-video place-items-center text-xs text-white/70">
                    Camera preview
                  </div>
                )}
              </div>
              <div className="rounded-2xl border border-[color:var(--oscar-border)] bg-white/40 p-3 dark:bg-white/8">
                <div className="text-xs font-semibold text-[color:var(--oscar-muted)]">
                  Device status
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-xl border border-[color:var(--oscar-border)] bg-white/70 px-2 py-1 text-xs text-[color:var(--oscar-fg)] dark:bg-white/10 dark:text-white/80">
                    {streaming ? (
                      <Video className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <VideoOff className="h-3.5 w-3.5 text-rose-400" />
                    )}
                    Camera {cameraReady ? "on" : "off"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl border border-[color:var(--oscar-border)] bg-white/70 px-2 py-1 text-xs text-[color:var(--oscar-fg)] dark:bg-white/10 dark:text-white/80">
                    {streaming ? (
                      <Mic className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <MicOff className="h-3.5 w-3.5 text-rose-400" />
                    )}
                    Microphone {streaming ? "on" : "off"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-xl border border-[color:var(--oscar-border)] bg-white/70 px-2 py-1 text-xs text-[color:var(--oscar-fg)] dark:bg-white/10 dark:text-white/80">
                    <Volume2 className={`h-3.5 w-3.5 ${aiSpeaking ? "text-cyan-400" : "text-slate-400"}`} />
                    AI Voice {aiSpeaking ? "speaking" : "idle"}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              <select
                value={roleMode}
                onChange={(e) =>
                  setRoleMode(e.target.value as "hr" | "technical" | "managerial")
                }
                className="h-9 rounded-xl border border-[color:var(--oscar-border)] bg-white/70 px-2 text-xs font-semibold text-[color:var(--oscar-fg)] dark:bg-white/10 dark:text-white"
              >
                <option value="hr">HR Mode</option>
                <option value="technical">Technical Mode</option>
                <option value="managerial">Managerial Mode</option>
              </select>
              <select
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                className="h-9 rounded-xl border border-[color:var(--oscar-border)] bg-white/70 px-2 text-xs font-semibold text-[color:var(--oscar-fg)] dark:bg-white/10 dark:text-white"
              >
                <option value="">Default voice</option>
                {voices.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="grid h-14 w-14 place-items-center rounded-full bg-[linear-gradient(135deg,var(--oscar-primary-from),var(--oscar-primary-to))] text-white shadow-lg shadow-indigo-500/25">
                <Bot className="h-6 w-6" />
              </div>
              <div>
                <div className="text-sm font-bold text-[color:var(--oscar-fg)]">
                  OSCAR Interviewer
                </div>
                <div className="text-sm font-bold text-[color:var(--oscar-fg)]">
                  Question {index + 1} / {qs.length}
                </div>
                <div className="mt-0.5 text-xs text-[color:var(--oscar-muted)]">
                  Category: {current?.category}
                </div>
              </div>
            </div>

            <CircularTimer totalSeconds={60} remainingSeconds={remaining} />
          </div>

          <div className="mt-5">
            <div className="text-xs font-semibold text-[color:var(--oscar-muted)]">
              Question
            </div>
            <div className="mt-2 rounded-3xl border border-[color:var(--oscar-border)] bg-white/40 p-5 text-base font-semibold leading-7 text-[color:var(--oscar-fg)] dark:border-white/10 dark:bg-white/6 dark:text-white">
              {current?.question}
            </div>
          </div>

          <div className="mt-5">
            <div className="text-xs font-semibold text-[color:var(--oscar-muted)]">
              Your answer
            </div>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer…"
              className="mt-2 min-h-[140px] w-full resize-none rounded-3xl border border-[color:var(--oscar-border)] bg-white/40 p-4 text-sm text-[color:var(--oscar-fg)] outline-none placeholder:text-[color:var(--oscar-muted)] focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-white/6 dark:text-white/90 dark:placeholder:text-white/45"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              variant={listening ? "danger" : "secondary"}
              onClick={listening ? stopListening : startListening}
              disabled={!voiceSupported}
            >
              {listening ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {listening ? "Stop Listening" : "Start Voice Answer"}
            </Button>
            <Button
              variant="ghost"
              onClick={() => speakQuestion(current?.question)}
              disabled={!voiceEnabled}
            >
              <Volume2 className="h-4 w-4" /> Repeat Question
            </Button>
            <Button
              variant="primary"
              onClick={() => void submit()}
              disabled={!answer.trim() || analyzing}
            >
              {analyzing ? "Analyzing…" : "Submit"}
              <Sparkles className="h-4 w-4" />
            </Button>

            <Button
              variant="secondary"
              onClick={next}
              disabled={analyzing || index >= qs.length - 1 || lastScore === null}
            >
              Next <ChevronRight className="h-4 w-4" />
            </Button>
            <Button variant="ghost" onClick={() => setShowCoachTip((s) => !s)}>
              <Mic className="h-4 w-4" /> {showCoachTip ? "Hide" : "Show"} Coach Tip
            </Button>

            <div className="ml-auto text-xs text-[color:var(--oscar-muted)]">
              Tip: answer by voice, then stop listening and submit.
            </div>
          </div>
          {showCoachTip ? (
            <div className="mt-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-3 text-sm text-indigo-200">
              Interview coach: structure your answer as Situation → Action → Result
              and include one concrete metric.
            </div>
          ) : null}
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-[color:var(--oscar-fg)]">
            <MessageCircleHeart className="h-4 w-4 text-indigo-400" />
            AI Virtual Interview Coach
          </div>
          <div className="mt-3">
            <ProgressBar value={Math.max(0.02, progress)} />
          </div>

          <div className="mt-5 rounded-3xl border border-[color:var(--oscar-border)] bg-white/45 p-5 dark:border-white/10 dark:bg-white/6">
            <div className="text-xs font-semibold text-[color:var(--oscar-muted)]">
              Latest score
            </div>

            <AnimatePresence mode="wait">
              {analyzing ? (
                <motion.div
                  key="analyzing"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="mt-3 text-sm text-[color:var(--oscar-muted)]"
                >
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400/80" />
                    Analyzing your response…
                  </div>
                  <div className="mt-2 text-xs text-[color:var(--oscar-muted)]">
                    Scoring uses keyword coverage + clarity (length) — offline.
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="score"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="mt-4"
                >
                  <div className="flex items-end justify-between gap-3">
                    <div className="text-4xl font-bold text-[color:var(--oscar-fg)]">
                      {lastScore ?? "—"}
                      {lastScore !== null ? (
                        <span className="text-lg text-[color:var(--oscar-muted)]">
                          /100
                        </span>
                      ) : null}
                    </div>
                    <div className="text-xs text-[color:var(--oscar-muted)]">
                      Avg: {Math.round(stats.interviewScoreAvg)}%
                    </div>
                  </div>
                  <div className="mt-3">
                    <ProgressBar value={(lastScore ?? 0) / 100} />
                  </div>
                  {lastScore !== null ? (
                    <div className="mt-3 text-sm text-[color:var(--oscar-muted)]">
                      Improve by adding structure and concrete outcomes (metrics).
                    </div>
                  ) : (
                    <div className="mt-3 text-sm text-[color:var(--oscar-muted)]">
                      Submit an answer to get feedback.
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-4 text-sm text-[color:var(--oscar-muted)]">
            Your average score updates automatically after each question.
          </div>
          <div className="mt-3 rounded-2xl border border-[color:var(--oscar-border)] bg-white/35 p-3 dark:bg-white/5">
            <div className="text-xs font-semibold text-[color:var(--oscar-muted)]">
              Confidence meter
            </div>
            <div className="mt-2 text-2xl font-bold text-[color:var(--oscar-fg)]">
              {confidence ?? 0}%
            </div>
            <div className="mt-2">
              <ProgressBar value={(confidence ?? 0) / 100} />
            </div>
          </div>

          <div className="mt-4 h-56 space-y-2 overflow-y-auto rounded-2xl border border-[color:var(--oscar-border)] bg-white/35 p-3 dark:bg-white/5">
            {coachMessages.map((m) => (
              <div
                key={m.id}
                className={
                  m.role === "bot"
                    ? "rounded-2xl border border-indigo-500/25 bg-indigo-500/10 px-3 py-2 text-xs text-[color:var(--oscar-fg)] dark:text-indigo-100"
                    : "ml-8 rounded-2xl border border-[color:var(--oscar-border)] bg-white/65 px-3 py-2 text-xs text-[color:var(--oscar-fg)] dark:bg-white/10 dark:text-white/85"
                }
              >
                {m.text}
              </div>
            ))}
          </div>

          <div className="mt-3 flex gap-2">
            <input
              value={coachInput}
              onChange={(e) => setCoachInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  askCoach();
                }
              }}
              placeholder="Ask coach: 'How can I improve this answer?'"
              className="h-10 flex-1 rounded-2xl border border-[color:var(--oscar-border)] bg-white/55 px-3 text-sm text-[color:var(--oscar-fg)] outline-none placeholder:text-[color:var(--oscar-muted)] dark:bg-white/10 dark:text-white"
            />
            <Button size="sm" variant="secondary" onClick={askCoach}>
              Ask
            </Button>
          </div>

          <div className="mt-4 rounded-2xl border border-[color:var(--oscar-border)] bg-white/35 p-3 dark:bg-white/5">
            <div className="text-xs font-semibold text-[color:var(--oscar-muted)]">
              Recent session reports
            </div>
            <div className="mt-2 max-h-36 space-y-2 overflow-y-auto">
              {history.length ? (
                history.map((h, idx) => (
                  <div
                    key={`${h.at}-${idx}`}
                    className="rounded-xl border border-[color:var(--oscar-border)] bg-white/60 px-2 py-2 text-xs text-[color:var(--oscar-fg)] dark:bg-white/10 dark:text-white/85"
                  >
                    {new Date(h.at).toLocaleTimeString()} • {h.role} • score {h.score}
                    % • confidence {h.confidence}% • {h.wpm} WPM • fillers {h.fillers}
                  </div>
                ))
              ) : (
                <div className="text-xs text-[color:var(--oscar-muted)]">
                  No reports yet. Submit at least one answer.
                </div>
              )}
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
      )}
    </>
  );
}


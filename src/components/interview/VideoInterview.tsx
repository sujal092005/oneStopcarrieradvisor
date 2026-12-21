"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, User, Mic, MicOff, Video, VideoOff, Phone, MessageSquare, Settings } from "lucide-react";

interface VideoInterviewProps {
  isLive: boolean;
  onToggleLive: () => void;
  question: string;
  questionNumber: number;
  totalQuestions: number;
  onSubmit: (answer: string) => void;
  answer: string;
  setAnswer: (answer: string) => void;
  isAnalyzing: boolean;
}

export function VideoInterview({
  isLive,
  onToggleLive,
  question,
  questionNumber,
  totalQuestions,
  onSubmit,
  answer,
  setAnswer,
  isAnalyzing,
}: VideoInterviewProps) {
  const [isMuted, setIsMuted] = React.useState(false);
  const [isVideoOff, setIsVideoOff] = React.useState(false);
  const [showChat, setShowChat] = React.useState(false);
  const [interviewTime, setInterviewTime] = React.useState(0);
  const [isRecording, setIsRecording] = React.useState(false);
  const userVideoRef = React.useRef<HTMLVideoElement>(null);
  const aiVideoRef = React.useRef<HTMLVideoElement>(null);
  const mediaStreamRef = React.useRef<MediaStream | null>(null);

  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLive) {
      interval = setInterval(() => {
        setInterviewTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isLive]);

  React.useEffect(() => {
    if (isLive && userVideoRef.current && !mediaStreamRef.current) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
          mediaStreamRef.current = stream;
          if (userVideoRef.current) {
            userVideoRef.current.srcObject = stream;
          }
        })
        .catch(err => console.error('Camera access error:', err));
    }

    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
        mediaStreamRef.current = null;
      }
    };
  }, [isLive]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    setInterviewTime(0);
    setIsRecording(false);
    onToggleLive();
  };

  const handleSubmitAnswer = () => {
    if (answer.trim()) {
      onSubmit(answer);
      setAnswer('');
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-blue-400" />
            <span className="font-semibold">OSCAR Interviewer</span>
          </div>
          <div className="text-sm text-white/60">
            Question {questionNumber} of {totalQuestions}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-white/60">
            {formatTime(interviewTime)}
          </div>
          {isRecording && (
            <div className="flex items-center gap-2 text-red-400">
              <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
              <span className="text-sm">Recording</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Video Area */}
      <div className="flex-1 flex">
        {/* AI Interviewer Video */}
        <div className="flex-1 relative bg-gradient-to-br from-blue-900/20 to-purple-900/20 border-r border-white/10">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Bot className="h-16 w-16 text-white" />
              </div>
              <h3 className="text-xl font-semibold mb-2">OSCAR AI Interviewer</h3>
              <p className="text-white/60 text-sm">HR Professional</p>
              <div className="mt-4 text-xs text-white/40">
                {isLive ? 'Listening...' : 'Waiting to connect...'}
              </div>
            </div>
          </div>
          
          {/* AI Video Overlay Effects */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-4 left-4">
              <div className="bg-black/50 backdrop-blur-sm rounded-lg px-3 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                  <span>OSCAR AI</span>
                </div>
              </div>
            </div>
          </div>

          {/* Question Display */}
          {isLive && question && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-8 left-8 right-8"
            >
              <div className="bg-black/60 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <div className="text-sm text-blue-300 mb-2">Current Question:</div>
                <div className="text-lg font-medium">{question}</div>
              </div>
            </motion.div>
          )}
        </div>

        {/* User Video */}
        <div className="w-96 relative bg-slate-800/50">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900">
            {isLive ? (
              <video
                ref={userVideoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <User className="h-16 w-16 text-white/30" />
              </div>
            )}
          </div>

          {/* User Video Overlay */}
          <div className="absolute top-4 left-4 right-4">
            <div className="bg-black/50 backdrop-blur-sm rounded-lg px-3 py-2 text-xs">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`} />
                <span>You</span>
              </div>
            </div>
          </div>

          {/* Answer Input */}
          {isLive && (
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <div className="bg-black/60 backdrop-blur-md rounded-t-2xl p-4 border-t border-white/20">
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your answer here or speak it aloud..."
                  className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-sm text-white placeholder-white/50 resize-none h-20 outline-none focus:border-blue-400"
                />
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className={`p-2 rounded-lg transition ${isMuted ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}
                    >
                      {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => setIsVideoOff(!isVideoOff)}
                      className={`p-2 rounded-lg transition ${isVideoOff ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}
                    >
                      {isVideoOff ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4" />}
                    </button>
                  </div>
                  <button
                    onClick={handleSubmitAnswer}
                    disabled={!answer.trim() || isAnalyzing}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition"
                  >
                    {isAnalyzing ? 'Analyzing...' : 'Submit Answer'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Control Bar */}
      <div className="bg-black/20 backdrop-blur-sm border-t border-white/10 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onToggleLive}
              className={`px-6 py-3 rounded-lg font-medium transition flex items-center gap-2 ${
                isLive 
                  ? 'bg-red-500 hover:bg-red-600 text-white' 
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {isLive ? (
                <>
                  <Phone className="h-4 w-4" />
                  End Interview
                </>
              ) : (
                <>
                  <Video className="h-4 w-4" />
                  Start Interview
                </>
              )}
            </button>
            
            {isLive && (
              <button
                onClick={() => setIsRecording(!isRecording)}
                className={`px-4 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
                  isRecording 
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                    : 'bg-white/10 text-white/70 hover:bg-white/20 border border-white/20'
                }`}
              >
                <div className={`w-3 h-3 rounded-full ${isRecording ? 'bg-red-400' : 'bg-white/50'}`} />
                {isRecording ? 'Recording' : 'Record'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowChat(!showChat)}
              className={`p-2 rounded-lg transition ${showChat ? 'bg-blue-500/20 text-blue-400' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}
            >
              <MessageSquare className="h-4 w-4" />
            </button>
            <button className="p-2 rounded-lg bg-white/10 text-white/70 hover:bg-white/20 transition">
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Chat Panel */}
      <AnimatePresence>
        {showChat && (
          <motion.div
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            className="absolute right-0 top-20 bottom-20 w-80 bg-black/60 backdrop-blur-md border-l border-white/20 p-4"
          >
            <div className="text-sm font-semibold mb-4">Interview Notes</div>
            <div className="space-y-3 text-sm">
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
                <div className="text-blue-300 text-xs mb-1">OSCAR</div>
                <div>Welcome! I'll be conducting your interview today.</div>
              </div>
              {answer && (
                <div className="bg-white/10 border border-white/20 rounded-lg p-3">
                  <div className="text-white/60 text-xs mb-1">You</div>
                  <div>{answer}</div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

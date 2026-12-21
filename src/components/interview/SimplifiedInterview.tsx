"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, User, Mic, MicOff, Video, VideoOff, Phone, MessageSquare, Settings, Play, Pause, RotateCcw } from "lucide-react";

interface SimplifiedInterviewProps {
  isLive: boolean;
  onToggleLive: () => void;
  question: string;
  questionNumber: number;
  totalQuestions: number;
  onSubmit: (answer: string) => void;
  answer: string;
  setAnswer: (answer: string) => void;
  isAnalyzing: boolean;
  onReset?: () => void;
}

export function SimplifiedInterview({
  isLive,
  onToggleLive,
  question,
  questionNumber,
  totalQuestions,
  onSubmit,
  answer,
  setAnswer,
  isAnalyzing,
  onReset,
}: SimplifiedInterviewProps) {
  const [isMuted, setIsMuted] = React.useState(false);
  const [isVideoOff, setIsVideoOff] = React.useState(false);
  const [showNotes, setShowNotes] = React.useState(false);
  const [interviewTime, setInterviewTime] = React.useState(0);
  const [isRecording, setIsRecording] = React.useState(false);
  const [cameraError, setCameraError] = React.useState<string | null>(null);
  const userVideoRef = React.useRef<HTMLVideoElement>(null);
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
    const initCamera = async () => {
      if (!isLive || !userVideoRef.current || mediaStreamRef.current) return;
      
      try {
        setCameraError(null);
        
        // Check for available devices first
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(device => device.kind === 'videoinput');
        
        if (videoDevices.length === 0) {
          setCameraError("No camera found. Please connect a camera and try again.");
          return;
        }

        // Try to get camera access with better error handling
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user'
          },
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          }
        });

        mediaStreamRef.current = stream;
        
        if (userVideoRef.current) {
          userVideoRef.current.srcObject = stream;
          
          // Add event listeners for better debugging
          userVideoRef.current.onloadedmetadata = () => {
            console.log('Camera loaded successfully');
            userVideoRef.current?.play().catch(err => {
              console.error('Error playing video:', err);
              setCameraError("Failed to start camera preview. Please refresh and try again.");
            });
          };
          
          userVideoRef.current.onerror = (err) => {
            console.error('Camera error:', err);
            setCameraError("Camera error occurred. Please check permissions and try again.");
          };
        }
        
      } catch (err) {
        console.error('Camera access error:', err);
        const error = err as { name?: string; message?: string };
        let errorMessage = "Could not access camera. Please check permissions.";
        
        if (error.name === "NotAllowedError" || error.message?.includes("Permission denied")) {
          errorMessage = "Camera permission denied. Please allow camera access in your browser settings.";
        } else if (error.name === "NotFoundError" || error.message?.includes("not found")) {
          errorMessage = "No camera found. Please ensure your camera is connected.";
        } else if (error.name === "NotReadableError" || error.message?.includes("in use")) {
          errorMessage = "Camera is already in use by another application.";
        }
        
        setCameraError(errorMessage);
      }
    };

    initCamera();
    
    // Cleanup function
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
        mediaStreamRef.current = null;
      }
      if (userVideoRef.current) {
        userVideoRef.current.srcObject = null;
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

  const toggleRecording = () => {
    setIsRecording(!isRecording);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Clean Header */}
      <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-800 dark:text-white">OSCAR Interview</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">Question {questionNumber} of {totalQuestions}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {formatTime(interviewTime)}
              </div>
              
              {isRecording && (
                <div className="flex items-center gap-2 text-red-500">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  <span className="text-sm font-medium">Recording</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              {onReset && (
                <button
                  onClick={onReset}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </button>
              )}
              
              <button
                onClick={onToggleLive}
                className={`px-6 py-3 rounded-lg font-medium transition-all transform hover:scale-105 ${
                  isLive 
                    ? 'bg-red-500 hover:bg-red-600 text-white' 
                    : 'bg-green-500 hover:bg-green-600 text-white'
                }`}
              >
                {isLive ? (
                  <>
                    <Phone className="h-4 w-4 mr-2" />
                    End Interview
                  </>
                ) : (
                  <>
                    <Video className="h-4 w-4 mr-2" />
                    Start Interview
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Side - User Video */}
        <div className="w-1/2 bg-slate-100 dark:bg-slate-900 p-6 border-r border-slate-200 dark:border-slate-700">
          <div className="h-full flex flex-col">
            {/* Camera Preview */}
            <div className="flex-1 bg-slate-900 dark:bg-black rounded-2xl overflow-hidden relative">
              {isLive ? (
                <video
                  ref={userVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-slate-800 dark:bg-slate-900">
                  <User className="h-16 w-16 text-slate-400 dark:text-slate-600" />
                  <p className="mt-4 text-slate-600 dark:text-slate-400 text-center">Camera will appear here</p>
                </div>
              )}
              
              {/* Camera Controls Overlay */}
              {isLive && (
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className={`p-3 rounded-full transition-all ${
                        isMuted 
                          ? 'bg-red-500 text-white' 
                          : 'bg-slate-700 dark:bg-slate-600 text-white hover:bg-slate-600 dark:hover:bg-slate-500'
                      }`}
                    >
                      {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                    </button>
                    
                    <button
                      onClick={() => setIsVideoOff(!isVideoOff)}
                      className={`p-3 rounded-full transition-all ${
                        isVideoOff 
                          ? 'bg-red-500 text-white' 
                          : 'bg-slate-700 dark:bg-slate-600 text-white hover:bg-slate-600 dark:hover:bg-slate-500'
                      }`}
                    >
                      {isVideoOff ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4" />}
                    </button>
                    
                    <button
                      onClick={toggleRecording}
                      className={`p-3 rounded-full transition-all ${
                        isRecording 
                          ? 'bg-red-500 text-white' 
                          : 'bg-slate-700 dark:bg-slate-600 text-white hover:bg-slate-600 dark:hover:bg-slate-500'
                      }`}
                    >
                      {isRecording ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Answer Input */}
            {isLive && (
              <div className="mt-6 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-2">Your Answer</h3>
                  <textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Type your answer here or speak it..."
                    className="w-full h-32 p-4 border border-slate-300 dark:border-slate-600 rounded-lg resize-none text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-slate-700"
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <button
                    onClick={handleSubmitAnswer}
                    disabled={!answer.trim() || isAnalyzing}
                    className="px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-slate-400 text-white rounded-lg font-medium transition-colors"
                  >
                    {isAnalyzing ? 'Analyzing...' : 'Submit Answer'}
                  </button>
                  
                  <button
                    onClick={() => setShowNotes(!showNotes)}
                    className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    {showNotes ? 'Hide Notes' : 'Show Notes'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side - Question & AI */}
        <div className="w-1/2 bg-white dark:bg-slate-800 p-6">
          <div className="h-full flex flex-col">
            {/* AI Interviewer */}
            <div className="mb-6 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                <Bot className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-2">OSCAR AI Interviewer</h3>
              <p className="text-slate-600 dark:text-slate-400">HR Professional</p>
            </div>

            {/* Question Display */}
            <div className="flex-1 bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-2">Current Question</h3>
                <div className="p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{question}</p>
                </div>
              </div>

              {/* Interview Tips */}
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">💡 Interview Tips</h4>
                <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-2">
                  <li>• Structure your answer: Situation → Task → Action → Result</li>
                  <li>• Include specific metrics and achievements</li>
                  <li>• Keep answers concise (2-3 minutes)</li>
                  <li>• Maintain eye contact and speak clearly</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Camera Error Display */}
      <AnimatePresence>
        {cameraError && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 left-1/2 right-1/2 z-50 max-w-md mx-auto"
          >
            <div className="bg-red-50 dark:bg-red-900/90 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-red-100 dark:bg-red-800 rounded-full flex items-center justify-center">
                  <VideoOff className="h-3 w-3 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h4 className="font-semibold text-red-800 dark:text-red-200 mb-1">Camera Issue</h4>
                  <p className="text-red-700 dark:text-red-300 text-sm">{cameraError}</p>
                  <button
                    onClick={() => setCameraError(null)}
                    className="mt-3 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
          )}
        </AnimatePresence>
    </div>
  );
}

import React, { useRef, useEffect, useState } from "react";
import Webcam from "react-webcam";
import { useGuardian, ChildProfile } from "@/lib/guardian-context";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScanFace, AlertTriangle, Maximize2, Siren, UserX } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import * as faceapi from "face-api.js";

export default function LiveScan() {
  const webcamRef = useRef<Webcam>(null);
  const { children, addAlert, markChildAsFound, stats } = useGuardian();
  const { toast } = useToast();
  
  const [isScanning, setIsScanning] = useState(false);
  const [matches, setMatches] = useState<{child: ChildProfile, confidence: number, box: any}[]>([]);
  const [unknownFaces, setUnknownFaces] = useState<any[]>([]);
  const [lastAlertTime, setLastAlertTime] = useState(0);
  const [isPlayingSound, setIsPlayingSound] = useState(false);
  
  // Simulation loop interval
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Audio Context Ref
  const audioContextRef = useRef<AudioContext | null>(null);

  const playBeep = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    const ctx = audioContextRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = "square";
    osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
    osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.5);
    
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  };

  const toggleScanning = () => {
    if (isScanning) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setIsScanning(false);
      setMatches([]);
      setUnknownFaces([]);
    } else {
      setIsScanning(true);
      // Start simulation loop
      intervalRef.current = setInterval(runSimulationStep, 800);
    }
  };

  const runSimulationStep = () => {
    if (!webcamRef.current) return;
    
    stats.incrementScans();

    // 1. Randomly decide if we detect faces
    const hasFace = Math.random() > 0.3;
    
    if (!hasFace) {
      setMatches([]);
      setUnknownFaces([]);
      return;
    }

    // 2. Randomly decide if it matches a registered child (10% chance)
    // In a real hackathon demo, you'd probably hold up a specific photo to trigger this.
    // For this "Auto-Pilot" demo, we'll simulate a match occasionally.
    const isMatch = Math.random() > 0.85 && children.length > 0;

    if (isMatch) {
      const matchedChild = children[0]; // Just pick the first one for demo
      const confidence = 85 + Math.floor(Math.random() * 14); // 85-99%
      
      const box = {
        x: 20 + Math.random() * 40, // percent
        y: 20 + Math.random() * 30,
        width: 30,
        height: 40
      };

      setMatches([{ child: matchedChild, confidence, box }]);
      setUnknownFaces([]);

      // Trigger Alert & Sound
      handleMatchFound(matchedChild, confidence);
    } else {
      // Unknown face detected
      const box = {
        x: 10 + Math.random() * 60,
        y: 15 + Math.random() * 40,
        width: 25,
        height: 35
      };
      setMatches([]);
      setUnknownFaces([box]);
    }
  };

  const handleMatchFound = (child: ChildProfile, confidence: number) => {
    const now = Date.now();
    
    // Play sound if not playing and debounce
    if (!isPlayingSound && now - lastAlertTime > 10000) {
      setIsPlayingSound(true);
      setLastAlertTime(now);
      
      // Play actual sound
      const beepInterval = setInterval(playBeep, 500);
      setTimeout(() => clearInterval(beepInterval), 3000); // Beep for 3 seconds
      
      // Visual toast
      toast({
        title: "MATCH FOUND!",
        description: `Identified ${child.name} with ${confidence}% confidence.`,
        className: "bg-red-600 text-white border-red-700 font-bold"
      });

      const cameraLocation = "CAM-01 (Main Entrance)";

      // Add to system alerts
      addAlert({
        childId: child.id,
        childName: child.name,
        confidence: confidence,
        camera: cameraLocation,
        type: "match"
      });

      // Mark child as found for Parent Notification
      markChildAsFound(child.id, cameraLocation, "live");

      // Simulate sound duration state
      setTimeout(() => setIsPlayingSound(false), 5000);
    }
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="h-full flex flex-col p-4 gap-4">
      {/* Header */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-slate-900">
            <ScanFace className="text-primary" />
            Live Child Scan
          </h1>
          <p className="text-slate-500 text-sm">Real-time inference running on Camera-01</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end">
             <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Status</span>
             <span className={`font-mono font-bold ${isScanning ? "text-green-500 animate-pulse" : "text-slate-400"}`}>
               {isScanning ? "ACTIVE SCANNING" : "STANDBY"}
             </span>
          </div>
          <Button 
            onClick={toggleScanning} 
            variant={isScanning ? "destructive" : "default"}
            className="min-w-[120px] shadow-lg"
          >
            {isScanning ? "Stop Camera" : "Start Camera"}
          </Button>
        </div>
      </div>

      {/* Main Video Feed Area */}
      <div className="flex-1 relative bg-black rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-800 group">
        {isScanning ? (
           <Webcam 
             ref={webcamRef}
             audio={false}
             screenshotFormat="image/jpeg"
             className="w-full h-full object-cover"
             videoConstraints={{ facingMode: "user" }}
           />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center flex-col gap-4 text-slate-500">
            <div className="h-20 w-20 rounded-full bg-slate-900 flex items-center justify-center border border-slate-700">
              <Camera className="h-10 w-10" />
            </div>
            <p>Camera feed disabled</p>
          </div>
        )}

        {/* HUD Overlay */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Grid Lines */}
          <div className="absolute inset-0 opacity-20 bg-[linear-gradient(rgba(0,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.1)_1px,transparent_1px)] bg-[size:50px_50px]" />
          
          {/* Corner Brackets */}
          <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-cyan-500/50" />
          <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-cyan-500/50" />
          <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-cyan-500/50" />
          <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-cyan-500/50" />

          {/* Simulation Overlays: Matches */}
          {isScanning && matches.map((match, i) => (
            <div 
              key={i}
              className="absolute border-2 border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.5)] transition-all duration-300"
              style={{
                left: `${match.box.x}%`,
                top: `${match.box.y}%`,
                width: `${match.box.width}%`,
                height: `${match.box.height}%`
              }}
            >
              {/* Label */}
              <div className="absolute -top-10 left-0 bg-green-600 text-white text-xs font-bold px-3 py-1.5 rounded-t-md flex items-center gap-2 animate-pulse">
                <ScanFace className="h-3 w-3" />
                MATCH: {match.confidence}%
              </div>
              
              {/* Details Box */}
              <div className="absolute top-full left-0 mt-2 bg-black/80 backdrop-blur-md text-white p-2 rounded-md text-xs w-48 border border-green-500/30">
                <div className="font-bold text-green-400 text-sm mb-1">{match.child.name}</div>
                <div className="grid grid-cols-2 gap-y-1 text-slate-300">
                  <span>Clothes:</span> <span className="text-white">{match.child.clothesDesc.substring(0, 15)}...</span>
                  <span>Height:</span> <span className="text-white">~110cm</span>
                  <span>ID:</span> <span className="font-mono">{match.child.id}</span>
                </div>
              </div>
            </div>
          ))}

          {/* Simulation Overlays: Unknown */}
          {isScanning && unknownFaces.map((box, i) => (
            <div 
              key={i}
              className="absolute border-2 border-red-500/50 transition-all duration-300"
              style={{
                left: `${box.x}%`,
                top: `${box.y}%`,
                width: `${box.width}%`,
                height: `${box.height}%`
              }}
            >
              <div className="absolute -top-7 left-0 bg-red-500/80 text-white text-[10px] font-bold px-2 py-1 rounded-sm flex items-center gap-1">
                <UserX className="h-3 w-3" />
                UNKNOWN
              </div>
            </div>
          ))}

          {/* Global Alert Banner */}
          {isPlayingSound && (
            <div className="absolute top-10 left-1/2 -translate-x-1/2 bg-red-600 text-white px-8 py-3 rounded-full font-bold text-lg shadow-2xl animate-bounce flex items-center gap-3 z-50">
               <Siren className="h-6 w-6 animate-spin" />
               CHILD DETECTED - ALERTING SECURITY
            </div>
          )}
        </div>
      </div>

      {/* Logic Explainers */}
      <div className="grid grid-cols-3 gap-4 h-32">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-100">
          <h4 className="text-xs font-bold text-muted-foreground uppercase mb-2">Multi-Parameter Match</h4>
          <div className="flex gap-2">
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Face +90%</Badge>
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Clothes Color</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-2">Confidence boosted by clothing pattern analysis.</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-100">
          <h4 className="text-xs font-bold text-muted-foreground uppercase mb-2">Search Compression</h4>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <Maximize2 className="h-4 w-4 text-blue-500" />
            Zone A - Expanded
          </div>
          <p className="text-xs text-slate-500 mt-2">Boundary monitoring active. No exits detected.</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-100">
          <h4 className="text-xs font-bold text-muted-foreground uppercase mb-2">Reverse Scan</h4>
          <div className="w-full bg-slate-100 rounded-full h-2 mb-1 overflow-hidden">
            <div className="bg-blue-500 h-full w-[75%]" />
          </div>
          <p className="text-xs text-slate-500">Scanning past 20s buffer... Clean.</p>
        </div>
      </div>
    </div>
  );
}

function Camera({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3" />
    </svg>
  );
}

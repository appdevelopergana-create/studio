"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { detectAccident } from '@/ai/flows/accident-detection-flow';
import { Badge } from '@/components/ui/badge';
import { CameraOff, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';
import { delay } from '@/lib/utils';

interface AccidentDetectorProps {
  threshold: number;
  onAutomatedSos: () => void;
}

type DetectionStatus = "idle" | "detecting" | "success" | "error" | "no_permission" | "triggered";

export default function AccidentDetector({ threshold, onAutomatedSos }: AccidentDetectorProps) {
  const [isDetecting, setIsDetecting] = useState(true);
  const [status, setStatus] = useState<DetectionStatus>("idle");
  const [lastConfidence, setLastConfidence] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();

  const stopDetection = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setIsDetecting(false);
    if(status !== 'no_permission' && status !== 'error'){
        setStatus("idle");
    }
  }, [status]);

  const startDetection = useCallback(async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast({
        variant: 'destructive',
        title: 'Camera Not Supported',
        description: 'Your browser does not support camera access.',
      });
      setStatus("error");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsDetecting(true);
      setStatus("detecting");
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Permission Denied',
        description: 'Camera access is required for accident detection.',
      });
      setStatus("no_permission");
      setIsDetecting(false);
    }
  },[toast]);

  const handleToggle = (checked: boolean) => {
    if (checked) {
      startDetection();
    } else {
      stopDetection();
    }
  };
  
  // Start detection on mount
  useEffect(() => {
    startDetection();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopDetection();
    };
  }, [stopDetection]);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    const captureAndAnalyze = async () => {
        if (isDetecting && videoRef.current && canvasRef.current && status !== 'triggered') {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            if (context) {
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                const dataUri = canvas.toDataURL('image/jpeg');
                
                try {
                    const result = await detectAccident({ cameraFeedDataUri: dataUri });
                    setLastConfidence(result.confidence);

                    if (result.accidentDetected && result.confidence >= threshold) {
                        setStatus("triggered");
                        onAutomatedSos();
                        // Pause detection for a bit after triggering
                        await delay(30000); 
                        setStatus("detecting");
                    } else if (result.accidentDetected) {
                        // High confidence but below threshold
                        // Could add a 'potential danger' state here in future
                    }
                } catch (error) {
                    console.error("Detection error:", error);
                    // Don't show toast to avoid spamming user
                }
            }
        }
    };

    if (isDetecting && status === 'detecting') {
      intervalId = setInterval(captureAndAnalyze, 2000); // Analyze every 2 seconds
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isDetecting, onAutomatedSos, threshold, status]);


  const renderStatus = () => {
    switch (status) {
      case 'detecting':
        return <Badge variant="secondary"><Loader2 className="mr-1 h-3 w-3 animate-spin" />Monitoring... ({Math.round(lastConfidence * 100)}%)</Badge>;
      case 'triggered':
        return <Badge variant="destructive"><AlertTriangle className="mr-1 h-3 w-3" />SOS Triggered!</Badge>;
      case 'no_permission':
        return <Badge variant="destructive"><CameraOff className="mr-1 h-3 w-3" />Permission Denied</Badge>;
      case 'error':
        return <Badge variant="destructive">Camera Error</Badge>;
      case 'idle':
      default:
        return <Badge variant="outline">Detection Off</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label htmlFor="detection-switch" className="font-medium">
          Enable Auto-Detection
        </Label>
        <div className="flex items-center gap-3">
          {renderStatus()}
          <Switch
            id="detection-switch"
            checked={isDetecting}
            onCheckedChange={handleToggle}
          />
        </div>
      </div>
      <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted border">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`h-full w-full object-cover transition-opacity ${isDetecting ? 'opacity-100' : 'opacity-0'}`}
        />
        {!isDetecting && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-muted-foreground p-4">
            <CameraOff className="h-10 w-10 mb-2" />
            <p className="text-sm font-medium">Camera is off</p>
            <p className="text-xs">Enable detection to start monitoring.</p>
          </div>
        )}
      </div>
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
}

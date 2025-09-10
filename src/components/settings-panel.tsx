"use client";

import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import AccidentDetector from './accident-detector';
import { customizeAccidentThreshold } from '@/ai/flows/customize-accident-threshold';
import { Separator } from './ui/separator';

interface SettingsPanelProps {
  threshold: number;
  onThresholdChange: (value: number) => void;
  onAutomatedSos: () => void;
}

export default function SettingsPanel({ threshold, onThresholdChange, onAutomatedSos }: SettingsPanelProps) {
  const { toast } = useToast();

  const handleThresholdChange = (value: number[]) => {
    onThresholdChange(value[0]);
  };

  const handleThresholdCommit = async (value: number[]) => {
    const newThreshold = value[0];
    onThresholdChange(newThreshold);
    try {
      await customizeAccidentThreshold({ threshold: newThreshold });
      toast({
        title: "Threshold Updated",
        description: `Detection sensitivity set to ${Math.round(newThreshold * 100)}%.`,
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not update threshold.",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Detection Settings</CardTitle>
        <CardDescription>
          Configure automated accident detection and sensitivity.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AccidentDetector
          threshold={threshold}
          onAutomatedSos={onAutomatedSos}
        />
      </CardContent>
      <Separator className="my-2" />
      <CardFooter className="flex flex-col items-start gap-4 pt-6">
        <div className="w-full">
          <Label htmlFor="threshold-slider" className="mb-2 block">Detection Sensitivity</Label>
          <div className="flex items-center gap-4">
            <Slider
              id="threshold-slider"
              min={0.5}
              max={0.99}
              step={0.01}
              value={[threshold]}
              onValueChange={handleThresholdChange}
              onValueCommit={handleThresholdCommit}
              aria-label="Detection sensitivity threshold"
            />
            <span className="text-sm font-medium w-12 text-right">{Math.round(threshold * 100)}%</span>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Higher values make detection stricter, reducing false alarms.
          </p>
        </div>
      </CardFooter>
    </Card>
  );
}

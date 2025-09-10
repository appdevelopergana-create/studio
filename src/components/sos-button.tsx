import { Button } from "@/components/ui/button";
import { Loader2, Siren } from "lucide-react";

interface SosButtonProps {
  onSos: () => void;
  isLoading: boolean;
}

export default function SosButton({ onSos, isLoading }: SosButtonProps) {
  return (
    <div className="flex justify-center items-center py-6">
      <Button
        onClick={onSos}
        disabled={isLoading}
        className="relative w-48 h-48 rounded-full bg-accent text-accent-foreground shadow-2xl hover:bg-accent/90 transition-all duration-300 ease-in-out transform hover:scale-105 active:scale-100 flex flex-col gap-2 focus-visible:ring-accent focus-visible:ring-offset-4"
        aria-label="Activate SOS"
      >
        {isLoading ? (
          <Loader2 className="h-16 w-16 animate-spin" />
        ) : (
          <>
            <Siren className="h-16 w-16" />
            <span className="text-3xl font-bold tracking-wider font-headline">SOS</span>
          </>
        )}
      </Button>
    </div>
  );
}

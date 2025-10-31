import { Loader2 } from "lucide-react";

interface LoadingOverlayProps {
  message?: string;
  progress?: number;
}

export default function LoadingOverlay({ message = "Loading...", progress }: LoadingOverlayProps) {
  return (
    <div
      className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50"
      data-testid="overlay-loading"
    >
      <div className="text-center space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
        <div className="space-y-2">
          <p className="text-sm font-medium" data-testid="text-loading-message">{message}</p>
          {typeof progress === "number" && (
            <div className="w-64 h-2 bg-muted rounded-full overflow-hidden mx-auto">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
                data-testid="progress-bar"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

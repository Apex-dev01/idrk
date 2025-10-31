import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle, RefreshCw, FileText } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useState } from "react";

interface ErrorDisplayProps {
  title: string;
  message: string;
  details?: string;
  onRetry?: () => void;
  onCheckLogs?: () => void;
  onResetSession?: () => void;
}

export default function ErrorDisplay({
  title,
  message,
  details,
  onRetry,
  onCheckLogs,
  onResetSession,
}: ErrorDisplayProps) {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  return (
    <Alert variant="destructive" className="border-2" data-testid="alert-error">
      <AlertCircle className="h-5 w-5" />
      <AlertTitle className="text-base font-semibold mb-2">{title}</AlertTitle>
      <AlertDescription className="space-y-3">
        <p className="text-sm">{message}</p>
        {details && (
          <Collapsible open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
            <CollapsibleTrigger className="flex items-center gap-2 text-xs hover-elevate px-2 py-1 rounded-md">
              <FileText className="h-3 w-3" />
              {isDetailsOpen ? "Hide" : "Show"} Technical Details
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="mt-2 p-3 bg-destructive/10 rounded-md border border-destructive/20">
                <pre className="text-xs font-mono whitespace-pre-wrap break-all" data-testid="text-error-details">
                  {details}
                </pre>
              </div>
            </CollapsibleContent>
          </Collapsible>
        )}
        <div className="flex gap-2 flex-wrap pt-2">
          {onRetry && (
            <Button size="sm" variant="outline" onClick={onRetry} data-testid="button-retry">
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
              Retry
            </Button>
          )}
          {onCheckLogs && (
            <Button size="sm" variant="outline" onClick={onCheckLogs} data-testid="button-check-logs">
              <FileText className="h-3.5 w-3.5 mr-1.5" />
              Check Logs
            </Button>
          )}
          {onResetSession && (
            <Button size="sm" variant="outline" onClick={onResetSession} data-testid="button-reset-session">
              Reset Session
            </Button>
          )}
        </div>
      </AlertDescription>
    </Alert>
  );
}

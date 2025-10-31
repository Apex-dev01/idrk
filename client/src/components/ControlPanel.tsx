import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Play, RefreshCw, ExternalLink } from "lucide-react";

interface ControlPanelProps {
  defaultUrl: string;
  onLaunch: (url: string) => void;
  onReload: () => void;
  isLoading: boolean;
}

export default function ControlPanel({
  defaultUrl,
  onLaunch,
  onReload,
  isLoading,
}: ControlPanelProps) {
  const [url, setUrl] = useState(defaultUrl);

  const handleLaunch = () => {
    onLaunch(url);
  };

  return (
    <div className="space-y-4 p-6 bg-card border-b" data-testid="panel-control">
      <div className="space-y-2">
        <Label htmlFor="target-url" className="text-sm font-medium">
          Target URL
        </Label>
        <div className="flex gap-2 flex-wrap">
          <Input
            id="target-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://play.geforcenow.com"
            className="flex-1 min-w-[300px]"
            disabled={isLoading}
            data-testid="input-url"
          />
          <div className="flex gap-2">
            <Button
              size="default"
              onClick={handleLaunch}
              disabled={isLoading}
              data-testid="button-launch"
            >
              <Play className="h-4 w-4 mr-2" />
              Launch
            </Button>
            <Button
              size="default"
              variant="outline"
              onClick={onReload}
              disabled={isLoading}
              data-testid="button-reload"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Reload
            </Button>
            <Button
              size="icon"
              variant="outline"
              onClick={() => window.open(url, "_blank")}
              disabled={isLoading}
              data-testid="button-open-direct"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Enter the GeForce NOW URL to proxy. All requests will be rewritten and routed through the proxy server.
        </p>
      </div>
    </div>
  );
}

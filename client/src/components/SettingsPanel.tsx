import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface ProxySettings {
  targetUrl: string;
  enableRewriting: boolean;
  enableServiceWorker: boolean;
  enableWebSocketRelay: boolean;
  debugLevel: "off" | "info" | "verbose";
  sessionPersistence: boolean;
}

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ProxySettings;
  onSave: (settings: ProxySettings) => void;
  onReset: () => void;
}

export default function SettingsPanel({
  isOpen,
  onClose,
  settings: initialSettings,
  onSave,
  onReset,
}: SettingsPanelProps) {
  const [settings, setSettings] = useState<ProxySettings>(initialSettings);

  const handleSave = () => {
    onSave(settings);
    onClose();
  };

  const handleReset = () => {
    onReset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl" data-testid="dialog-settings">
        <DialogHeader>
          <DialogTitle>Proxy Settings</DialogTitle>
          <DialogDescription>
            Configure proxy behavior, rewriting rules, and debugging options.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="target-url">Target URL</Label>
            <Input
              id="target-url"
              value={settings.targetUrl}
              onChange={(e) => setSettings({ ...settings, targetUrl: e.target.value })}
              placeholder="https://play.geforcenow.com"
              data-testid="input-target-url"
            />
            <p className="text-xs text-muted-foreground">
              The GeForce NOW URL to proxy. Change this to test different endpoints.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Proxy Options</h4>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="enable-rewriting">Enable URL Rewriting</Label>
                <p className="text-xs text-muted-foreground">
                  Rewrite all URLs to route through the proxy
                </p>
              </div>
              <Switch
                id="enable-rewriting"
                checked={settings.enableRewriting}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, enableRewriting: checked })
                }
                data-testid="switch-enable-rewriting"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="enable-service-worker">Enable Service Worker</Label>
                <p className="text-xs text-muted-foreground">
                  Inject service worker for comprehensive request interception
                </p>
              </div>
              <Switch
                id="enable-service-worker"
                checked={settings.enableServiceWorker}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, enableServiceWorker: checked })
                }
                data-testid="switch-enable-service-worker"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="enable-websocket">WebSocket Relay</Label>
                <p className="text-xs text-muted-foreground">
                  Enable bidirectional WebSocket proxying
                </p>
              </div>
              <Switch
                id="enable-websocket"
                checked={settings.enableWebSocketRelay}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, enableWebSocketRelay: checked })
                }
                data-testid="switch-enable-websocket"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="session-persistence">Session Persistence</Label>
                <p className="text-xs text-muted-foreground">
                  Maintain login state across browser sessions
                </p>
              </div>
              <Switch
                id="session-persistence"
                checked={settings.sessionPersistence}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, sessionPersistence: checked })
                }
                data-testid="switch-session-persistence"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="debug-level">Debug Logging Level</Label>
            <Select
              value={settings.debugLevel}
              onValueChange={(value: ProxySettings["debugLevel"]) =>
                setSettings({ ...settings, debugLevel: value })
              }
            >
              <SelectTrigger id="debug-level" data-testid="select-debug-level">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="off">Off</SelectItem>
                <SelectItem value="info">Info</SelectItem>
                <SelectItem value="verbose">Verbose</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Control the verbosity of console logging
            </p>
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleReset} data-testid="button-reset-settings">
            Reset to Defaults
          </Button>
          <Button onClick={handleSave} data-testid="button-save-settings">
            Save Settings
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

import { useState, useEffect } from "react";
import LauncherHeader from "@/components/LauncherHeader";
import ControlPanel from "@/components/ControlPanel";
import SessionInfo from "@/components/SessionInfo";
import DeveloperConsole, { LogEntry } from "@/components/DeveloperConsole";
import SettingsPanel, { ProxySettings } from "@/components/SettingsPanel";
import ProxyFrame from "@/components/ProxyFrame";
import { ConnectionStatus } from "@/components/StatusBadge";

const DEFAULT_SETTINGS: ProxySettings = {
  targetUrl: "https://play.geforcenow.com",
  enableRewriting: true,
  enableServiceWorker: true,
  enableWebSocketRelay: true,
  debugLevel: "info",
  sessionPersistence: true,
};

export default function ProxyLauncher() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("disconnected");
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<ProxySettings>(DEFAULT_SETTINGS);
  const [currentUrl, setCurrentUrl] = useState(DEFAULT_SETTINGS.targetUrl);
  const [isLoading, setIsLoading] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [sessionId] = useState(() => `${Math.random().toString(36).substr(2, 9)}-${Date.now()}`);
  const [sessionDuration, setSessionDuration] = useState("0m");
  const [sessionStartTime] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - sessionStartTime) / 1000);
      const hours = Math.floor(elapsed / 3600);
      const minutes = Math.floor((elapsed % 3600) / 60);
      
      if (hours > 0) {
        setSessionDuration(`${hours}h ${minutes}m`);
      } else {
        setSessionDuration(`${minutes}m`);
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [sessionStartTime]);

  const addLog = (level: LogEntry["level"], message: string, category: LogEntry["category"]) => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString("en-US", { hour12: false });
    const newLog: LogEntry = {
      id: `${Date.now()}-${Math.random()}`,
      timestamp,
      level,
      message,
      category,
    };
    setLogs((prev) => [newLog, ...prev].slice(0, 100));
  };

  const handleLaunch = (url: string) => {
    setIsLoading(true);
    setConnectionStatus("connecting");
    setCurrentUrl(url);
    addLog("info", `Launching proxy for: ${url}`, "connection");
    addLog("info", "Initializing URL rewriting engine...", "rewrite");
    if (settings.enableServiceWorker) {
      addLog("info", "Service worker injection enabled", "connection");
    }
    if (settings.enableWebSocketRelay) {
      addLog("info", "WebSocket relay initialized", "websocket");
    }
  };

  const handleReload = () => {
    setIsLoading(true);
    setConnectionStatus("connecting");
    addLog("info", "Reloading proxy session", "connection");
    setTimeout(() => {
      setCurrentUrl(currentUrl + "?reload=" + Date.now());
    }, 100);
  };

  const handleFrameLoad = () => {
    setIsLoading(false);
    setConnectionStatus("connected");
    addLog("info", "Successfully connected to target", "connection");
    addLog("info", "All resources rewritten and proxied", "rewrite");
  };

  const handleFrameError = (error: string) => {
    setIsLoading(false);
    setConnectionStatus("error");
    addLog("error", error, "connection");
  };

  const handleSaveSettings = (newSettings: ProxySettings) => {
    setSettings(newSettings);
    addLog("info", "Proxy settings updated", "session");
    if (newSettings.debugLevel !== settings.debugLevel) {
      addLog("info", `Debug level changed to: ${newSettings.debugLevel}`, "session");
    }
  };

  const handleResetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    addLog("info", "Settings reset to defaults", "session");
  };

  const handleReloadSession = () => {
    addLog("info", "Session reloaded", "session");
    handleReload();
  };

  const handleClearCookies = () => {
    addLog("warn", "Cookies cleared (simulated)", "session");
  };

  const handleForceLogout = () => {
    addLog("warn", "Force logout triggered (simulated)", "session");
    setConnectionStatus("disconnected");
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <LauncherHeader
        connectionStatus={connectionStatus}
        onSettingsClick={() => setSettingsOpen(true)}
        onConsoleToggle={() => setConsoleOpen(!consoleOpen)}
        consoleOpen={consoleOpen}
      />
      
      <ControlPanel
        defaultUrl={settings.targetUrl}
        onLaunch={handleLaunch}
        onReload={handleReload}
        isLoading={isLoading}
      />

      <div className="px-6 pt-4">
        <SessionInfo
          sessionId={sessionId}
          loginStatus={connectionStatus === "connected" ? "logged-in" : "logged-out"}
          duration={sessionDuration}
          onReload={handleReloadSession}
          onClearCookies={handleClearCookies}
          onForceLogout={handleForceLogout}
        />
      </div>

      {consoleOpen && (
        <div className="px-6 pt-4">
          <DeveloperConsole
            logs={logs}
            onClearLogs={handleClearLogs}
            isOpen={consoleOpen}
          />
        </div>
      )}

      <div className="flex-1 overflow-hidden p-6 pt-4">
        <div className="h-full rounded-lg overflow-hidden border bg-card">
          <ProxyFrame
            url={currentUrl}
            onLoad={handleFrameLoad}
            onError={handleFrameError}
          />
        </div>
      </div>

      <SettingsPanel
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSave={handleSaveSettings}
        onReset={handleResetSettings}
      />
    </div>
  );
}

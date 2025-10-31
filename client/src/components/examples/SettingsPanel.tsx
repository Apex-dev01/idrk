import { useState } from "react";
import SettingsPanel, { ProxySettings } from "../SettingsPanel";
import { Button } from "@/components/ui/button";

const defaultSettings: ProxySettings = {
  targetUrl: "https://play.geforcenow.com",
  enableRewriting: true,
  enableServiceWorker: true,
  enableWebSocketRelay: true,
  debugLevel: "info",
  sessionPersistence: true,
};

export default function SettingsPanelExample() {
  const [isOpen, setIsOpen] = useState(true);
  const [settings, setSettings] = useState(defaultSettings);

  return (
    <div className="p-6">
      <Button onClick={() => setIsOpen(true)}>Open Settings</Button>
      <SettingsPanel
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        settings={settings}
        onSave={(newSettings) => {
          setSettings(newSettings);
          console.log("Settings saved:", newSettings);
        }}
        onReset={() => {
          setSettings(defaultSettings);
          console.log("Settings reset to defaults");
        }}
      />
    </div>
  );
}

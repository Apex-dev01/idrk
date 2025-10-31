import ControlPanel from "../ControlPanel";

export default function ControlPanelExample() {
  return (
    <ControlPanel
      defaultUrl="https://play.geforcenow.com"
      onLaunch={(url) => console.log("Launch:", url)}
      onReload={() => console.log("Reload")}
      isLoading={false}
    />
  );
}

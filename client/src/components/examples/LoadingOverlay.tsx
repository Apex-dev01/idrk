import LoadingOverlay from "../LoadingOverlay";

export default function LoadingOverlayExample() {
  return (
    <div className="relative h-96 bg-muted/20">
      <LoadingOverlay message="Connecting to GeForce NOW..." progress={65} />
    </div>
  );
}

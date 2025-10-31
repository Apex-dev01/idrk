import ProxyFrame from "../ProxyFrame";

export default function ProxyFrameExample() {
  return (
    <div className="h-screen">
      <ProxyFrame
        url="https://example.com"
        onLoad={() => console.log("Frame loaded")}
        onError={(error) => console.error("Frame error:", error)}
      />
    </div>
  );
}

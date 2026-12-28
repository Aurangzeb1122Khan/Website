import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "linear-gradient(135deg, #1f4fd8 0%, #5b3fd1 100%)",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
          fontSize: 82,
          fontWeight: 800,
          letterSpacing: "-0.04em",
          borderRadius: 40,
        }}
      >
        AZ
      </div>
    ),
    { ...size }
  );
}

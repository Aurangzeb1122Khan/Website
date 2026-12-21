import { ImageResponse } from "next/og"

export const alt = "Aurang Zeb — BS Artificial Intelligence"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#12151c",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        }}
      >
        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            letterSpacing: "-0.02em",
          }}
        >
          Aurang Zeb
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 36,
            color: "#1f4fd8",
          }}
        >
          BS Artificial Intelligence
        </div>
      </div>
    ),
    { ...size }
  )
}

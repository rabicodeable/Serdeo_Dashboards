import { ImageResponse } from "next/og"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

/** iPhones need a PNG. It is drawn from the same mark as icon.svg. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f766e",
      }}
    >
      <svg viewBox="0 0 32 32" width="150" height="150">
        <path
          d="M21 11.5c-.9-1.6-2.7-2.5-5-2.5-2.9 0-5 1.4-5 3.6 0 4.9 10.2 2 10.2 7 0 2.2-2.2 3.6-5.2 3.6-2.5 0-4.5-1-5.3-2.8"
          fill="none"
          stroke="#fff"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    </div>,
    size,
  )
}

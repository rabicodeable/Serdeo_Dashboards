const line = (d: string, colour: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round"/>`

const tiles = [40, 80, 120, 160]
  .map((y) => `M0 ${y}H320`)
  .concat([40, 80, 120, 160, 200, 240, 280].map((x) => `M${x} 0V190`))
  .join("")

const pipe = "M160 44V120a26 26 0 0 0 52 0V104H330"

const sink = (fixed: boolean) =>
  `<rect width="320" height="190" fill="#dbe3e6"/>${line(tiles, "#c3ced3", 1)}<rect y="190" width="320" height="50" fill="#a98b6d"/><path d="M70 0h180l-22 44H92z" fill="#f7f9fa" stroke="#b3c0c6" stroke-width="2"/>` +
  (fixed
    ? line(pipe, "#9fb0b8", 25) +
      line(pipe, "#eef2f4", 21) +
      line("M150 70h20M150 100h20M240 95v18", "#0d9488", 7)
    : line(pipe, "#8d6a4c", 22) +
      line("M150 92l20 9M206 130l12 11", "#4a3322", 5) +
      `<path d="M186 156q-9 15 0 19 9-4 0-19" fill="#3f8fb8"/><ellipse cx="186" cy="212" rx="72" ry="12" fill="#6fb3d4"/>`)

const cooler = (fixed: boolean) =>
  `<rect width="320" height="240" fill="${fixed ? "#dfe8ec" : "#d5d6d0"}"/><rect x="50" y="60" width="220" height="92" rx="12" fill="${fixed ? "#fff" : "#d9d4c5"}" stroke="#9aa7ad" stroke-width="2"/>` +
  [0, 1, 2, 3, 4]
    .map((row) =>
      line(
        `M68 ${82 + row * 11}H252`,
        fixed ? "#cfdade" : "#857b62",
        fixed ? 3 : 6,
      ),
    )
    .join("") +
  (fixed
    ? [90, 160, 230]
        .map((x) => line(`M${x} 166q-12 14 0 28t0 28`, "#60a5c8", 5))
        .join("")
    : `<ellipse cx="160" cy="216" rx="70" ry="8" fill="#b9b39f"/>`)

export const drawPhoto = (trade: string, fixed: boolean, close: boolean) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="960" viewBox="${close ? "90 50 180 135" : "0 0 320 240"}">${(trade === "hvac" ? cooler : sink)(fixed)}</svg>`

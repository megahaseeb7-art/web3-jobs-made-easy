import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Web3 Jobs made easy by Haseeb";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const [heavy, medium] = await Promise.all([
    readFile(join(process.cwd(), "assets/bricolage-grotesque-latin-800-normal.woff")),
    readFile(join(process.cwd(), "assets/bricolage-grotesque-latin-500-normal.woff")),
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#17123A",
          backgroundImage: "radial-gradient(circle at 92% 8%, rgba(255,79,216,0.35), rgba(23,18,58,0) 45%)",
          color: "#F3F0FF",
          fontFamily: "Bricolage",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 30, color: "#B4ADE0" }}>
          <div style={{ width: 16, height: 16, borderRadius: 999, background: "#5CF2B5" }} />
          Web3 Jobs made easy by Haseeb
        </div>
        <div style={{ display: "flex", fontSize: 92, fontWeight: 800, lineHeight: 0.98, letterSpacing: -2, maxWidth: 1000 }}>
          One tab for every Web3 collab, KOL and marketing job.
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 28 }}>
          {["Live roles", "Early-project radar", "Cold DM playbook"].map((t) => (
            <div
              key={t}
              style={{ display: "flex", padding: "10px 22px", borderRadius: 999, border: "2px solid #3A3172", color: "#F3F0FF" }}
            >
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Bricolage", data: heavy, weight: 800, style: "normal" },
        { name: "Bricolage", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}

import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const alt = SITE.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0b0b0c",
          color: "#ededea",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#6b6b66", letterSpacing: 3 }}>
          <span>RAF/00 — INDEX</span>
          <span>PONTIANAK {SITE.coordinates}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 148, fontWeight: 800, lineHeight: 0.86, letterSpacing: -8 }}>RIO AJI</div>
          <div style={{ display: "flex", fontSize: 148, fontWeight: 800, lineHeight: 0.86, letterSpacing: -8, paddingLeft: 260 }}>
            FEBRIAN<span style={{ color: "#c6f432" }}>.</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ height: 2, width: "100%", background: "rgba(255,255,255,0.14)", display: "flex" }}>
            <div style={{ width: "22%", background: "#c6f432" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30 }}>
            <span>Building Digital Experiences Through Code &amp; Systems.</span>
            <span style={{ color: "#c6f432", fontSize: 22, letterSpacing: 3 }}>0°00′ EQUATOR</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}

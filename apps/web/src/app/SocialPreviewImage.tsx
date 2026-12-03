import LunarRover from "@/components/fleet/LunarRover";

export default function SocialPreviewImage({ esaLogoHref }: { esaLogoHref?: string }) {
  return (
    <div
      style={{
        alignItems: "center",
        background: "linear-gradient(135deg, #080d25 0%, #121c43 65%, #25345c 100%)",
        color: "#f7f8ff",
        display: "flex",
        height: "100%",
        justifyContent: "space-between",
        overflow: "hidden",
        padding: "48px 72px",
        position: "relative",
        width: "100%",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", maxWidth: 610, zIndex: 1 }}>
        <div style={{ color: "#ffb800", fontFamily: "monospace", fontSize: 24, letterSpacing: 8 }}>
          FURBALL FRENZY
        </div>
        <div style={{ fontSize: 68, fontWeight: 900, lineHeight: 1.02, marginTop: 18 }}>
          Mission Control
        </div>
        <div style={{ color: "#ced7f4", fontSize: 28, lineHeight: 1.35, marginTop: 24 }}>
          Two Polish elephants and their lunar rover crew are ready to roll.
        </div>
        <div style={{ color: "#8cbdf4", fontFamily: "monospace", fontSize: 17, letterSpacing: 4, marginTop: 32 }}>
          A SPACE MISSION DESIGN GAME
        </div>
      </div>
      <div
        style={{
          alignItems: "center",
          background: "radial-gradient(ellipse at 50% 80%, #384c77 0%, #18254d 65%, #111a39 100%)",
          border: "2px solid rgba(255,255,255,.22)",
          borderRadius: 34,
          display: "flex",
          height: 550,
          justifyContent: "center",
          overflow: "hidden",
          width: 390,
        }}
      >
        <LunarRover className="" style={{ height: 540, width: 250 }} esaLogoHref={esaLogoHref} />
      </div>
    </div>
  );
}

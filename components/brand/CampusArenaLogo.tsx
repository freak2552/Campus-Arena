import type { CSSProperties } from "react";

type CampusArenaLogoProps = {
  // Pick the colour version by file name, e.g. "/brand/campus-arena-logo-admin.svg"
  src?: string;
  className?: string;
  style?: CSSProperties;
};

// Reusable Campus Arena logo. Add one SVG per portal (admin, student, teacher).
export default function CampusArenaLogo({
  src = "/brand/campus-arena-logo-admin.svg",
  className = "",
  style,
}: CampusArenaLogoProps) {
  return (
    <img
      src={src}
      alt="Campus Arena"
      className={className}
      style={style}
      draggable={false}
    />
  );
}

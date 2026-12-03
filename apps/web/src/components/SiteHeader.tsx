"use client";

import { usePathname } from "next/navigation";
import GamePageNav from "@/components/GamePageNav";
import MissionNav from "@/components/MissionNav";

/** Keep the main page's binder navigation and use the shared game navigation everywhere else. */
export default function SiteHeader() {
  const pathname = usePathname();

  return <header>{pathname === "/" ? <MissionNav /> : <GamePageNav />}</header>;
}

"use client";

import { useEffect } from "react";
import { markNewsSeen } from "@/lib/releases";

export default function MarkNewsSeen() {
  useEffect(() => markNewsSeen(), []);
  return null;
}

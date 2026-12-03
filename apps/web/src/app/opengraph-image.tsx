import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import SocialPreviewImage from "./SocialPreviewImage";

export const alt = "The Polish elephants with their ESA-marked lunar rover and flags";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const esaLogoData = await readFile(join(process.cwd(), "public/images/esa-logo.svg"), "base64");
const esaLogoHref = `data:image/svg+xml;base64,${esaLogoData}`;

export default function OpenGraphImage() {
  return new ImageResponse(<SocialPreviewImage esaLogoHref={esaLogoHref} />, size);
}

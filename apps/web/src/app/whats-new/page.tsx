import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import MarkNewsSeen from "@/components/MarkNewsSeen";
import { releases } from "@/lib/releases";

export const metadata: Metadata = { title: "What's new | Furball Frenzy: Mission Control" };

export default function WhatsNewPage() {
  return (
    <LegalPage title="What's new" updated={releases[0].date}>
      <MarkNewsSeen />
      {releases.map((release) => (
        <section key={release.id}>
          <h2>{release.title}</h2>
          <p>{release.detail}</p>
        </section>
      ))}
    </LegalPage>
  );
}

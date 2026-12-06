import { getOctoberLessons } from "@/lib/october";
import HeroSection from "@/components/home/HeroSection";
import TickerSection from "@/components/home/TickerSection";
import BentoTiles from "@/components/home/BentoTiles";
import ManifestoSection from "@/components/home/ManifestoSection";
import ScamStorySection from "@/components/home/ScamStorySection";
import SimSwapTimeline from "@/components/home/SimSwapTimeline";
import AudienceSection from "@/components/home/AudienceSection";
import PasswordLab from "@/components/home/PasswordLab";
import PhishingDrill from "@/components/home/PhishingDrill";
import ProgrammeSection from "@/components/home/ProgrammeSection";
import GlossarySection from "@/components/home/GlossarySection";
import TrustSection from "@/components/home/TrustSection";
import JoinSection from "@/components/home/JoinSection";
import HomeMotionController from "@/components/home/HomeMotionController";

export default function Home() {
  const lessons = getOctoberLessons();

  return (
    <>
      <HeroSection />
      <TickerSection />
      <BentoTiles />
      <ManifestoSection />
      <ScamStorySection />
      <SimSwapTimeline />
      <AudienceSection />
      <PasswordLab />
      <PhishingDrill />
      <ProgrammeSection lessons={lessons} />
      <GlossarySection />
      <TrustSection />
      <JoinSection />
      <HomeMotionController />
    </>
  );
}
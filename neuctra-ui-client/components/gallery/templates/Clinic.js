"use client";

import { useState } from "react";
import { Figtree } from "next/font/google";
import ClinicHeader from "../blocks/ClinicHeader";
import VideoHero from "../blocks/VideoHero";
import ReasonPicker from "../blocks/ReasonPicker";
import PhotoInfoCards from "../blocks/PhotoInfoCards";
import TreatmentGrid from "../blocks/TreatmentGrid";
import VisitMinutes from "../blocks/VisitMinutes";
import StoryPhotos from "../blocks/StoryPhotos";
import ToothMap from "../blocks/ToothMap";
import DentistCards from "../blocks/DentistCards";
import ComfortCard from "../blocks/ComfortCard";
import RoomTour from "../blocks/RoomTour";
import BrushTimer from "../blocks/BrushTimer";
import FeeTabs from "../blocks/FeeTabs";
import VisitBooking from "../blocks/VisitBooking";
import FindUsMap from "../blocks/FindUsMap";
import FaqPhoto from "../blocks/FaqPhoto";
import SmileCta from "../blocks/SmileCta";
import ClinicFooter from "../blocks/ClinicFooter";

const figtree = Figtree({ subsets: ["latin"], display: "swap", preload: false });

// The clinic's own colours. Set on the page and not on a wrapper, so the menu and the calendar, which open outside it, follow too.
const THEME = `
html:root { --primary: #0b7a70; --primary-foreground: #ffffff; --background: #ffffff; --foreground: #0c2f2d; --secondary: #3d5957; --muted: #ecf5f3; --muted-foreground: #4b6664; --card: #ffffff; --card-foreground: #0c2f2d; --border: #d3e5e2; }
html.dark:root { --primary: #0c8177; --primary-foreground: #ffffff; --background: #061413; --foreground: #e3f4f1; --secondary: #b3cbc8; --muted: #0f2624; --muted-foreground: #9db8b5; --card: #0b1d1b; --card-foreground: #e3f4f1; --border: #1d3f3b; }
html.dark .text-primary:not(.bg-primary-foreground) { color: #5fd9c9; }
html body { font-family: ${figtree.style.fontFamily}; }`;

export default function Clinic() {
  const [reason, setReason] = useState(); // chosen at the top of the page, filled in at the booking form
  return (
    <div className="bg-background">
      <style>{THEME}</style>
      <ClinicHeader />
      <main id="top">
        <VideoHero />
        <ReasonPicker onPick={setReason} />
        <PhotoInfoCards />
        <TreatmentGrid />
        <VisitMinutes />
        <StoryPhotos />
        <ToothMap />
        <DentistCards />
        <ComfortCard />
        <RoomTour />
        <BrushTimer />
        <FeeTabs />
        <VisitBooking key={reason} reason={reason} />
        <FindUsMap />
        <FaqPhoto />
        <SmileCta />
      </main>
      <ClinicFooter />
    </div>
  );
}

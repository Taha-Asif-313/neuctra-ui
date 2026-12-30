"use client";

import { Familjen_Grotesk } from "next/font/google";
import ProgressHeader from "../blocks/ProgressHeader";
import YearHero from "../blocks/YearHero";
import ScrollWords from "../blocks/ScrollWords";
import JoinedPhoto from "../blocks/JoinedPhoto";
import StackedProjects from "../blocks/StackedProjects";
import MakeBento from "../blocks/MakeBento";
import MarkMaker from "../blocks/MarkMaker";
import DrawnPath from "../blocks/DrawnPath";
import SketchReveal from "../blocks/SketchReveal";
import DriftGallery from "../blocks/DriftGallery";
import ScopePicker from "../blocks/ScopePicker";
import RiseCards from "../blocks/RiseCards";
import LargeQuestions from "../blocks/LargeQuestions";
import BriefSentence from "../blocks/BriefSentence";
import OpeningCta from "../blocks/OpeningCta";
import RisingFooter from "../blocks/RisingFooter";

const familjen = Familjen_Grotesk({ subsets: ["latin"], display: "swap", preload: false });

// The studio's own colours. Set on the page and not on a wrapper, so the phone menu, which opens outside it, follows too.
const THEME = `
html:root { --primary: #c2255c; --primary-foreground: #ffffff; --background: #ffffff; --foreground: #240f18; --secondary: #5c4650; --muted: #f6eff2; --muted-foreground: #6b545e; --card: #ffffff; --card-foreground: #240f18; --border: #e6d6dc; }
html.dark:root { --primary: #d72c68; --primary-foreground: #ffffff; --background: #140a0e; --foreground: #f8ebf0; --secondary: #cfb8c1; --muted: #26161c; --muted-foreground: #bda5af; --card: #1d1015; --card-foreground: #f8ebf0; --border: #43282f; }
html.dark .text-primary:not(.bg-primary-foreground) { color: #ff7aa8; }
html body { font-family: ${familjen.style.fontFamily}; }`;

export default function Studio() {
  return (
    <div id="top" className="bg-background pt-3 selection:bg-primary selection:text-primary-foreground">
      <style>{THEME}</style>
      <ProgressHeader />
      <main>
        <YearHero />
        <ScrollWords />
        <JoinedPhoto />
        <StackedProjects />
        <MakeBento />
        <MarkMaker />
        <DrawnPath />
        <SketchReveal />
        <DriftGallery />
        <ScopePicker />
        <RiseCards />
        <LargeQuestions />
        <BriefSentence />
        <OpeningCta />
      </main>
      <RisingFooter />
    </div>
  );
}

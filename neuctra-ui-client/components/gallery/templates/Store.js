"use client";

import { Outfit } from "next/font/google";
import BatteryDay from "../blocks/BatteryDay";
import BundleBuilder from "../blocks/BundleBuilder";
import CategoryTiles from "../blocks/CategoryTiles";
import CompareTwo from "../blocks/CompareTwo";
import DeskPins from "../blocks/DeskPins";
import FrankNotes from "../blocks/FrankNotes";
import GiftFinder from "../blocks/GiftFinder";
import PlugFooter from "../blocks/PlugFooter";
import ProductShelf from "../blocks/ProductShelf";
import QuietSwitch from "../blocks/QuietSwitch";
import RepairBench from "../blocks/RepairBench";
import ShopShell from "../blocks/ShopShell";
import SizeCheck from "../blocks/SizeCheck";
import StageHero from "../blocks/StageHero";
import TopicFaq from "../blocks/TopicFaq";
import TradeIn from "../blocks/TradeIn";
import TryCta from "../blocks/TryCta";

const outfit = Outfit({ subsets: ["latin"], display: "swap", preload: false });

// The shop's own colours. Yellow is only ever a surface, never text on white. Set on the page and not on a wrapper, so the drawers follow too.
const THEME = `
html:root { --primary: #ffd11a; --primary-foreground: #15130a; --background: #ffffff; --foreground: #15130a; --secondary: #55524a; --muted: #f0f0ed; --muted-foreground: #5f5c53; --card: #ffffff; --card-foreground: #15130a; --border: #d9d8d2; }
html.dark:root { --background: #100f0b; --foreground: #f6f4ec; --secondary: #c2beb1; --muted: #211f19; --muted-foreground: #aeaa9c; --card: #191813; --card-foreground: #f6f4ec; --border: #3a372e; }
html body { font-family: ${outfit.style.fontFamily}; }
@media (prefers-reduced-motion: no-preference) { html:root { scroll-behavior: smooth; } }`;

export default function Store() {
  return (
    <div id="top" className="bg-background selection:bg-primary selection:text-primary-foreground">
      <style>{THEME}</style>
      <ShopShell />
      <main>
        <StageHero />
        <CategoryTiles />
        <ProductShelf />
        <QuietSwitch />
        <CompareTwo />
        <DeskPins />
        <BatteryDay />
        <SizeCheck />
        <TradeIn />
        <FrankNotes />
        <BundleBuilder />
        <GiftFinder />
        <RepairBench />
        <TopicFaq />
        <TryCta />
      </main>
      <PlugFooter />
    </div>
  );
}

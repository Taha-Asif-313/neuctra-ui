import ProgressHeader from "./blocks/ProgressHeader";
import YearHero from "./blocks/YearHero";

/** The gallery shows the header above a page, because a bar alone says little. */
export default function ProgressHeaderDemo() {
  return <div className="pt-3"><ProgressHeader /><YearHero /></div>;
}

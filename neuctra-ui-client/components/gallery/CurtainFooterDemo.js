import CurtainFooter from "./blocks/CurtainFooter";
import HeaderStage from "./HeaderStage";

/** The gallery puts a page above it, because the footer appears from underneath one. */
export default function CurtainFooterDemo() {
  return <><HeaderStage title="Cloth dyed with plants" photo="paper-swatches" /><CurtainFooter /></>;
}

import ShopShell from "./blocks/ShopShell";
import StageHero from "./blocks/StageHero";
import ProductShelf from "./blocks/ProductShelf";

/** The gallery shows the sidebar beside a page, because it moves the page over and fills from it. */
export default function ShopShellDemo() {
  return <div id="top"><ShopShell /><main><StageHero /><ProductShelf /></main></div>;
}

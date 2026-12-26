import NavMenu from "./blocks/NavMenu";

/** The gallery shows the menu open, with room for its panel; on a real page it starts closed. */
export default function NavMenuDemo() {
  return <div className="min-h-[26rem]"><NavMenu defaultOpen /></div>;
}

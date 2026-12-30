"use client";

import { useState } from "react";
import { Button } from "@neuctra/ui";
import CheckoutHeader from "./blocks/CheckoutHeader";
import HeaderStage from "./HeaderStage";

/** In a shop the form moves the steps on; here one button stands in for it. */
export default function CheckoutHeaderDemo() {
  const [at, setAt] = useState(1);
  return (
    <HeaderStage title="Where should it go?" photo="box-open">
      <CheckoutHeader at={at} onStep={setAt} />
      <div className="mx-auto flex max-w-7xl justify-end px-4 py-4 sm:px-6"><Button size="lg" onClick={() => setAt((at + 1) % 4)}>{at === 3 ? "Start again" : "Next step"}</Button></div>
    </HeaderStage>
  );
}

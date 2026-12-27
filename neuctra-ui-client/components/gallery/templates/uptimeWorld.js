"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useMotionStill } from "@/components/patterns/MotionPreference";
import { REGIONS, SITE } from "./uptimeContent";

// Land as a grid of dots, one hex number per row, made from Natural Earth (public domain).
const LAND = ["2a807ff80000180fc0c00", "1fa781fe00000447ffc600", "fffd4f60fe001f81dfffffff", "fffffe78e0c0777fffffffff", "fffff040c000efffffffffec", "207ff078000067fffffff820", "3ffefc000c1ffffffff060", "1ffffe0005fffffffff800", "ffff10007fffffffff800", "fffe000035c7ffffff600", "fffc0000cabffffffc400", "fff80000b83ffffff4800", "3ff00000fc0ffffff2000", "3f100001fffffffff0000", "e000003ffff9fffe0000", "6080007fff7e7efc0000", "7cf0003fffbc3cf80000", "e00007ffff010700000", "200003fffd010100000", "fc001ffff008000000", "7f00007fe000620000", "ff00007fc0002f8000", "ffe0007f8000375c00", "fff8003f8000180600", "fff0003f8000000000", "7fe0003f8000007000", "3fe0007fb00000fe01", "1fe0003f300003ff00", "1f80003f200003ff80", "3f80001e000003ff80", "3f00001c000003df80", "3c0000000000000702", "380000000000000002"];
const COLUMNS = 97;
const DOTS = LAND.map((row, y) => [...BigInt(`0x${row}`).toString(2).padStart(COLUMNS, "0")].map((dot, x) => (dot === "1" ? `M${x * 10 + 5} ${y * 10 + 5}h0` : "")).join("")).join("");

const place = ({ lon, lat }) => [Math.round(((lon + 168) / 3.6) * 10 + 5), Math.round(((76 - lat) / 3.6) * 10 + 5)];
const [siteX, siteY] = place(SITE);
const ROUTES = REGIONS.map((region) => {
  const [x, y] = place(region);
  return { ...region, x, y, path: `M${x} ${y}Q${(x + siteX) / 2} ${Math.min(y, siteY) - 60} ${siteX} ${siteY}` };
});

/** The world, five regions and your site. `failed` holds the ids of regions that cannot reach it. */
export default function World({ failed = [], label, names = true, className = "" }) {
  const ref = useRef(null);
  const still = useMotionStill();
  const moving = useInView(ref) && !still;
  const down = failed.length > 1;
  return (
    <svg ref={ref} viewBox="0 0 970 335" role="img" aria-label={label} className={`w-full overflow-visible ${className}`}>
      <path d={DOTS} fill="none" stroke="currentColor" strokeWidth="4.6" strokeLinecap="round" opacity=".28" />
      {ROUTES.map(({ id, name, x, y, path }, index) => {
        const bad = failed.includes(id);
        const tone = bad ? "var(--alarm)" : "var(--signal)";
        return (
          <g key={id} style={{ color: tone }} className="transition-colors duration-500">
            <path d={path} fill="none" stroke="currentColor" strokeWidth="2" opacity=".45" strokeDasharray={bad ? "5 8" : undefined} />
            {moving && <motion.path key={String(bad)} d={path} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" initial={{ pathLength: 0.12, pathOffset: 0 }} animate={{ pathOffset: bad ? [0, 0.7] : [0, 0.88], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.9, repeat: Infinity, repeatDelay: 0.7, delay: index * 0.38, ease: "easeInOut" }} />}
            <circle cx={x} cy={y} r="9" fill="currentColor" />
            {names && <text x={x} y={y + 32} textAnchor="middle" className="fill-white text-[19px] font-semibold max-sm:text-[26px]">{name}</text>}
          </g>
        );
      })}
      <g style={{ color: down ? "var(--alarm)" : "var(--signal)" }}>
        {moving && <motion.circle key={String(down)} cx={siteX} cy={siteY} fill="none" stroke="currentColor" strokeWidth="3" initial={{ r: 14, opacity: 1 }} animate={{ r: 48, opacity: 0 }} transition={{ duration: down ? 0.9 : 2.2, repeat: Infinity, ease: "easeOut" }} />}
        <circle cx={siteX} cy={siteY} r="16" className="fill-white" /><circle cx={siteX} cy={siteY} r="9" fill="currentColor" className="transition-colors duration-500" />
      </g>
    </svg>
  );
}

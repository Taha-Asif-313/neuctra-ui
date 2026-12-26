"use client";

import { useEffect, useRef } from "react";
import { useInView } from "framer-motion";
import { countAxis } from "@/lib/usage";
import { useLiteEffects } from "@/lib/use-lite-effects";
import { useIsDark } from "@/lib/use-theme-color";

const HEIGHT = 200;

/**
 * One series of counts, drawn by ApexCharts. The library loads only when a chart scrolls into view.
 * Pinned to ApexCharts 4: version 5 and later are no longer under the MIT licence.
 */
export default function Chart({ name, points, type = "area" }) {
  const box = useRef(null);
  const inView = useInView(box, { once: true, margin: "200px" });
  const still = useLiteEffects();
  const isDark = useIsDark();

  useEffect(() => {
    if (!inView) return;
    let chart;
    let gone = false;
    const token = (key) => getComputedStyle(document.documentElement).getPropertyValue(key).trim();
    const text = { colors: token("--secondary"), fontSize: "11px" };
    const { top, ticks } = countAxis(Math.max(...points.map(({ value }) => value)));

    import("apexcharts")
      .then(({ default: ApexCharts }) => {
        if (gone) return;
        chart = new ApexCharts(box.current, {
          chart: { type, height: HEIGHT, fontFamily: "inherit", background: "transparent", toolbar: { show: false }, zoom: { enabled: false }, animations: { enabled: !still, speed: 600 } },
          theme: { mode: isDark ? "dark" : "light" },
          colors: [token("--primary")],
          series: [{ name, data: points.map(({ value }) => value) }],
          stroke: type === "area" ? { curve: "monotoneCubic", width: 2, lineCap: "round" } : { width: 0 },
          fill: type === "area" ? { type: "gradient", gradient: { opacityFrom: 0.35, opacityTo: 0, stops: [0, 100] } } : { type: "solid" },
          plotOptions: { bar: { columnWidth: "22%", borderRadius: 4, borderRadiusApplication: "end" } },
          markers: { size: 0, strokeColors: token("--background"), strokeWidth: 2, hover: { size: 5 } },
          dataLabels: { enabled: false },
          grid: { borderColor: token("--border"), padding: { left: 8, right: 8, top: -16, bottom: -8 } },
          xaxis: { categories: points.map(({ label }) => label), tickAmount: Math.min(box.current.clientWidth < 400 ? 3 : 5, points.length - 1), tickPlacement: "on", labels: { style: text, rotate: 0, hideOverlappingLabels: true }, axisBorder: { show: false }, axisTicks: { show: false }, tooltip: { enabled: false } },
          yaxis: { min: 0, max: top, tickAmount: ticks, labels: { style: text, formatter: (value) => value.toLocaleString() } },
          tooltip: { theme: isDark ? "dark" : "light", style: { fontSize: "12px" } },
        });
        return chart.render();
      })
      // The numbers stay readable in the card and its table when the chart file fails to load.
      .catch(() => {});

    return () => {
      gone = true;
      chart?.destroy();
    };
  }, [inView, name, points, type, still, isDark]);

  return (
    <>
      <div ref={box} aria-hidden="true" style={{ height: HEIGHT }} />
      <div className="sr-only">
        <table>
          <caption>{name}</caption>
          <tbody>
            {points.map(({ label, value }) => (
              <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

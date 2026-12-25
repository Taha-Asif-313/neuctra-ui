"use client";

import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, DollarSign, MousePointerClick, X } from "lucide-react";
import {
  Badge,
  Button,
  Checkbox,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Progress,
  Slider,
  Stat,
  Table,
  TBody,
  TD,
  TH,
  THead,
  toast,
  TRow,
} from "@neuctra/ui";
import { useMotionStill } from "@/components/patterns/MotionPreference";
import CopyCommand from "./CopyCommand";
import { useScrub } from "./useScrub";

const OFFSET = ["start start", "end start"];
const TILT_SPRING = { stiffness: 140, damping: 20, mass: 0.6 };
const TOUR_STEP_MS = 2200;

// Image size, for the aspect ratio. Hotspot positions are percentages of it.
const IMAGE = { src: "/assets/product-dashboard-3d-1600.webp", width: 1672, height: 941 };

const HOTSPOTS = [
  {
    id: "stat",
    name: "Stat",
    x: 52,
    y: 45.7,
    href: "/docs/stat",
    blurb: "Key numbers with a trend. Switch the period.",
    Demo: StatDemo,
  },
  {
    id: "switch",
    name: "Switch",
    x: 30.5,
    y: 26.6,
    href: "/docs/checkbox#modes",
    blurb: "An accessible on/off setting.",
    Demo: SwitchDemo,
  },
  {
    id: "table",
    name: "Table",
    x: 18.5,
    y: 42.5,
    href: "/docs/table",
    blurb: "Rows of data with status badges.",
    Demo: TableDemo,
  },
  {
    id: "modal",
    name: "Modal",
    x: 71.2,
    y: 19.7,
    href: "/docs/modal",
    blurb: "A dialog that keeps keyboard focus inside.",
    Demo: ModalDemo,
  },
  {
    id: "progress",
    name: "Progress",
    x: 89.7,
    y: 46.8,
    href: "/docs/progress",
    blurb: "Show how far along a task is.",
    Demo: ProgressDemo,
  },
  {
    id: "toast",
    name: "Toast",
    x: 92.1,
    y: 68.5,
    href: "/docs/alert",
    blurb: "A notification from one line of code.",
    Demo: ToastDemo,
  },
  {
    id: "slider",
    name: "Slider",
    x: 49.6,
    y: 79.7,
    href: "/docs/slider",
    blurb: "Pick a value by dragging or with arrow keys.",
    Demo: SliderDemo,
  },
];

const WIDE_QUERY = "(min-width: 640px)";
const subscribeWide = (listener) => {
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
};
const readWide = () => window.matchMedia(WIDE_QUERY).matches;

export default function ProductHero() {
  return (
    <section id="assemble" className="relative z-10 overflow-x-clip">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-28 sm:px-6 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-8 lg:px-8 lg:pb-20 lg:pt-24">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Free, open-source React UI library
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl xl:text-6xl">
            Build products from parts that{" "}
            <span className="text-primary">already fit.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-secondary sm:text-lg">
            Think LEGO for websites. Neuctra UI gives you ready-made React
            components, one-command setup, and an AI connection that works from
            the real docs.
          </p>

          <div className="mt-7 flex max-w-xl flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/docs"
              className="flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors duration-200 hover:bg-primary/90"
            >
              Get started <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <CopyCommand
              command="npx @neuctra/ui-cli@latest init"
              className="w-full sm:max-w-sm"
            />
          </div>

          <p className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
            <MousePointerClick size={15} aria-hidden="true" className="shrink-0 text-primary" />
            Hover or tap a glowing dot to try the real component.
          </p>
        </div>

        <HeroScene />
      </div>
    </section>
  );
}

/**
 * The 3D product picture with live hotspots. The scene tilts toward a mouse
 * pointer and drifts with the scroll; each hotspot opens a card holding a
 * real @neuctra/ui component. Until someone interacts, the hotspots light up
 * in turn so they are easy to notice.
 */
function HeroScene() {
  const wrapperRef = useRef(null);
  const hotspotRefs = useRef({});
  const still = useMotionStill();
  const wide = useSyncExternalStore(subscribeWide, readWide, () => true);
  const { progress } = useScrub(wrapperRef, OFFSET);

  const [activeId, setActiveId] = useState(null);
  const [touched, setTouched] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-10, 10]), TILT_SPRING);
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [8, -8]), TILT_SPRING);
  const drift = useTransform(progress, [0, 1], [0, 90]);

  const active = HOTSPOTS.find((spot) => spot.id === activeId) ?? null;
  const touring = !still && !touched && !active;

  useEffect(() => {
    if (!touring) return undefined;
    const timer = setInterval(
      () => setTourIndex((index) => (index + 1) % HOTSPOTS.length),
      TOUR_STEP_MS,
    );
    return () => clearInterval(timer);
  }, [touring]);

  useEffect(() => {
    if (!activeId || dialogOpen) return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      const id = activeId;
      setActiveId(null);
      hotspotRefs.current[id]?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [activeId, dialogOpen]);

  // Hold the scene flat while a card is open, so sliders and buttons inside
  // it sit exactly where the pointer expects them.
  useEffect(() => {
    if (activeId) {
      pointerX.set(0);
      pointerY.set(0);
    }
  }, [activeId, pointerX, pointerY]);

  const open = (id) => {
    setTouched(true);
    setActiveId(id);
  };

  const handleMove = (event) => {
    if (event.pointerType === "mouse") setTouched(true);
    if (still || activeId || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - box.left) / box.width - 0.5);
    pointerY.set((event.clientY - box.top) / box.height - 0.5);
  };

  const handleLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  // A click on the picture itself, not on a hotspot or card, closes the card.
  const handleBackdropClick = (event) => {
    if (event.target.dataset.backdrop !== undefined) setActiveId(null);
  };

  return (
    <div ref={wrapperRef} className="relative mx-auto w-full max-w-2xl lg:max-w-none">
      <motion.div
        style={still ? undefined : { y: drift }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onClick={handleBackdropClick}
        className="relative [perspective:1400px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[12%] rounded-full bg-primary/20 blur-[90px]"
        />

        <motion.div
          data-reveal
          initial={{ opacity: 0, y: 30, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={still ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="relative"
        >
          <motion.div
            animate={still || activeId ? { y: 0 } : { y: [0, -10, 0] }}
            transition={
              still || activeId
                ? { duration: 0.3 }
                : { duration: 6, ease: "easeInOut", repeat: Infinity }
            }
            className="relative"
            style={{ aspectRatio: `${IMAGE.width} / ${IMAGE.height}` }}
          >
            <img
              src={IMAGE.src}
              alt="A 3D dashboard surrounded by floating interface components, with buttons to try each component."
              width={IMAGE.width}
              height={IMAGE.height}
              fetchPriority="high"
              decoding="async"
              draggable={false}
              data-backdrop=""
              className="absolute inset-0 h-full w-full select-none"
            />

            <div className="absolute inset-0" style={{ transform: "translateZ(50px)" }} data-backdrop="">
              {HOTSPOTS.map((spot, index) => (
                <Fragment key={spot.id}>
                  <Hotspot
                    spot={spot}
                    active={activeId === spot.id}
                    highlighted={touring && tourIndex === index}
                    buttonRef={(node) => {
                      hotspotRefs.current[spot.id] = node;
                    }}
                    onOpen={() => open(spot.id)}
                  />
                  <AnimatePresence>
                    {wide && activeId === spot.id && (
                      <HotspotCard
                        key={spot.id}
                        spot={spot}
                        anchored
                        openDialog={() => setDialogOpen(true)}
                        onClose={() => {
                          setActiveId(null);
                          hotspotRefs.current[spot.id]?.focus();
                        }}
                      />
                    )}
                  </AnimatePresence>
                </Fragment>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* On phones the card sits under the picture instead of beside a dot. */}
      <AnimatePresence mode="wait">
        {!wide && active && (
          <HotspotCard
            key={active.id}
            spot={active}
            openDialog={() => setDialogOpen(true)}
            onClose={() => {
              setActiveId(null);
              hotspotRefs.current[active.id]?.focus();
            }}
          />
        )}
      </AnimatePresence>

      {/* Outside the tilted scene: a transformed ancestor would trap the
          dialog's fixed positioning inside the picture. */}
      <PublishDialog isOpen={dialogOpen} onClose={() => setDialogOpen(false)} />

      <p className="relative mt-6 text-center text-xs text-muted-foreground">
        Illustration. The components in each card are real @neuctra/ui components.
      </p>
    </div>
  );
}

function Hotspot({ spot, active, highlighted, buttonRef, onOpen }) {
  const lit = active || highlighted;

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label={`Try the ${spot.name} component`}
      aria-expanded={active}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onOpen();
      }}
      onClick={onOpen}
      className="group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
    >
      <span
        className={`nx-pulse absolute inset-1.5 rounded-full border border-primary transition-opacity duration-300 ${
          lit ? "opacity-100" : "opacity-60"
        }`}
      />
      <span
        className={`relative h-3.5 w-3.5 rounded-full border-2 border-white/90 bg-primary shadow-[0_0_14px_3px] shadow-primary/70 transition-transform duration-300 group-hover:scale-125 ${
          lit ? "scale-125" : ""
        }`}
      />
      <AnimatePresence>
        {highlighted && (
          <motion.span
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute top-full mt-0.5 whitespace-nowrap rounded-full border border-primary/50 bg-background/90 px-2.5 py-0.5 text-[11px] font-semibold text-foreground"
          >
            {spot.name}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

function HotspotCard({ spot, anchored = false, onClose, openDialog }) {
  const { Demo } = spot;

  // Beside the dot on the side with more room, nudged up or down near the
  // top and bottom edges of the picture.
  const placement = anchored
    ? {
        position: "absolute",
        top: `${spot.y}%`,
        ...(spot.x > 55
          ? { right: `calc(${100 - spot.x}% + 1.5rem)` }
          : { left: `calc(${spot.x}% + 1.5rem)` }),
        translateY: spot.y < 30 ? "-15%" : spot.y > 70 ? "-85%" : "-50%",
      }
    : undefined;

  return (
    <motion.div
      role="group"
      aria-label={`${spot.name} component demo`}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.18 }}
      style={placement}
      className={`z-20 w-64 rounded-xl border border-border bg-card/95 p-4 text-left shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] backdrop-blur ${
        anchored ? "" : "relative mx-auto mt-4 w-full max-w-sm"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <p className="font-semibold text-foreground">{spot.name}</p>
          <Badge text="Live" variant="soft" size="sm" />
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-1.5 -mt-1.5 flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-1 text-xs leading-5 text-secondary">{spot.blurb}</p>

      <div className="mt-3 space-y-3">
        <Demo openDialog={openDialog} />
      </div>

      <Link
        href={spot.href}
        className="mt-3 inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-primary"
      >
        View docs <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </motion.div>
  );
}

/* ---------- Live demos, one per hotspot ---------- */

const PERIODS = {
  week: { value: "$12,480", trendValue: "+8.2%" },
  month: { value: "$45,231", trendValue: "+20.1%" },
};

function StatDemo() {
  const [period, setPeriod] = useState("month");

  return (
    <>
      <div className="flex gap-2">
        {Object.keys(PERIODS).map((key) => (
          <Button
            key={key}
            size="xs"
            variant={period === key ? undefined : "outline"}
            onClick={() => setPeriod(key)}
          >
            This {key}
          </Button>
        ))}
      </div>
      <Stat
        label="Revenue"
        value={PERIODS[period].value}
        icon={<DollarSign />}
        trend="up"
        trendValue={PERIODS[period].trendValue}
        className="p-3"
      />
    </>
  );
}

function SwitchDemo() {
  const [alerts, setAlerts] = useState(true);
  const [digest, setDigest] = useState(false);

  return (
    <>
      <Checkbox appearance="switch" mode="single" label="Email alerts" checked={alerts} onCheckedChange={setAlerts} />
      <Checkbox appearance="switch" mode="single" label="Weekly digest" checked={digest} onCheckedChange={setDigest} />
    </>
  );
}

function TableDemo() {
  const [cedarPaid, setCedarPaid] = useState(false);
  const rows = [
    { name: "Acme Studio", paid: true },
    { name: "Blue Harbor", paid: true },
    { name: "Cedar & Co", paid: cedarPaid },
  ];

  return (
    <>
      <Table dense hoverable={false} className="border-0 bg-transparent">
        <THead>
          <TRow>
            <TH>Customer</TH>
            <TH>Status</TH>
          </TRow>
        </THead>
        <TBody>
          {rows.map((row) => (
            <TRow key={row.name}>
              <TD>{row.name}</TD>
              <TD>
                <Badge
                  text={row.paid ? "Paid" : "Pending"}
                  variant={row.paid ? "soft" : "outline"}
                  size="sm"
                />
              </TD>
            </TRow>
          ))}
        </TBody>
      </Table>
      <Button size="xs" variant="outline" onClick={() => setCedarPaid((paid) => !paid)}>
        {cedarPaid ? "Undo" : "Mark Cedar & Co paid"}
      </Button>
    </>
  );
}

function ModalDemo({ openDialog }) {
  return (
    <Button size="sm" onClick={openDialog}>
      Open the dialog
    </Button>
  );
}

function PublishDialog({ isOpen, onClose }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalContent onClose={onClose}>
        <ModalHeader title="Publish changes?" onClose={onClose} />
        <ModalBody>
          <p className="text-sm text-secondary">
            This dialog is the real Modal component. Press Tab: focus stays inside.
          </p>
        </ModalBody>
        <ModalFooter>
          <Button size="sm" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={onClose}>
            Publish
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

function ProgressDemo() {
  const [value, setValue] = useState(40);

  return (
    <>
      <Progress value={value} showValue label="Upload progress" />
      <div className="flex gap-2">
        <Button size="xs" onClick={() => setValue((current) => Math.min(100, current + 15))}>
          Add 15%
        </Button>
        <Button size="xs" variant="outline" onClick={() => setValue(0)}>
          Reset
        </Button>
      </div>
    </>
  );
}

// The page's ToastProvider lives in LiveShowcase, which is always on the
// homepage, so `toast` works here without mounting a second provider.
function ToastDemo() {
  return (
    <Button size="sm" onClick={() => toast.success("Invoice sent to Acme Studio")}>
      Send a notification
    </Button>
  );
}

function SliderDemo() {
  return <Slider label="Team seats" defaultValue={40} showValue />;
}

"use client";

import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { ScanOverlay } from "@/components/ScanOverlay";
import {
  addScanToHistory,
  addScanPoints,
  getGoals,
  updateGoalProgress,
} from "@/lib/storage";

const PAGES = ["Bio / Stats", "Habitat", "Care & Specialties"] as const;

const swipeConfidenceThreshold = 120;

type PageId = 0 | 1 | 2;

type BioDexEntity = {
  id: string;
  kind: "animal" | "plant";
  species: {
    commonName: string;
    scientificName: string;
    classification: string;
    height: string;
    heightNote: string;
    length: string;
    lengthNote: string;
    weight: string;
    weightNote: string;
    lifespan: string;
    lifespanNote: string;
    traits: [string, string, string];
    status: {
      iucn: string;
      population: string;
      risks: string;
    };
  };
  habitat: {
    summary: string;
    biomes: string;
    regions: string;
    water: {
      type: string;
      typeNote: string;
      flow: string;
      clarity: string;
    };
    weather: {
      climate: string;
      tempRange: string;
      tempNote: string;
      snowIce: string;
    };
    time: {
      peakActivity: string;
      denning: string;
      homeRange: string;
    };
  };
  care: {
    notes: [string, string, string];
    diet: {
      primary: string;
      supplement: string;
      enrichment: string;
    };
    specialties: [string, string, string];
    session: {
      swimTime: string;
      enrichment: string;
      mood: string;
      notes: string;
    };
  };
};

const MOCK_ENTITIES: BioDexEntity[] = [
  {
    id: "river-otter",
    kind: "animal",
    species: {
      commonName: "River Otter",
      scientificName: "Lontra canadensis",
      classification: "Mammal · Semi‑aquatic",
      height: "30–45 cm",
      heightNote: "at shoulder",
      length: "90–130 cm",
      lengthNote: "nose to tail",
      weight: "5–14 kg",
      weightNote: "adult",
      lifespan: "8–12 yrs",
      lifespanNote: "wild",
      traits: [
        "Highly social, playful, and curious; thrives in small family groups.",
        "Excellent swimmer with streamlined body; spends significant time in water.",
        "Primarily crepuscular—most active during dawn and dusk windows.",
      ],
      status: {
        iucn: "Least Concern",
        population: "Stable · Recovering in some regions",
        risks: "Water pollution, habitat fragmentation, loss of wetland corridors.",
      },
    },
    habitat: {
      summary:
        "Found across North America, closely tied to healthy freshwater systems.",
      biomes: "Rivers, lakes, marshes, coastal estuaries",
      regions: "Canada · United States · Northern Mexico",
      water: {
        type: "Freshwater",
        typeNote: "low pollution",
        flow: "Slow rivers, side‑channels, calm coves",
        clarity:
          "Prefers clear to moderately turbid water with strong prey base.",
      },
      weather: {
        climate: "Temperate · Cool temperate",
        tempRange: "−20°C to 25°C",
        tempNote: "tolerant",
        snowIce:
          "Comfortable in snowy winters, uses ice holes and open leads to access water.",
      },
      time: {
        peakActivity: "Dawn · Dusk",
        denning: "Riverbank dens, hollow logs, or abandoned beaver lodges.",
        homeRange:
          "Follows linear waterways; range size varies with prey density and habitat complexity.",
      },
    },
    care: {
      notes: [
        "Provide deep pools for full‑body swimming, plus dry platforms for resting and grooming.",
        "Maintain high water quality with strong filtration and regular testing for contaminants.",
        "Ensure quiet, low‑stress zones away from constant human traffic during rest windows.",
      ],
      diet: {
        primary: "Fish (varied species)",
        supplement: "Crustaceans, mollusks, small mammals",
        enrichment:
          "Scatter‑fed prey, frozen fish blocks, puzzle feeders to simulate hunting.",
      },
      specialties: [
        "Water‑centric species with strong links between habitat quality and health.",
        "Semi‑aquatic mammals that bridge terrestrial and aquatic ecosystems.",
        "Behaviour‑rich species where play, hunting, and social bonds are key metrics.",
      ],
      session: {
        swimTime: "3.2 hrs",
        enrichment: "2 play sessions · 1 scent trail",
        mood: "Alert · Engaged",
        notes:
          "Strong appetite, frequent vocalizations, cooperative during health check.",
      },
    },
  },
  {
    id: "coastal-fern",
    kind: "plant",
    species: {
      commonName: "Coastal Sword Fern",
      scientificName: "Polystichum munitum",
      classification: "Plant · Evergreen fern",
      height: "40–120 cm",
      heightNote: "frond length",
      length: "60–150 cm",
      lengthNote: "clump diameter",
      weight: "—",
      weightNote: "not typically tracked",
      lifespan: "Decades",
      lifespanNote: "long‑lived clumps",
      traits: [
        "Forms dense, architectural fronds that hold structure year‑round.",
        "Thrives in cool, moist, shaded understories with deep organic soils.",
        "Extremely resilient once established, with strong regenerative capacity.",
      ],
      status: {
        iucn: "Not Evaluated",
        population: "Locally abundant in native range",
        risks: "Habitat loss, soil compaction, prolonged drought stress.",
      },
    },
    habitat: {
      summary:
        "Native to Pacific Northwest coastal forests, carpeting cool, shaded understories.",
      biomes: "Temperate rainforests, riparian ravines, coastal bluffs",
      regions: "Alaska to California along the Pacific coast",
      water: {
        type: "Moist, well‑drained soil",
        typeNote: "high organic content",
        flow: "Gentle seepage, intermittent surface flow",
        clarity:
          "Sensitive to chronic waterlogging; prefers oxygenated, humus‑rich substrates.",
      },
      weather: {
        climate: "Maritime · Cool temperate",
        tempRange: "-5°C to 22°C",
        tempNote: "ideal",
        snowIce:
          "Tolerates light snow; fronds may bend but crowns resprout vigorously.",
      },
      time: {
        peakActivity: "Spring flush · steady growth through cool season",
        denning: "N/A (plant); crowns protected under leaf litter and canopy.",
        homeRange:
          "Clumps expand slowly; colonies trace moist microsites and decaying logs.",
      },
    },
    care: {
      notes: [
        "Maintain consistently moist, never‑soggy soil with deep mulch to mimic forest duff.",
        "Avoid direct, harsh sun; dappled light preserves deep green frond color.",
        "Limit disturbance around the root zone to protect shallow feeding roots.",
      ],
      diet: {
        primary: "Rich, organic soil with slow nutrient release",
        supplement: "Occasional compost top‑dressing",
        enrichment:
          "Decomposing leaf litter and rotting wood fragments recreate natural habitat.",
      },
      specialties: [
        "Shade‑tolerant understorey plants that map micro‑climate and soil moisture.",
        "Species where frond architecture and texture are key identification markers.",
        "Long‑lived clonal plants important for forest floor stability.",
      ],
      session: {
        swimTime: "N/A",
        enrichment: "Canopy misting · seasonal mulch refresh",
        mood: "Vigorous · Fronds upright with glossy pinnae",
        notes:
          "New fiddleheads emerging evenly; no desiccation at frond tips observed.",
      },
    },
  },
];

async function processScan(imageBlob: Blob | null): Promise<BioDexEntity> {
  // Placeholder to mimic an offline AI model (e.g. Ollama) call.
  // In a real implementation, you'd stream the blob into a local model here.
  await new Promise((resolve) => setTimeout(resolve, 1600));

  // Simple deterministic pick based on blob size, or random if no blob.
  if (!imageBlob) {
    return MOCK_ENTITIES[0];
  }

  const index = imageBlob.size % 2;
  return MOCK_ENTITIES[index];
}

export default function Home() {
  const [page, setPage] = useState<PageId>(0);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [entity, setEntity] = useState<BioDexEntity>(MOCK_ENTITIES[0]);

  const x = useMotionValue(0);
  const bgGlow = useTransform(x, [-240, 0, 240], ["#0ea5e9", "#38bdf8", "#0ea5e9"]);

  const goTo = (idx: PageId) => {
    setPage(idx);
  };

  const handleDragEnd = (_: unknown, info: { offset: { x: number }; velocity: { x: number } }) => {
    const swipe = info.offset.x * info.velocity.x;

    if (swipe < -swipeConfidenceThreshold && page < 2) {
      setPage((page + 1) as PageId);
    } else if (swipe > swipeConfidenceThreshold && page > 0) {
      setPage((page - 1) as PageId);
    }
  };

  const handleScan = async (blob: Blob | null) => {
    setScannerOpen(false);
    setIsScanning(true);

    try {
      const result = await processScan(blob);
      setEntity(result);

      // Track scan in history
      addScanToHistory(result);

      // Award points (10 points per scan)
      addScanPoints(10);

      // Update goals based on scan
      const goals = getGoals();
      if (result.kind === "plant") {
        // Update "Find 5 aquatic plants" goal
        const plantGoal = goals.find((g) => g.title.includes("aquatic plants"));
        if (plantGoal) {
          updateGoalProgress(plantGoal.id, 1);
        }
      } else if (result.kind === "animal") {
        // Update "Scan 10 animals" goal
        const animalGoal = goals.find((g) => g.title.includes("animals"));
        if (animalGoal) {
          updateGoalProgress(animalGoal.id, 1);
        }

        // Check if it's a mammal (simple check - could be improved)
        if (result.species.classification.toLowerCase().includes("mammal")) {
          const mammalGoal = goals.find((g) => g.title.includes("mammals"));
          if (mammalGoal) {
            updateGoalProgress(mammalGoal.id, 1);
          }
        }
      }
    } finally {
      // Keep shimmer visible for a beat even if the "AI" returns instantly.
      setTimeout(() => setIsScanning(false), 400);
    }
  };

  return (
    <>
      <main className="relative z-10 flex min-h-screen items-center justify-center px-4 py-6 sm:px-6 lg:px-10">
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{
            background: bgGlow,
            opacity: 0.12,
            filter: "blur(64px)",
          }}
        />

        <section className="relative flex w-full max-w-5xl flex-col rounded-3xl border border-sky-500/35 bg-biodex-card/90 p-4 shadow-[0_0_80px_rgba(15,23,42,0.9)] backdrop-blur-2xl sm:p-6 lg:p-8">
          <header className="mb-4 flex items-center justify-between gap-2 sm:mb-6">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-sky-400/80">
                BioDex
              </p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight text-sky-50 sm:text-2xl">
                Real‑World Species Index
              </h1>
              <p className="mt-1 text-[11px] text-sky-200/80">
                Currently viewing:{" "}
                <span className="font-semibold text-sky-50">
                  {entity.species.commonName}
                </span>
              </p>
            </div>
            <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 rounded-full border border-sky-500/30 bg-slate-900/70 px-3 py-1.5 text-[11px] text-sky-100 shadow-lg">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]" />
                <span className="uppercase tracking-[0.16em] text-sky-200/80">
                  PWA · Offline AI Stub
                </span>
              </div>
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-sky-400/60 bg-sky-500/10 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.22em] text-sky-50 shadow-[0_10px_30px_rgba(8,47,73,0.9)]"
              >
                <span className="relative flex h-4 w-4 items-center justify-center rounded-full border border-sky-300/80 bg-slate-950">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.9)]" />
                </span>
                <span>Scan</span>
              </button>
            </div>
          </header>

          <div className="mb-3 flex items-center justify-between sm:mb-4">
            <div className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-slate-900/80 px-2.5 py-1 text-[10px] font-medium text-sky-100">
              <span className="rounded-full bg-sky-500/30 px-1.5 py-0.5 text-[9px] uppercase tracking-[0.22em] text-sky-100/80">
                Swipe
              </span>
              <span className="text-sky-200/90">Bio · Habitat · Care</span>
              {isScanning && (
                <span className="ml-1 text-[9px] uppercase tracking-[0.22em] text-sky-300/90">
                  · Scanning…
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-sky-200/80">
              {PAGES.map((label, index) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => goTo(index as PageId)}
                  className="flex items-center gap-1 rounded-full px-1.5 py-0.5"
                >
                  <span
                    className={`biodex-page-indicator-dot h-1.5 w-3 rounded-full ${
                      page === index
                        ? "bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.9)]"
                        : "bg-slate-600/80"
                    }`}
                  />
                  <span className="hidden text-[9px] uppercase tracking-[0.22em] text-sky-300/80 sm:inline">
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="relative mt-1 flex-1 overflow-hidden">
            <motion.div
              className="flex"
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              style={{ x }}
              onDragEnd={handleDragEnd}
            >
              <AnimatePresence initial={false}>
                {[0, 1, 2].map((index) => (
                  <motion.div
                    key={index}
                    className="min-w-full flex-shrink-0"
                    initial={{ opacity: index === page ? 0 : 0.4 }}
                    animate={{
                      opacity: index === page ? 1 : 0.2,
                      scale: index === page ? 1 : 0.96,
                    }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                  >
                    {index === 0 && <BioPage entity={entity} loading={isScanning} />}
                    {index === 1 && <HabitatPage entity={entity} loading={isScanning} />}
                    {index === 2 && <CarePage entity={entity} loading={isScanning} />}
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </div>
        </section>
      </main>

      <ScanOverlay open={scannerOpen} onClose={() => setScannerOpen(false)} onScan={handleScan} />
    </>
  );
}

function CardShell({
  title,
  subtitle,
  children,
  loading,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  loading?: boolean;
}) {
  return (
    <article
      className={`biodex-card group flex flex-col rounded-2xl border border-sky-500/25 bg-slate-900/70 p-3.5 shadow-[0_20px_40px_rgba(15,23,42,0.85)] transition-transform duration-200 hover:-translate-y-1 hover:border-sky-300/60 hover:shadow-[0_26px_60px_rgba(15,23,42,0.95)] sm:p-4 ${
        loading ? "biodex-card--loading" : ""
      }`}
      aria-busy={loading ? "true" : "false"}
    >
      <header className="mb-2 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300/90">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-[11px] text-sky-100/75">{subtitle}</p>
          )}
        </div>
        <div className="h-6 w-6 rounded-full border border-sky-400/60 bg-slate-950/80 text-[9px] uppercase tracking-[0.2em] text-sky-200/90 shadow-[0_0_16px_rgba(56,189,248,0.7)] group-hover:bg-sky-500/20 group-hover:text-sky-50 flex items-center justify-center">
          BD
        </div>
      </header>
      <div className="text-[13px] leading-relaxed text-sky-100/90">
        {children}
      </div>
    </article>
  );
}

function BioPage({ entity, loading }: { entity: BioDexEntity; loading?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <CardShell title="Species" subtitle="Core identity" loading={loading}>
        <dl className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Common name</dt>
            <dd className="font-medium text-sky-50">
              {entity.species.commonName}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Scientific</dt>
            <dd className="font-mono text-[12px] text-sky-100/90">
              {entity.species.scientificName}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Classification</dt>
            <dd className="text-sky-50/90">{entity.species.classification}</dd>
          </div>
        </dl>
      </CardShell>

      <CardShell title="Profile" subtitle="Bio stats snapshot" loading={loading}>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
          <div>
            <dt className="text-[11px] text-sky-300/80">Height</dt>
            <dd className="text-sm font-semibold text-sky-50">
              {entity.species.height}
              <span className="ml-1 text-[11px] text-sky-200/80">
                {entity.species.heightNote}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-sky-300/80">Length</dt>
            <dd className="text-sm font-semibold text-sky-50">
              {entity.species.length}
              <span className="ml-1 text-[11px] text-sky-200/80">
                {entity.species.lengthNote}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-sky-300/80">Weight</dt>
            <dd className="text-sm font-semibold text-sky-50">
              {entity.species.weight}
              <span className="ml-1 text-[11px] text-sky-200/80">
                {entity.species.weightNote}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-sky-300/80">Lifespan</dt>
            <dd className="text-sm font-semibold text-sky-50">
              {entity.species.lifespan}
              <span className="ml-1 text-[11px] text-sky-200/80">
                {entity.species.lifespanNote}
              </span>
            </dd>
          </div>
        </dl>
      </CardShell>

      <CardShell title="Traits" subtitle="Behavior & temperament" loading={loading}>
        <ul className="space-y-1.5">
          {entity.species.traits.map((trait) => (
            <li key={trait} className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-400" />
              <p>{trait}</p>
            </li>
          ))}
        </ul>
      </CardShell>

      <CardShell title="Status" subtitle="Conservation" loading={loading}>
        <dl className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">IUCN</dt>
            <dd className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs font-medium text-emerald-300">
              {entity.species.status.iucn}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Population</dt>
            <dd className="text-sm text-sky-50/90">
              {entity.species.status.population}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Primary risks</dt>
            <dd className="text-xs text-sky-100/80">
              {entity.species.status.risks}
            </dd>
          </div>
        </dl>
      </CardShell>
    </div>
  );
}

function HabitatPage({ entity, loading }: { entity: BioDexEntity; loading?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <CardShell title="Location" subtitle="Native range" loading={loading}>
        <p className="mb-2 text-sky-100/90">
          {entity.habitat.summary}
        </p>
        <dl className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Biomes</dt>
            <dd className="text-sm text-sky-50/90">
              {entity.habitat.biomes}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Regions</dt>
            <dd className="text-xs text-sky-100/85">
              {entity.habitat.regions}
            </dd>
          </div>
        </dl>
      </CardShell>

      <CardShell title="Water" subtitle="Quality & movement" loading={loading}>
        <dl className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Type</dt>
            <dd className="text-sm font-semibold text-sky-50">
              {entity.habitat.water.type}
              <span className="ml-1 text-[11px] text-sky-200/80">
                {entity.habitat.water.typeNote}
              </span>
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Flow</dt>
            <dd className="text-sm text-sky-50/90">
              {entity.habitat.water.flow}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Clarity</dt>
            <dd className="text-xs text-sky-100/85">
              {entity.habitat.water.clarity}
            </dd>
          </div>
        </dl>
      </CardShell>

      <CardShell title="Weather" subtitle="Climate band" loading={loading}>
        <dl className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Climate</dt>
            <dd className="text-sm text-sky-50/90">
              {entity.habitat.weather.climate}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Temp range</dt>
            <dd className="text-sm font-semibold text-sky-50">
              {entity.habitat.weather.tempRange}
              <span className="ml-1 text-[11px] text-sky-200/80">
                {entity.habitat.weather.tempNote}
              </span>
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Snow / Ice</dt>
            <dd className="text-xs text-sky-100/85">
              {entity.habitat.weather.snowIce}
            </dd>
          </div>
        </dl>
      </CardShell>

      <CardShell title="Time" subtitle="Daily rhythms" loading={loading}>
        <dl className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Peak activity</dt>
            <dd className="text-sm text-sky-50/90">
              {entity.habitat.time.peakActivity}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Denning</dt>
            <dd className="text-xs text-sky-100/85">
              {entity.habitat.time.denning}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Home range</dt>
            <dd className="text-xs text-sky-100/85">
              {entity.habitat.time.homeRange}
            </dd>
          </div>
        </dl>
      </CardShell>
    </div>
  );
}

function CarePage({ entity, loading }: { entity: BioDexEntity; loading?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <CardShell title="Care Notes" subtitle="For care / rehab contexts" loading={loading}>
        <ul className="space-y-1.5">
          {entity.care.notes.map((note) => (
            <li key={note} className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-400" />
              <p>{note}</p>
            </li>
          ))}
        </ul>
      </CardShell>

      <CardShell title="Diet" subtitle="Typical care plan" loading={loading}>
        <dl className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Primary</dt>
            <dd className="text-sm text-sky-50/90">
              {entity.care.diet.primary}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Supplement</dt>
            <dd className="text-sm text-sky-50/90">
              {entity.care.diet.supplement}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Enrichment</dt>
            <dd className="text-xs text-sky-100/85">
              {entity.care.diet.enrichment}
            </dd>
          </div>
        </dl>
      </CardShell>

      <CardShell title="Specialties" subtitle="What this BioDex entry tracks well" loading={loading}>
        <ul className="space-y-1.5">
          {entity.care.specialties.map((spec) => (
            <li key={spec} className="flex items-start gap-2">
              <span className="mt-1 h-1.5 w-1.5 rounded-full bg-sky-400" />
              <p>{spec}</p>
            </li>
          ))}
        </ul>
      </CardShell>

      <CardShell title="Session Log" subtitle="Example daily snapshot" loading={loading}>
        <dl className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Swim time</dt>
            <dd className="text-sm font-semibold text-sky-50">
              {entity.care.session.swimTime}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Enrichment</dt>
            <dd className="text-sm text-sky-50/90">
              {entity.care.session.enrichment}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Mood</dt>
            <dd className="rounded-full bg-sky-500/20 px-2 py-0.5 text-xs font-medium text-sky-100">
              {entity.care.session.mood}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-sky-300/80">Notes</dt>
            <dd className="text-xs text-sky-100/85">
              {entity.care.session.notes}
            </dd>
          </div>
        </dl>
      </CardShell>
    </div>
  );
}


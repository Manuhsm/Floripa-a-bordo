import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Navigation2, ArrowLeft, Crosshair, Sparkles } from "lucide-react";
import AppShell from "@/components/AppShell";
import ClientOnly from "@/components/ClientOnly";
import FloripaMap from "@/components/FloripaMap";
import { suggestions, terminals, FLORIPA_CENTER } from "@/lib/mock-data";
import { store } from "@/lib/app-store";

export const Route = createFileRoute("/map")({
  head: () => ({ meta: [{ title: "Mapa — Floripa a Bordo" }] }),
  component: MapPage,
});

function MapPage() {
  const navigate = useNavigate();
  const [origin, setOrigin] = useState<[number, number] | null>(FLORIPA_CENTER);
  const [destination, setDestination] = useState<[number, number] | null>(null);
  const [mode, setMode] = useState<"origin" | "destination">("destination");

  const handleClick = (c: [number, number]) => {
    if (mode === "origin") setOrigin(c);
    else setDestination(c);
  };

  const path = origin && destination ? [origin, destination] : undefined;

  const generate = () => {
    if (!origin || !destination) return;
    const best = suggestions[0];
    store.setRoute({ ...best, path: [origin, destination] });
    navigate({ to: "/route-result" });
  };

  return (
    <AppShell>
      <div className="absolute inset-0 pb-28">
        <ClientOnly fallback={<div className="size-full bg-ocean-light animate-pulse" />}>
          <FloripaMap
            origin={origin ?? undefined}
            destination={destination ?? undefined}
            onMapClick={handleClick}
          />
        </ClientOnly>
      </div>

      {/* Top bar */}
      <div className="relative z-10 px-4 pt-12">
        <div className="glass rounded-2xl shadow-card border border-white/40 flex items-center gap-2 p-2">
          <button onClick={() => navigate({ to: "/home" })} className="size-9 grid place-items-center rounded-xl bg-white/60">
            <ArrowLeft className="size-4" />
          </button>
          <div className="flex-1 space-y-1">
            <Row icon={<MapPin className="size-3.5 text-aqua" />} active={mode === "origin"} onClick={() => setMode("origin")}
              label="Origem" value={origin ? coordLabel(origin) : "Toque no mapa"} />
            <Row icon={<Navigation2 className="size-3.5 text-primary" />} active={mode === "destination"} onClick={() => setMode("destination")}
              label="Destino" value={destination ? coordLabel(destination) : "Toque no mapa"} />
          </div>
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto">
          {terminals.slice(0, 4).map((t) => (
            <button
              key={t.id}
              onClick={() => (mode === "origin" ? setOrigin(t.coords) : setDestination(t.coords))}
              className="shrink-0 glass rounded-full px-3 py-1.5 text-xs font-medium shadow-card border border-white/40"
            >
              📍 {t.name}
            </button>
          ))}
        </div>
      </div>

      {/* Bottom action */}
      <motion.div
        initial={{ y: 100 }} animate={{ y: 0 }}
        className="absolute bottom-28 inset-x-4 z-10 space-y-2"
      >
        <button className="w-full glass rounded-full py-3 text-sm font-semibold shadow-card border border-white/40 flex items-center justify-center gap-2">
          <Crosshair className="size-4" /> Minha localização
        </button>
        <button
          onClick={generate}
          disabled={!origin || !destination}
          className="w-full bg-gradient-ocean text-white font-semibold rounded-full py-4 shadow-float flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Sparkles className="size-4" /> Gerar rota inteligente
        </button>
      </motion.div>
    </AppShell>
  );
}

function Row({ icon, label, value, active, onClick }: { icon: React.ReactNode; label: string; value: string; active?: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`w-full text-left flex items-center gap-2 rounded-xl px-3 py-2 ${active ? "bg-white/80" : "bg-white/40"}`}>
      {icon}
      <div className="flex-1 min-w-0">
        <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="text-sm font-medium truncate">{value}</div>
      </div>
    </button>
  );
}

function coordLabel([lat, lng]: [number, number]) {
  return `${lat.toFixed(3)}, ${lng.toFixed(3)}`;
}

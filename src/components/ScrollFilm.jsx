import { useEffect, useRef } from "react";
import { mountLetsScroll } from "../lib/scrub-engine";
import { getText } from "../lib/preferences";

const ASSET = "/scroll";

// lets-scroll config for the BusMitra film.
// Architecture A (one continuous walkthrough): no connectors, every leg chains
// from the previous leg's last frame. Assets live in public/scroll/.
const CONFIG = {
  brand: { name: "BusMitra", href: "#top" },
  cta: { label: "Open app", href: "#enter-app" },
  hint: "scroll to ride",
  nav: true,
  atmosphere: false,
  diveScroll: 1.3,
  sections: [
    {
      id: "stop",
      label: "The Stop",
      still: `${ASSET}/still-01-stop.jpg`,
      clip: `${ASSET}/vid/leg-01-stop.mp4`,
      clipMobile: `${ASSET}/vid/leg-01-stop-m.mp4`,
      accent: "#1d4f91",
      scroll: 1.5,
      linger: 0.35,
      pan: "in",
      eyebrow: "BusMitra · Kolkata",
      title: "Your city, on time.",
      body: "Live arrivals, route planning and tickets for every bus in the city.",
      tags: ["Live ETAs", "EN · हिन्दी · বাংলা"],
    },
    {
      id: "ride",
      label: "The Ride",
      still: `${ASSET}/still-02-ride.jpg`,
      clip: `${ASSET}/vid/leg-02-ride.mp4`,
      clipMobile: `${ASSET}/vid/leg-02-ride-m.mp4`,
      accent: "#1d4f91",
      scroll: 1.2,
      linger: 0.2,
      pan: "left",
      eyebrow: "Plan & board",
      title: "From door to gate, in one flow.",
      body: "Plan the trip, scan the QR pass and board — no queue at the counter.",
      tags: ["Journey planner", "QR tickets"],
    },
    {
      id: "control",
      label: "Control Room",
      still: `${ASSET}/still-03-control.jpg`,
      clip: `${ASSET}/vid/leg-03-control.mp4`,
      clipMobile: `${ASSET}/vid/leg-03-control-m.mp4`,
      accent: "#1d4f91",
      scroll: 1.2,
      pan: "right",
      eyebrow: "Live operations",
      title: "The network at a glance.",
      body: "Crowding, punctuality and route load in real time, with an assistant that answers in your language.",
      tags: ["Live map", "Analytics", "AI assistant"],
    },
    {
      id: "city",
      label: "The City",
      still: `${ASSET}/still-04-city.jpg`,
      clip: `${ASSET}/vid/leg-04-city.mp4`,
      clipMobile: `${ASSET}/vid/leg-04-city-m.mp4`,
      accent: "#1d4f91",
      scroll: 1.8,
      linger: 0.5,
      pan: "out",
      eyebrow: "BusMitra",
      title: "One app for the whole city.",
      body: "Built for Kolkata commuters, conductors and everyone who keeps the buses moving.",
      tags: [],
      cta: { primary: { label: "Open BusMitra", href: "#enter-app" } },
    },
  ],
  connectors: [],
};

export default function ScrollFilm({ onEnter, language = "en" }) {
  const hostRef = useRef(null);
  const onEnterRef = useRef(onEnter);
  onEnterRef.current = onEnter;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const localized = {
      ...CONFIG,
      hint: getText(language, "scrollToRide"),
      cta: { label: getText(language, "openApp"), href: "#enter-app" },
      sections: CONFIG.sections.map((section, index) => ({
        ...section,
        label: getText(language, ["stop", "ride", "controlRoom", "theCity"][index]),
        eyebrow: language === "en" ? section.eyebrow : ["BusMitra · Kolkata", "Plan & board", "Live operations", "BusMitra"][index],
        title: getText(language, ["introTitle", "planBoard", "networkTitle", "cityTitle"][index]),
        body: getText(language, ["introBody", "planBody", "networkBody", "cityBody"][index]),
        cta: section.cta ? { primary: { label: getText(language, "openBusMitra"), href: "#enter-app" } } : undefined,
      })),
    };
    mountLetsScroll(host, localized);

    // The engine renders plain anchors; intercept the ones that should open the app.
    const onClick = (e) => {
      const anchor = e.target instanceof Element && e.target.closest('a[href="#enter-app"]');
      if (!anchor) return;
      e.preventDefault();
      onEnterRef.current?.();
    };
    host.addEventListener("click", onClick);
    return () => {
      host.removeEventListener("click", onClick);
      host.innerHTML = "";
    };
  }, [language]);

  return <div ref={hostRef} id="top" />;
}

// BusMitra · grounded "AI" assistant.
// Works fully offline with deterministic reasoning over the transit dataset.
// When a Gemini/OpenAI key is configured on the server, /api/ai upgrades the answers.
import { routes, stops, vehicles } from "../data/transitData.js";
import {
  crowdHotspots,
  getRoute,
  getStop,
  planJourneys,
  routeCrowd,
  routeSchedule,
  vehicleStatus,
} from "./planner.js";

const DIGITS = {
  hi: "०१२३४५६७८९",
  bn: "০১২৩৪৫৬৭৮৯",
};

export function loc(value, lang) {
  const text = String(value);
  const digits = DIGITS[lang];
  if (!digits) return text;
  return text.replace(/\d/g, (d) => digits[Number(d)]);
}

function pick(lang, map) {
  return map[lang] || map.en;
}

function stopName(id) {
  return getStop(id)?.name || id;
}

function crowdWord(level, lang) {
  const words = {
    Low: { en: "Low", hi: "कम", bn: "কম" },
    Moderate: { en: "Moderate", hi: "मध्यम", bn: "মাঝারি" },
    High: { en: "High", hi: "अधिक", bn: "বেশি" },
  };
  return words[level]?.[lang] || words[level]?.en || level;
}

const STOP_ALIASES = stops
  .map((s) => ({ id: s.id, alias: s.name.toLowerCase() }))
  .concat([
    { id: "ST-HWH", alias: "howrah" },
    { id: "ST-SLC", alias: "salt lake" },
    { id: "ST-SC", alias: "science city" },
    { id: "ST-PRK", alias: "park street" },
    { id: "ST-CEN", alias: "central" },
    { id: "ST-SYB", alias: "shyambazar" },
  ]);

export function detectStops(text) {
  const lower = text.toLowerCase();
  const hits = [];
  for (const { id, alias } of STOP_ALIASES) {
    const idx = lower.indexOf(alias);
    if (idx !== -1) hits.push({ id, idx });
  }
  hits.sort((a, b) => a.idx - b.idx);
  return [...new Set(hits.map((h) => h.id))];
}

export function detectRoute(text) {
  const lower = text.toLowerCase();
  return routes.find((r) => lower.includes(r.code.toLowerCase()));
}

const has = (text, words) => words.some((w) => text.includes(w));

function isCrowdIntent(q) {
  return has(q, ["crowd", "crowded", "busy", "rush", "भीड़", "भीड", "ভিড়", "ভিডি"]);
}
function isJourneyIntent(q) {
  return has(q, [
    "transfer", "route", "reach", "go from", "get to", "how do i", "fastest",
    "quick", "journey", "travel", "बदल", "जल्दी", "कैसे", "बদল", "দ্রুত", "কিভাবে",
  ]);
}
function isFareIntent(q) {
  return has(q, ["fare", "price", "cost", "ticket", "किराया", "टिकट", "ভাড়া", "টিকিট"]);
}
function isDelayIntent(q) {
  return has(q, ["delay", "late", "status", "live", "देरी", "लेट", "দেরি", "লেট", "লাইভ"]);
}
function isGreeting(q) {
  return has(q, ["hello", "hi ", "hey", "namaskar", "नमस्ते", "नमस्कार", "হ্যালো", "নমস্কার"]) || q.trim() === "hi";
}

function crowdAnswer(lang) {
  const hotspots = crowdHotspots().slice(0, 3);
  const lines = [
    pick(lang, {
      en: "Crowd snapshot from commuter reports:",
      hi: "यात्रियों की रिपोर्ट के अनुसार भीड़:",
      bn: "যাত্রীদের রিপোর্ট অনুযায়ী ভিড়:",
    }),
  ];
  for (const h of hotspots) {
    lines.push(
      pick(lang, {
        en: `• ${h.stopName} · ${h.level} · ${h.count} report${h.count > 1 ? "s" : ""} (${h.routes.join(", ")})`,
        hi: `• ${h.stopName} · ${crowdWord(h.level, "hi")} · ${loc(h.count, "hi")} रिपोर्ट (${h.routes.join(", ")})`,
        bn: `• ${h.stopName} · ${crowdWord(h.level, "bn")} · ${loc(h.count, "bn")}টি রিপোর্ট (${h.routes.join(", ")})`,
      })
    );
  }
  const busiestRoute = routes
    .map((r) => ({ route: r, crowd: routeCrowd(r.id) }))
    .sort((a, b) => b.crowd.score - a.crowd.score)[0];
  lines.push(
    pick(lang, {
      en: `Most reported route: ${busiestRoute.route.code}. Tip: travel before 08:30 or after 20:00 to skip the office rush.`,
      hi: `सबसे अधिक रिपोर्ट: ${busiestRoute.route.code}। सुझाव: भीड़ से बचने के लिए 08:30 से पहले या 20:00 के बाद यात्रा करें।`,
      bn: `সবচেয়ে বেশি রিপোর্ট: ${busiestRoute.route.code}। পরামর্শ: ভিড় এড়াতে 08:30-এর আগে বা 20:00-র পরে যাত্রা করুন।`,
    })
  );
  return { text: lines.join("\n") };
}

function journeyAnswer(lang, stopIds) {
  const from = stopIds[0] || "ST-HWH";
  let to = stopIds[1];
  if (!to) to = from === "ST-GRH" ? "ST-SLC" : "ST-GRH";
  if (to === from) to = from === "ST-SLC" ? "ST-ESP" : "ST-SLC";

  const options = planJourneys(from, to);
  if (!options.length) {
    return {
      text: pick(lang, {
        en: `I couldn't connect ${stopName(from)} and ${stopName(to)} in the demo network. Try a hub like Esplanade, Park Street or Science City.`,
        hi: `${stopName(from)} और ${stopName(to)} के बीच डेमो नेटवर्क में कोई रूट नहीं मिला। Esplanade, Park Street या Science City जैसे हब आज़माएँ।`,
        bn: `${stopName(from)} এবং ${stopName(to)}-র মধ্যে ডেমো নেটওয়ার্কে কোনো রুট পাইনি। Esplanade, Park Street বা Science City-র মতো হাব ব্যবহার করুন।`,
      }),
    };
  }

  const best = options[0];
  const lines = [
    pick(lang, {
      en: `Best option from ${stopName(from)} to ${stopName(to)}:`,
      hi: `${stopName(from)} से ${stopName(to)} तक सबसे अच्छा विकल्प:`,
      bn: `${stopName(from)} থেকে ${stopName(to)} পর্যন্ত সেরা বিকল্প:`,
    }),
  ];

  best.legs.forEach((leg, i) => {
    lines.push(
      `${i + 1}. ` +
        pick(lang, {
          en: `${i === 0 ? "Take" : "Then take"} ${leg.routeCode} at ${stopName(leg.boardStopId)} → get off at ${stopName(leg.alightStopId)} (${leg.minutes} min).`,
          hi: `${i === 0 ? "पहले" : "फिर"} ${stopName(leg.boardStopId)} से ${leg.routeCode} लें → ${stopName(leg.alightStopId)} पर उतरें (${loc(leg.minutes, "hi")} मिनट)।`,
          bn: `${i === 0 ? "প্রথমে" : "তারপর"} ${stopName(leg.boardStopId)} থেকে ${leg.routeCode} ধরুন → ${stopName(leg.alightStopId)}-এ নামুন (${loc(leg.minutes, "bn")} মিনিট)।`,
        })
    );
  });

  const transferText = best.transfers === 0
    ? pick(lang, { en: "no transfers", hi: "कोई बदलाव नहीं", bn: "কোনো বদল নেই" })
    : pick(lang, {
        en: `${best.transfers} transfer${best.transfers > 1 ? "s" : ""}`,
        hi: `${loc(best.transfers, "hi")} बदलाव`,
        bn: `${loc(best.transfers, "bn")} বার বদল`,
      });

  lines.push(
    pick(lang, {
      en: `Total ~${best.totalMinutes} min · ${transferText} · fare ₹${best.fare} · crowd ${best.crowdLevel}.`,
      hi: `कुल ~${loc(best.totalMinutes, "hi")} मिनट · ${transferText} · किराया ₹${loc(best.fare, "hi")} · भीड़ ${crowdWord(best.crowdLevel, "hi")}।`,
      bn: `মোট ~${loc(best.totalMinutes, "bn")} মিনিট · ${transferText} · ভাড়া ₹${loc(best.fare, "bn")} · ভিড় ${crowdWord(best.crowdLevel, "bn")}।`,
    })
  );

  if (options[1]) {
    const alt = options[1];
    lines.push(
      pick(lang, {
        en: `Alternative: ${alt.legs.map((l) => l.routeCode).join(" → ")} in ${alt.totalMinutes} min (₹${alt.fare}).`,
        hi: `विकल्प: ${alt.legs.map((l) => l.routeCode).join(" → ")} में ${loc(alt.totalMinutes, "hi")} मिनट (₹${loc(alt.fare, "hi")})।`,
        bn: `বিকল্প: ${alt.legs.map((l) => l.routeCode).join(" → ")}-এ ${loc(alt.totalMinutes, "bn")} মিনিট (₹${loc(alt.fare, "bn")})।`,
      })
    );
  }

  return { text: lines.join("\n"), options };
}

function explainRouteAnswer(lang, route) {
  const crowd = routeCrowd(route.id);
  const names = route.stopIds.map(stopName).join(" → ");
  return {
    text: [
      pick(lang, {
        en: `${route.code} · ${route.name} (${route.mode})`,
        hi: `${route.code} · ${route.name} (${route.mode})`,
        bn: `${route.code} · ${route.name} (${route.mode})`,
      }),
      pick(lang, {
        en: `Every ${route.frequencyMins} min · base fare ₹${route.fareBase} · crowd: ${crowd.level}`,
        hi: `हर ${loc(route.frequencyMins, "hi")} मिनट · शुरुआती किराया ₹${loc(route.fareBase, "hi")} · भीड़: ${crowdWord(crowd.level, "hi")}`,
        bn: `প্রতি ${loc(route.frequencyMins, "bn")} মিনিট · শুরুর ভাড়া ₹${loc(route.fareBase, "bn")} · ভিড়: ${crowdWord(crowd.level, "bn")}`,
      }),
      pick(lang, {
        en: `Stops: ${names}`,
        hi: `स्टॉप: ${names}`,
        bn: `স্টপ: ${names}`,
      }),
      pick(lang, {
        en: "Tip: transfers at Esplanade and Park Street are the easiest in the network.",
        hi: "सुझाव: Esplanade और Park Street पर बदलना सबसे आसान है।",
        bn: "পরামর্শ: Esplanade আর Park Street-এ বদল করা সবচেয়ে সহজ।",
      }),
    ].join("\n"),
  };
}

function fareAnswer(lang, stopIds) {
  if (stopIds.length >= 2) {
    const options = planJourneys(stopIds[0], stopIds[1]);
    if (options.length) {
      const lines = [pick(lang, {
        en: `Fares from ${stopName(stopIds[0])} to ${stopName(stopIds[1])}:`,
        hi: `${stopName(stopIds[0])} से ${stopName(stopIds[1])} तक किराया:`,
        bn: `${stopName(stopIds[0])} থেকে ${stopName(stopIds[1])} পর্যন্ত ভাড়া:`,
      })];
      for (const o of options) {
        lines.push(
          `• ${o.legs.map((l) => l.routeCode).join(" + ")} · ₹${loc(o.fare, lang)} · ${loc(o.totalMinutes, lang)} ${pick(lang, { en: "min", hi: "मिनट", bn: "মিনিট" })}`
        );
      }
      return { text: lines.join("\n") };
    }
  }
  return {
    text: [
      pick(lang, {
        en: "Base fares:",
        hi: "शुरुआती किराया:",
        bn: "শুরুর ভাড়া:",
      }),
      ...routes.map(
        (r) => `• ${r.code} · ₹${loc(r.fareBase, lang)} (${pick(lang, { en: "every", hi: "हर", bn: "প্রতি" })} ${loc(r.frequencyMins, lang)} ${pick(lang, { en: "min", hi: "मिनट", bn: "মিনিট" })})`
      ),
      pick(lang, {
        en: "Add ₹2 per stop after the first. Student concession: 25%, senior citizens: 50%.",
        hi: "पहले स्टॉप के बाद हर स्टॉप पर ₹2 जोड़ें। छात्रों को 25%, वरिष्ठ नागरिकों को 50% छूट।",
        bn: "প্রথম স্টপের পরে প্রতিটি স্টপে ₹2 যোগ হবে। শিক্ষার্থীদের জন্য 25%, প্রবীণদের জন্য 50% ছাড়।",
      }),
    ].join("\n"),
  };
}

function delayAnswer(lang) {
  const delayed = vehicles.filter((v) => vehicleStatus(v.delayMinutes) === "Delayed");
  const early = vehicles.filter((v) => vehicleStatus(v.delayMinutes) === "Early");
  const onTime = vehicles.length - delayed.length - early.length;
  const avg = Math.round(
    (vehicles.reduce((s, v) => s + v.delayMinutes, 0) / vehicles.length) * 10
  ) / 10;

  const lines = [
    pick(lang, {
      en: `Live fleet check · ${vehicles.length} buses active`,
      hi: `लाइव स्थिति · ${loc(vehicles.length, "hi")} बसें सक्रिय`,
      bn: `লাইভ অবস্থা · ${loc(vehicles.length, "bn")}টি বাস সক্রিয়`,
    }),
    pick(lang, {
      en: `${onTime} on time · ${delayed.length} delayed · ${early.length} early · average delay ${avg >= 0 ? "+" : ""}${avg} min`,
      hi: `${loc(onTime, "hi")} समय पर · ${loc(delayed.length, "hi")} देरी · ${loc(early.length, "hi")} जल्दी · औसत देरी ${avg >= 0 ? "+" : ""}${loc(avg, "hi")} मिनट`,
      bn: `${loc(onTime, "bn")}টি সময়মতো · ${loc(delayed.length, "bn")}টি দেরিতে · ${loc(early.length, "bn")}টি আগে · গড় দেরি ${avg >= 0 ? "+" : ""}${loc(avg, "bn")} মিনিট`,
    }),
  ];

  for (const v of delayed) {
    const route = getRoute(v.routeId);
    lines.push(
      pick(lang, {
        en: `• ${route.code} (${v.id}) is ${v.delayMinutes} min late`,
        hi: `• ${route.code} (${v.id}) ${loc(v.delayMinutes, "hi")} मिनट देर से है`,
        bn: `• ${route.code} (${v.id}) ${loc(v.delayMinutes, "bn")} মিনিট দেরিতে`,
      })
    );
  }

  lines.push(
    pick(lang, {
      en: "Tip: AC-12 and M-3 are running closest to schedule right now.",
      hi: "सुझाव: अभी AC-12 और M-3 समय के सबसे करीब चल रही हैं।",
      bn: "পরামর্শ: এখন AC-12 আর M-3 সময়ের সবচেয়ে কাছাকাছি চলছে।",
    })
  );
  return { text: lines.join("\n") };
}

function greetingAnswer(lang) {
  return {
    text: pick(lang, {
      en: "Namaskar! I'm BusMitra AI. I can plan journeys, compare transfers, summarize crowding, explain routes and reply in English, हिन्दी or বাংলা. Where do you want to go?",
      hi: "नमस्कार! मैं BusMitra AI हूँ। मैं यात्रा योजना, बदलाव तुलना, भीड़ सारांश और रूट की जानकारी दे सकता हूँ। आप कहाँ जाना चाहते हैं?",
      bn: "নমস্কার! আমি BusMitra AI। আমি যাত্রাপথ পরিকল্পনা, বদল তুলনা, ভিড়ের সারাংশ আর রুটের ব্যাখ্যা দিতে পারি। আপনি কোথায় যেতে চান?",
    }),
  };
}

function helpAnswer(lang) {
  return {
    text: pick(lang, {
      en: "I can help with:\n• Journey planning between two stops\n• Fewer-transfer alternatives\n• Crowd summaries\n• Fares and live delays\n• Route explanations\nTry: \"How do I get from Howrah to Gariahat?\" or \"Which stops are crowded?\"",
      hi: "मैं इनमें मदद कर सकता हूँ:\n• दो स्टॉप के बीच यात्रा योजना\n• कम बदलाव वाले विकल्प\n• भीड़ का सारांश\n• किराया और लाइव देरी\n• रूट की जानकारी\nआज़माएँ: \"Howrah से Gariahat कैसे जाऊँ?\" या \"कौन से स्टॉप पर भीड़ है?\"",
      bn: "আমি এগুলোতে সাহায্য করতে পারি:\n• দুটি স্টপের মধ্যে যাত্রাপথ পরিকল্পনা\n• কম বদলসহ বিকল্প\n• ভিড়ের সারাংশ\n• ভাড়া আর লাইভ দেরি\n• রুটের ব্যাখ্যা\nচেষ্টা করুন: \"Howrah থেকে Gariahat কীভাবে যাব?\" বা \"কোন স্টপে ভিড়?\"",
    }),
  };
}

export function answerQuery(rawQuery, lang = "en") {
  const query = (rawQuery || "").trim();
  const lower = query.toLowerCase();
  const stopIds = detectStops(query);
  const route = detectRoute(query);

  if (isCrowdIntent(lower)) return crowdAnswer(lang);
  if (stopIds.length >= 2 || isJourneyIntent(lower)) return journeyAnswer(lang, stopIds);
  if (isFareIntent(lower)) return fareAnswer(lang, stopIds);
  if (isDelayIntent(lower)) return delayAnswer(lang);
  if (isGreeting(lower)) return greetingAnswer(lang);
  if (route) return explainRouteAnswer(lang, route);
  return helpAnswer(lang);
}

export function buildTransitContext() {
  const routeLines = routes.map((r) => {
    const crowd = routeCrowd(r.id);
    return `${r.code} (${r.name}, every ${r.frequencyMins} min, crowd ${crowd.level}): ${r.stopIds.map(stopName).join(" → ")}`;
  });
  const hotspots = crowdHotspots()
    .slice(0, 3)
    .map((h) => `${h.stopName} (${h.level}, ${h.count} reports)`)
    .join("; ");
  return [
    "City: Kolkata. Demo transit network.",
    ...routeLines,
    `Crowd hotspots: ${hotspots}.`,
    `Fleet: ${vehicles.length} active buses.`,
    `Punctuality this week: ${routeSchedule(routes[0].id).length ? "84% on time, 5% early, 11% delayed" : ""}.`,
  ].join("\n");
}

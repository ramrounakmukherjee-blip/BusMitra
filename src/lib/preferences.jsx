import { createContext, useContext } from "react";

export const LANGUAGES = [
  { id: "en", label: "English", short: "EN" },
  { id: "hi", label: "हिन्दी", short: "हिं" },
  { id: "bn", label: "বাংলা", short: "বাং" },
];

const words = {
  en: {
    journeyPlanner: "Journey Planner", liveMap: "Live Map", analytics: "Analytics", assistant: "AI Assistant", tickets: "My Tickets",
    plannerSubtitle: "Point-to-point routes with AI-ranked options", mapSubtitle: "Real-time fleet simulation across 4 routes", analyticsSubtitle: "Crowding, punctuality and route load", assistantSubtitle: "Ask in English, हिन्दी or বাংলা", ticketsSubtitle: "QR passes, concessions and conductor mode",
    workspace: "Workspace", planCompare: "Plan & compare", fleetTracking: "Fleet tracking", opsPunctuality: "Ops & punctuality", bookValidate: "Book & validate", offlineDemo: "Offline-safe demo", offlineDescription: "Simulated GTFS data + local AI fallback. The QR ticket wallet keeps working without Wi-Fi.", fleetLive: "Fleet simulation live",
    kolkataCompanion: "Kolkata transit companion", theme: "Theme", light: "Light", dark: "Dark", system: "System", language: "Language", preferences: "Display preferences", bengalTagline: "আমার শহর, আমার যাত্রা · My city, my journey",
    signIn: "Sign in", signOut: "Sign out", welcomeBack: "Welcome back", createAccount: "Create your account", authContinue: "Sign in to continue your Kolkata journey.", authSave: "Save your BusMitra account for your next ride.", fullName: "Your name", emailAddress: "Email address", password: "Password", googleContinue: "Continue with Google", orEmail: "or with email", newToBusMitra: "New to BusMitra?", alreadyHaveAccount: "Already have an account?", setupRequired: "Sign-in needs Cloudflare Pages Functions and a D1 database. Add Google OAuth credentials to enable Google sign-in.", authLifecycleNote: "Email verification and password reset need an email service before public launch.",
    planJourney: "Plan your journey", liveDepartures: "Live departures", timetable: "Find a timetable", planEyebrow: "Plan your journey", whereToday: "Where to, today?", serviceWindow: "Service window", vehiclesActive: "vehicles active", leaveNow: "Leave now", leaveAt: "Leave at", arriveBy: "Arrive by", getDirections: "Get directions", rankedResults: "Ranked results", sortedBy: "Sorted by time · transfers · crowding",
    stop: "The Stop", ride: "The Ride", controlRoom: "Control Room", theCity: "The City", scrollToRide: "scroll to ride", openApp: "Open app",
    introTitle: "Your city, on time.", introBody: "Live arrivals, route planning and tickets for every bus in the city.", planBoard: "From door to gate, in one flow.", planBody: "Plan the trip, scan the QR pass and board — no queue at the counter.", networkTitle: "The network at a glance.", networkBody: "Crowding, punctuality and route load in real time, with an assistant that answers in your language.", cityTitle: "One app for the whole city.", cityBody: "Built for Kolkata commuters, conductors and everyone who keeps the buses moving.", openBusMitra: "Open BusMitra",
  },
  hi: {
    journeyPlanner: "यात्रा योजनाकार", liveMap: "लाइव नक्शा", analytics: "विश्लेषण", assistant: "AI सहायक", tickets: "मेरे टिकट",
    plannerSubtitle: "AI से सुझाए गए रास्ते", mapSubtitle: "4 मार्गों पर बसों की लाइव स्थिति", analyticsSubtitle: "भीड़, समयपालन और मार्ग की जानकारी", assistantSubtitle: "हिन्दी, বাংলা या English में पूछें", ticketsSubtitle: "QR पास, रियायतें और कंडक्टर मोड",
    workspace: "कार्यस्थल", planCompare: "योजना और तुलना", fleetTracking: "बस ट्रैकिंग", opsPunctuality: "संचालन और समयपालन", bookValidate: "बुक और सत्यापन", offlineDemo: "ऑफ़लाइन डेमो", offlineDescription: "सिम्युलेटेड GTFS और स्थानीय AI। QR टिकट वॉलेट बिना Wi-Fi भी काम करता है।", fleetLive: "बस नेटवर्क लाइव",
    kolkataCompanion: "कोलकाता का ट्रांज़िट साथी", theme: "थीम", light: "लाइट", dark: "डार्क", system: "सिस्टम", language: "भाषा", preferences: "डिस्प्ले सेटिंग", bengalTagline: "আমার শহর, আমার যাত্রা · मेरा शहर, मेरी यात्रा",
    signIn: "साइन इन", signOut: "साइन आउट", welcomeBack: "वापसी पर स्वागत है", createAccount: "अपना खाता बनाएँ", authContinue: "कोलकाता की यात्रा जारी रखने के लिए साइन इन करें।", authSave: "अपनी BusMitra जानकारी अगली यात्रा के लिए सुरक्षित रखें।", fullName: "आपका नाम", emailAddress: "ईमेल पता", password: "पासवर्ड", googleContinue: "Google से जारी रखें", orEmail: "या ईमेल से", newToBusMitra: "BusMitra पर नए हैं?", alreadyHaveAccount: "पहले से खाता है?", setupRequired: "साइन इन के लिए Cloudflare Pages Functions और D1 डेटाबेस सेटअप करें। Google साइन इन के लिए OAuth विवरण जोड़ें।", authLifecycleNote: "सार्वजनिक लॉन्च से पहले ईमेल सत्यापन और पासवर्ड रीसेट के लिए ईमेल सेवा जोड़ें।",
    planJourney: "अपनी यात्रा की योजना", liveDepartures: "लाइव प्रस्थान", timetable: "समय-सारणी देखें", planEyebrow: "अपनी यात्रा की योजना", whereToday: "आज कहाँ जाना है?", serviceWindow: "सेवा का समय", vehiclesActive: "बसें सक्रिय", leaveNow: "अभी निकलें", leaveAt: "इस समय निकलें", arriveBy: "इस समय तक पहुँचें", getDirections: "रास्ता देखें", rankedResults: "सुझाए गए रास्ते", sortedBy: "समय · बदलाव · भीड़ के अनुसार",
    stop: "बस स्टॉप", ride: "सफ़र", controlRoom: "नियंत्रण कक्ष", theCity: "शहर", scrollToRide: "सफ़र के लिए स्क्रॉल करें", openApp: "ऐप खोलें",
    introTitle: "आपका शहर, समय पर।", introBody: "शहर की हर बस के लाइव आगमन, मार्ग योजना और टिकट।", planBoard: "घर से मंज़िल तक, एक ही सफ़र में।", planBody: "यात्रा की योजना बनाएँ, QR पास स्कैन करें और चढ़ें — काउंटर की कतार नहीं।", networkTitle: "पूरा नेटवर्क, एक नज़र में।", networkBody: "भीड़, समयपालन और मार्ग की लाइव जानकारी — आपकी भाषा में जवाब देने वाला सहायक।", cityTitle: "पूरे शहर के लिए एक ऐप।", cityBody: "कोलकाता के यात्रियों, कंडक्टरों और बस सेवा से जुड़े सभी लोगों के लिए।", openBusMitra: "BusMitra खोलें",
  },
  bn: {
    journeyPlanner: "যাত্রা পরিকল্পনা", liveMap: "লাইভ মানচিত্র", analytics: "পরিসংখ্যান", assistant: "AI সহায়ক", tickets: "আমার টিকিট",
    plannerSubtitle: "AI-র সাজানো যাত্রাপথ", mapSubtitle: "৪টি রুটে বাসের সরাসরি অবস্থান", analyticsSubtitle: "ভিড়, সময়ানুবর্তিতা ও রুটের চাপ", assistantSubtitle: "বাংলা, हिन्दी বা English-এ জিজ্ঞাসা করুন", ticketsSubtitle: "QR পাস, ছাড় ও কন্ডাক্টর মোড",
    workspace: "কাজের জায়গা", planCompare: "পরিকল্পনা ও তুলনা", fleetTracking: "বাস ট্র্যাকিং", opsPunctuality: "পরিচালনা ও সময়ানুবর্তিতা", bookValidate: "বুক ও যাচাই", offlineDemo: "অফলাইন-সক্ষম ডেমো", offlineDescription: "সিমুলেটেড GTFS ও স্থানীয় AI। Wi-Fi ছাড়াও QR টিকিট ওয়ালেট কাজ করে।", fleetLive: "বাস পরিষেবা লাইভ",
    kolkataCompanion: "কলকাতার যাতায়াতের সঙ্গী", theme: "থিম", light: "লাইট", dark: "ডার্ক", system: "সিস্টেম", language: "ভাষা", preferences: "প্রদর্শন পছন্দ", bengalTagline: "আমার শহর, আমার যাত্রা",
    signIn: "সাইন ইন", signOut: "সাইন আউট", welcomeBack: "আবার স্বাগতম", createAccount: "অ্যাকাউন্ট তৈরি করুন", authContinue: "কলকাতার যাত্রা চালিয়ে যেতে সাইন ইন করুন।", authSave: "পরের যাত্রার জন্য BusMitra অ্যাকাউন্ট সংরক্ষণ করুন।", fullName: "আপনার নাম", emailAddress: "ইমেল ঠিকানা", password: "পাসওয়ার্ড", googleContinue: "Google দিয়ে চালিয়ে যান", orEmail: "অথবা ইমেল দিয়ে", newToBusMitra: "BusMitra-তে নতুন?", alreadyHaveAccount: "আগে থেকেই অ্যাকাউন্ট আছে?", setupRequired: "সাইন ইন চালু করতে Cloudflare Pages Functions ও D1 ডেটাবেস সেটআপ করুন। Google সাইন ইন-এর জন্য OAuth তথ্য যোগ করুন।", authLifecycleNote: "সবার জন্য চালুর আগে ইমেল যাচাই ও পাসওয়ার্ড রিসেটের জন্য একটি ইমেল পরিষেবা যোগ করুন।",
    planJourney: "যাত্রার পরিকল্পনা করুন", liveDepartures: "লাইভ বাস ছাড়ার সময়", timetable: "সময়সূচি দেখুন", planEyebrow: "আপনার যাত্রার পরিকল্পনা", whereToday: "আজ কোথায় যাবেন?", serviceWindow: "পরিষেবার সময়", vehiclesActive: "টি বাস চলছে", leaveNow: "এখনই রওনা দিন", leaveAt: "এই সময়ে রওনা দিন", arriveBy: "এই সময়ের মধ্যে পৌঁছান", getDirections: "দিকনির্দেশ পান", rankedResults: "সেরা যাত্রাপথ", sortedBy: "সময় · বদল · ভিড় অনুযায়ী",
    stop: "বাসস্টপ", ride: "যাত্রা", controlRoom: "নিয়ন্ত্রণ কক্ষ", theCity: "শহর", scrollToRide: "যাত্রা দেখতে স্ক্রোল করুন", openApp: "অ্যাপ খুলুন",
    introTitle: "আপনার শহর, সময়মতো।", introBody: "শহরের প্রতিটি বাসের লাইভ আগমন, রুট পরিকল্পনা ও টিকিট।", planBoard: "বাড়ি থেকে গন্তব্য, একসঙ্গেই।", planBody: "যাত্রা ঠিক করুন, QR পাস স্ক্যান করে উঠে পড়ুন — কাউন্টারে লাইন নেই।", networkTitle: "এক নজরে গোটা নেটওয়ার্ক।", networkBody: "ভিড়, সময়ানুবর্তিতা ও রুটের লাইভ তথ্য — আপনার ভাষায় উত্তর দেয় সহায়ক।", cityTitle: "গোটা শহরের জন্য এক অ্যাপ।", cityBody: "কলকাতার যাত্রী, কন্ডাক্টর এবং বাস পরিষেবার সঙ্গে যুক্ত সবার জন্য।", openBusMitra: "BusMitra খুলুন",
  },
};

export const PreferenceContext = createContext({ language: "en", setLanguage() {}, theme: "system", setTheme() {} });
export function usePreferences() { return useContext(PreferenceContext); }
export function getText(language, key) { return words[language]?.[key] || words.en[key] || key; }
export function useT() {
  const { language } = usePreferences();
  return (key) => words[language]?.[key] || words.en[key] || key;
}

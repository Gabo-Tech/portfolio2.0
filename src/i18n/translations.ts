export const LOCALES = ["en", "de", "es"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  de: "Deutsch",
  es: "Español",
};

export const OG_LOCALE: Record<Locale, string> = {
  en: "en_US",
  de: "de_DE",
  es: "es_ES",
};

export const HTML_LANG: Record<Locale, string> = {
  en: "en",
  de: "de",
  es: "es-ES",
};

export function localePath(locale: Locale, path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return clean;
  return `/${locale}${clean === "/" ? "/" : clean}`;
}

export type Scene = {
  id: string;
  eyebrow: string;
  title: string;
  lines: string[];
  extraChips?: string[];
};

export type Principle = {
  title: string;
  body: string;
};

export type Translations = {
  meta: {
    title: string;
    description: string;
  };
  skipLink: string;
  loaderLabel: string;
  hireMe: {
    label: string;
    ariaLabel: string;
  };
  autoScroll: {
    pause: string;
    resume: string;
  };
  hero: {
    sr: string;
    phrases: string[];
    scrollHint: string;
  };
  storyScrollBackHint: string;
  storyAriaLabel: string;
  navAriaLabel: string;
  navItems: { id: string; num: string; label: string }[];
  navItemAria: (num: string, label: string) => string;
  scenes: Record<string, Scene>;
  principles: Principle[];
  finalCta: {
    email: string;
    emailAria: (email: string) => string;
    linkedin: string;
    linkedinAria: string;
    cv: string;
    cvAria: string;
  };
  socials: {
    linkedinAria: string;
    githubAria: string;
    emailAria: (email: string) => string;
  };
  copyEmail: {
    button: string;
    buttonTitle: string;
    buttonAria: (email: string) => string;
    copied: string;
    failed: string;
  };
  contactPermitText: string;
  langSwitcher: {
    ariaLabel: string;
    current: (label: string) => string;
  };
  themeToggle: {
    ariaLabel: string;
    toLight: string;
    toDark: string;
  };
};

const SCENE_IDS = [
  "valencia",
  "automation",
  "realization",
  "leap",
  "futuria",
  "beyondbmi",
  "iriusrisk",
  "switzerland",
  "shipping",
  "principles",
  "final",
] as const;

export type SceneId = (typeof SCENE_IDS)[number];

export const SCENE_ORDER: readonly SceneId[] = SCENE_IDS;

const en: Translations = {
  meta: {
    title: "Gabriel Clemente — Full-Stack JS/TS Engineer | Zurich",
    description:
      "Full-stack JavaScript and TypeScript engineer (React, Node, AWS). Startup SaaS, healthtech, and cybersecurity work — IriusRisk, Beyondbmi. Zurich, Swiss B-permit to 2030.",
  },
  skipLink: "Skip to content",
  loaderLabel: "A Story Loading",
  hireMe: {
    label: "Contact me",
    ariaLabel: "Jump to contact and resume",
  },
  autoScroll: {
    pause: "Pause auto-scroll",
    resume: "Resume auto-scroll",
  },
  hero: {
    sr: "Gabriel Clemente, full-stack engineer (TypeScript, React, Node), open to hire in Zurich, Zug, or remote. Scroll for the full professional story.",
    phrases: [
      "HI, I'M GABRIEL",
      "FULL-STACK JS / TS DEVELOPER",
      "STARTUPS · HEALTHTECH · CYBERSECURITY ",
      "HERE IS MY STORY",
    ],
    scrollHint: "scroll to enter",
  },
  storyScrollBackHint:
    "This story only scrolls forward. Use the timeline on the right to jump back, or keep scrolling down. Auto-scroll still runs until you pause it.",
  storyAriaLabel: "Career story by Gabriel Clemente",
  navAriaLabel: "Story timeline",
  navItems: [
    { id: "valencia", num: "01", label: "Origin" },
    { id: "automation", num: "02", label: "Automation" },
    { id: "realization", num: "03", label: "Realization" },
    { id: "leap", num: "04", label: "The Leap" },
    { id: "futuria", num: "05", label: "Full-Stack Automation Developer" },
    { id: "beyondbmi", num: "06", label: "Full-Stack Software Engineer" },
    { id: "iriusrisk", num: "07", label: "Frontend Engineer" },
    { id: "switzerland", num: "08", label: "Switzerland" },
    { id: "shipping", num: "09", label: "Shipping" },
    { id: "principles", num: "10", label: "Principles" },
    { id: "final", num: "11", label: "Open to Hire" },
  ],
  navItemAria: (num, label) => `Go to chapter ${num}: ${label}`,
  scenes: {
    valencia: {
      id: "valencia",
      eyebrow: "01 / Origin | Spain",
      title: "Origin",
      lines: [
        "I started in Valencia as a professional pianist and graphic artist, building discipline through years of deliberate practice.",
        "That creative foundation now drives how I build products: clear communication, craft, and attention to detail.",
      ],
    },
    automation: {
      id: "automation",
      eyebrow: "02 / Spark | First Automation Systems",
      title: "The Automation Spark",
      lines: [
        "When demand outgrew manual work in my customization business, I built my first automations to keep quality high.",
        "Since then I have approached software the same way: remove bottlenecks, automate repetitive tasks, and scale output.",
      ],
    },
    realization: {
      id: "realization",
      eyebrow: "03 / Realization | Build, Don't Drift",
      title: "The Realization",
      lines: [
        "After traveling and working across different roles, I made a clear decision: build software full-time and own outcomes end to end.",
      ],
    },
    leap: {
      id: "leap",
      eyebrow: "04 / GABO LLC | Self-employed | Oct 2021 - Nov 2022",
      title: "The Leap",
      lines: [
        "Under my US-registered company GABO LLC, I worked as a full-stack developer for a mix of clients and repeat customers.",
        "I delivered e-commerce and corporate sites with a strong SEO focus, from greenfield JavaScript builds to WordPress, PHP, and tailored stacks.",
      ],
      extraChips: ["GABO LLC, USA", "Oct 2021 - Nov 2022", "Remote | SEO-first delivery"],
    },
    futuria: {
      id: "futuria",
      eyebrow: "05 / Futuria → Rehubik | Contractor | Oct 2021 - Nov 2022",
      title: "Full-Stack Automation Developer",
      lines: [
        "Futuria Services brought me in for Rehubik, a Spanish renovation company working with IKEA, through GABO LLC. Their lead pipeline was manual: WordPress form data had to be exported and handled by hand.",
        "I built a WordPress plugin and connected workflows across Google Sheets and Google Apps Script so routing, triggers, and customer emails ran automatically. Where we needed heavier logic or external tools, I used Python.",
        "After launch, the team could steer most follow-up from a spreadsheet instead of copy-paste and one-off exports.",
      ],
    },
    beyondbmi: {
      id: "beyondbmi",
      eyebrow: "06 / Beyondbmi | Dublin | Contractor, full-time hours | Nov 2022 - Apr 2024",
      title: "Full-Stack Software Engineer",
      lines: [
        "Beyondbmi is a healthtech SaaS for online weight-loss care: video appointments, therapeutic integrations, pharmacy-linked prescriptions, and patient tracking.",
        "I shipped full-stack features across patient signup, clinician tools, trackers, and video flows. I also built scheduling and reminder automations on AWS Lambda with Twilio and MessageBird so patients were less likely to miss appointments.",
        "I had never used Angular before joining. I learned it on the job and shipped my first production task within the first week.",
      ],
      extraChips: ["Dublin, Ireland", "Healthtech", "Clinical tooling"],
    },
    iriusrisk: {
      id: "iriusrisk",
      eyebrow: "07 / IriusRisk | Full-time employee | Oct 2024 - Oct 2025",
      title: "Frontend Engineer",
      lines: [
        "IriusRisk is a SaaS platform that helps companies automate threat modeling and strengthen security posture. I was on the team that shipped the first drag-and-drop diagram editor for enterprise security workflows.",
        "I owned complex React and TypeScript UI: large diagrams, intricate state, backend integration, new forms, and editor features. I cleared 100+ editor bugs over about six months, tightened UX, and redesigned product domain pages end to end for clearer navigation.",
      ],
      extraChips: ["Spain | Scale-up", "Threat-modeling SaaS", "Enterprise diagram editor"],
    },
    switzerland: {
      id: "switzerland",
      eyebrow: "08 / Switzerland | Availability",
      title: "Arrival in Switzerland",
      lines: [
        "Swiss B permit through 2030: authorized to live and work in Switzerland with no sponsorship needed for Swiss employers.",
        "Based in central Zurich (~two tram stops from Hauptbahnhof) since November 2025; planning a move to Baar, canton Zug.",
        "Languages I work in: native English, Spanish, and Valencian; fluent Dutch and Portuguese; beginner German, improving steadily.",
        "I am especially interested in startups and scaleups in healthtech, cybersecurity, and SaaS. Remote-first works well for me, or hybrid and onsite across Switzerland, the EU, and worldwide remote.",
      ],
    },
    shipping: {
      id: "shipping",
      eyebrow: "09 / Current Work | Shipping in Public",
      title: "Continued Shipping",
      lines: [
        "I keep shipping production work while interviewing, so my delivery engine stays active.",
        "I built Puto Pulse (putopulse.org) to 500+ subscribers with automated content, email, and social workflows.",
        "I shipped arturorodes.com and published frontend-auto-cms so teams can edit and deploy copy without developer bottlenecks.",
      ],
    },
    principles: {
      id: "principles",
      eyebrow: "10 / Engineering Principles",
      title: "How I Build",
      lines: [
        "My principles are practical: fast onboarding, reliable delivery, and maintainable code.",
        "These standards are what I bring into every team and every sprint.",
      ],
    },
    final: {
      id: "final",
      eyebrow: "11 / Open to Hire",
      title: "Open to Your Team",
      lines: [
        "Full-stack JavaScript and TypeScript engineer: I ship complex product work fast in startup SaaS, especially healthtech, cybersecurity, and automation-heavy stacks.",
        "Open to full-time or contract-to-hire, remote-first, hybrid, or onsite. First preference: Zurich or Zug area; also Switzerland-wide, EU, and worldwide remote.",
        "Contact: sendmessage@gabo.email | Swiss B-permit to 2030.",
      ],
    },
  },
  principles: [
    {
      title: "Code humans can read",
      body: "Reviewable PRs, typed contracts, and clear naming over clever tricks.",
    },
    {
      title: "Automate everything",
      body: "Build once, run many times. I automate repetitive delivery work by default.",
    },
    {
      title: "Security & user protection",
      body: "Shipped to a threat-modeling platform used by enterprise security teams.",
    },
    {
      title: "Full-stack ownership",
      body: "Comfortable from UI to deploy. I own features end to end.",
    },
    {
      title: "Fast onboarding",
      body: "I onboard quickly and ship value early in mature codebases.",
    },
  ],
  finalCta: {
    email: "Email Me",
    emailAria: (email) => `Email Gabriel Clemente at ${email}`,
    linkedin: "LinkedIn",
    linkedinAria: "Gabriel Clemente on LinkedIn (opens in a new tab)",
    cv: "Download CV (PDF)",
    cvAria: "Download CV as PDF (opens in a new tab)",
  },
  socials: {
    linkedinAria: "LinkedIn profile (opens in a new tab)",
    githubAria: "GitHub profile (opens in a new tab)",
    emailAria: (email) => `Email ${email}`,
  },
  copyEmail: {
    button: "Copy email address",
    buttonTitle: "Copy email address",
    buttonAria: (email) => `Copy email address ${email} to clipboard`,
    copied: "Email copied",
    failed: "Copy failed",
  },
  contactPermitText: "Swiss B-permit to 2030.",
  langSwitcher: {
    ariaLabel: "Language",
    current: (label) => `Current language: ${label}`,
  },
  themeToggle: {
    ariaLabel: "Toggle color theme",
    toLight: "Switch to light mode",
    toDark: "Switch to dark mode",
  },
};

const de: Translations = {
  meta: {
    title: "Gabriel Clemente — Full-Stack JS/TS Entwickler | Zürich",
    description:
      "Full-Stack JavaScript- und TypeScript-Entwickler (React, Node, AWS). Startup-SaaS, Healthtech und Cybersecurity-Arbeit — IriusRisk, Beyondbmi. Zürich, Schweizer B-Bewilligung bis 2030.",
  },
  skipLink: "Zum Inhalt springen",
  loaderLabel: "Eine Geschichte lädt",
  hireMe: {
    label: "Kontakt",
    ariaLabel: "Zum Kontakt und Lebenslauf springen",
  },
  autoScroll: {
    pause: "Auto-Scroll pausieren",
    resume: "Auto-Scroll fortsetzen",
  },
  hero: {
    sr: "Gabriel Clemente, Full-Stack-Entwickler (TypeScript, React, Node), offen für Anstellung in Zürich, Zug oder remote. Scrollen für die ganze berufliche Geschichte.",
    phrases: [
      "HALLO, ICH BIN GABRIEL",
      "FULL-STACK JS / TS ENTWICKLER",
      "STARTUPS · HEALTHTECH · CYBERSECURITY ",
      "HIER IST MEINE GESCHICHTE",
    ],
    scrollHint: "scrollen zum Eintreten",
  },
  storyScrollBackHint:
    "Diese Geschichte scrollt nur vorwärts. Nutze die Timeline rechts, um zurückzuspringen, oder scroll weiter nach unten. Auto-Scroll läuft weiter, bis du pausierst.",
  storyAriaLabel: "Berufliche Geschichte von Gabriel Clemente",
  navAriaLabel: "Story-Timeline",
  navItems: [
    { id: "valencia", num: "01", label: "Ursprung" },
    { id: "automation", num: "02", label: "Automatisierung" },
    { id: "realization", num: "03", label: "Erkenntnis" },
    { id: "leap", num: "04", label: "Der Sprung" },
    { id: "futuria", num: "05", label: "Full-Stack Automation-Entwickler" },
    { id: "beyondbmi", num: "06", label: "Full-Stack Software-Engineer" },
    { id: "iriusrisk", num: "07", label: "Frontend-Engineer" },
    { id: "switzerland", num: "08", label: "Schweiz" },
    { id: "shipping", num: "09", label: "Liefern" },
    { id: "principles", num: "10", label: "Prinzipien" },
    { id: "final", num: "11", label: "Offen für Rollen" },
  ],
  navItemAria: (num, label) => `Zu Kapitel ${num}: ${label}`,
  scenes: {
    valencia: {
      id: "valencia",
      eyebrow: "01 / Ursprung | Spanien",
      title: "Ursprung",
      lines: [
        "Ich begann in Valencia als professioneller Pianist und Grafikkünstler und baute durch Jahre bewusster Übung Disziplin auf.",
        "Diese kreative Grundlage prägt heute, wie ich Produkte baue: klare Kommunikation, Handwerk und Liebe zum Detail.",
      ],
    },
    automation: {
      id: "automation",
      eyebrow: "02 / Funke | Erste Automatisierungssysteme",
      title: "Der Automatisierungsfunke",
      lines: [
        "Als die Nachfrage in meinem Personalisierungsgeschäft die manuelle Arbeit überstieg, baute ich meine ersten Automatisierungen, um die Qualität hochzuhalten.",
        "Seitdem gehe ich Software genauso an: Engpässe entfernen, repetitive Aufgaben automatisieren und Output skalieren.",
      ],
    },
    realization: {
      id: "realization",
      eyebrow: "03 / Erkenntnis | Bauen, nicht treiben",
      title: "Die Erkenntnis",
      lines: [
        "Nach Reisen und verschiedenen Rollen traf ich eine klare Entscheidung: Software in Vollzeit bauen und Ergebnisse durchgehend verantworten.",
      ],
    },
    leap: {
      id: "leap",
      eyebrow: "04 / GABO LLC | Selbstständig | Okt 2021 - Nov 2022",
      title: "Der Sprung",
      lines: [
        "Unter meiner US-registrierten Firma GABO LLC arbeitete ich als Full-Stack-Entwickler für eine Mischung aus Kunden und Stammkunden.",
        "Ich lieferte E-Commerce- und Unternehmensseiten mit starkem SEO-Fokus, von Greenfield-JavaScript-Projekten bis WordPress, PHP und massgeschneiderten Stacks.",
      ],
      extraChips: ["GABO LLC, USA", "Okt 2021 - Nov 2022", "Remote | SEO-first"],
    },
    futuria: {
      id: "futuria",
      eyebrow: "05 / Futuria → Rehubik | Auftragnehmer | Okt 2021 - Nov 2022",
      title: "Full-Stack Automation-Entwickler",
      lines: [
        "Futuria Services holte mich für Rehubik – ein spanisches Renovierungsunternehmen, das mit IKEA arbeitet – über GABO LLC ins Boot. Ihre Lead-Pipeline war manuell: WordPress-Formulardaten mussten exportiert und von Hand bearbeitet werden.",
        "Ich baute ein WordPress-Plugin und verband Workflows über Google Sheets und Google Apps Script, sodass Routing, Trigger und Kunden-E-Mails automatisch liefen. Wo wir schwerere Logik oder externe Tools brauchten, nutzte ich Python.",
        "Nach dem Launch konnte das Team den Grossteil des Follow-ups aus einer Tabelle steuern, statt zu kopieren, einzufügen und einmalig zu exportieren.",
      ],
    },
    beyondbmi: {
      id: "beyondbmi",
      eyebrow: "06 / Beyondbmi | Dublin | Auftragnehmer, Vollzeitstunden | Nov 2022 - Apr 2024",
      title: "Full-Stack Software-Engineer",
      lines: [
        "Beyondbmi ist eine Healthtech-SaaS für Online-Gewichtsabnahmebetreuung: Videotermine, therapeutische Integrationen, apothekenangebundene Rezepte und Patiententracking.",
        "Ich lieferte Full-Stack-Features bei Patientenanmeldung, Tools für Klinikpersonal, Trackern und Video-Flows. Ausserdem baute ich Termin- und Erinnerungsautomatisierungen auf AWS Lambda mit Twilio und MessageBird, damit Patienten Termine seltener verpassten.",
        "Vor Beyondbmi hatte ich Angular noch nie genutzt. Ich lernte es im Job und lieferte meine erste Produktionsaufgabe schon in der ersten Woche.",
      ],
      extraChips: ["Dublin, Irland", "Healthtech", "Klinik-Tooling"],
    },
    iriusrisk: {
      id: "iriusrisk",
      eyebrow: "07 / IriusRisk | Festangestellt | Okt 2024 - Okt 2025",
      title: "Frontend-Engineer",
      lines: [
        "IriusRisk ist eine SaaS-Plattform, die Unternehmen hilft, Threat Modeling zu automatisieren und ihre Sicherheitslage zu stärken. Ich war im Team, das den ersten Drag-and-Drop-Diagramm-Editor für Enterprise-Security-Workflows lieferte.",
        "Ich verantwortete komplexes React- und TypeScript-UI: grosse Diagramme, verschachtelten State, Backend-Integration, neue Formulare und Editor-Features. Ich beseitigte über sechs Monate mehr als 100 Editor-Bugs, schärfte die UX und gestaltete Produktdomänen-Seiten von Grund auf neu für klarere Navigation.",
      ],
      extraChips: ["Spanien | Scale-up", "Threat-Modeling-SaaS", "Enterprise-Diagramm-Editor"],
    },
    switzerland: {
      id: "switzerland",
      eyebrow: "08 / Schweiz | Verfügbarkeit",
      title: "Ankunft in der Schweiz",
      lines: [
        "Schweizer B-Bewilligung bis 2030: berechtigt, in der Schweiz zu leben und zu arbeiten – ohne Sponsoring durch Schweizer Arbeitgeber.",
        "Seit November 2025 in zentralem Zürich (~zwei Tramstationen vom Hauptbahnhof); ein Umzug nach Baar, Kanton Zug ist geplant.",
        "Sprachen, in denen ich arbeite: Englisch, Spanisch und Valencianisch (Muttersprache); fliessend Niederländisch und Portugiesisch; Anfänger Deutsch, mit stetigem Fortschritt.",
        "Mich interessieren besonders Startups und Scaleups in Healthtech, Cybersecurity und SaaS. Remote-first funktioniert gut, ebenso Hybrid und vor Ort in der Schweiz, EU sowie weltweit remote.",
      ],
    },
    shipping: {
      id: "shipping",
      eyebrow: "09 / Aktuelle Arbeit | Öffentlich liefern",
      title: "Weiteres Liefern",
      lines: [
        "Ich liefere weiterhin Produktionsarbeit, während ich Vorstellungsgespräche führe, damit mein Liefer-Engine aktiv bleibt.",
        "Ich brachte Puto Pulse (putopulse.org) mit automatisierten Content-, E-Mail- und Social-Workflows auf über 500 Abonnenten.",
        "Ich lieferte arturorodes.com und veröffentlichte frontend-auto-cms, damit Teams Texte ohne Entwickler-Engpässe bearbeiten und deployen können.",
      ],
    },
    principles: {
      id: "principles",
      eyebrow: "10 / Engineering-Prinzipien",
      title: "Wie ich baue",
      lines: [
        "Meine Prinzipien sind praktisch: schnelles Onboarding, zuverlässige Lieferung und wartbarer Code.",
        "Diese Standards bringe ich in jedes Team und jeden Sprint mit.",
      ],
    },
    final: {
      id: "final",
      eyebrow: "11 / Offen für neue Rollen",
      title: "Bereit für dein Team",
      lines: [
        "Full-Stack-Entwickler für JavaScript und TypeScript: Ich liefere komplexe Produktarbeit schnell in Startup-SaaS, vor allem in Healthtech, Cybersecurity und automatisierungsstarken Stacks.",
        "Offen für Festanstellung oder Contract-to-Hire, remote-first, hybrid oder vor Ort. Erste Präferenz: Raum Zürich oder Zug; ebenso schweizweit, EU und weltweit remote.",
        "Kontakt: sendmessage@gabo.email | Schweizer B-Bewilligung bis 2030.",
      ],
    },
  },
  principles: [
    {
      title: "Code, den Menschen lesen können",
      body: "Überprüfbare PRs, typisierte Schnittstellen und klare Namen statt cleverer Tricks.",
    },
    {
      title: "Alles automatisieren",
      body: "Einmal bauen, vielfach nutzen. Ich automatisiere repetitive Lieferarbeit standardmässig.",
    },
    {
      title: "Sicherheit und Nutzerschutz",
      body: "Habe an einer Threat-Modeling-Plattform geliefert, die Enterprise-Security-Teams einsetzen.",
    },
    {
      title: "Full-Stack-Verantwortung",
      body: "Vom UI bis zum Deploy zuhause. Ich verantworte Features durchgehend.",
    },
    {
      title: "Schnelles Onboarding",
      body: "Ich werde schnell produktiv und liefere früh Wert in reifen Codebasen.",
    },
  ],
  finalCta: {
    email: "Schreib mir",
    emailAria: (email) => `Gabriel Clemente per E-Mail erreichen: ${email}`,
    linkedin: "LinkedIn",
    linkedinAria: "Gabriel Clemente auf LinkedIn (öffnet in neuem Tab)",
    cv: "Lebenslauf herunterladen (PDF)",
    cvAria: "Lebenslauf als PDF herunterladen (öffnet in neuem Tab)",
  },
  socials: {
    linkedinAria: "LinkedIn-Profil (öffnet in neuem Tab)",
    githubAria: "GitHub-Profil (öffnet in neuem Tab)",
    emailAria: (email) => `E-Mail an ${email}`,
  },
  copyEmail: {
    button: "E-Mail-Adresse kopieren",
    buttonTitle: "E-Mail-Adresse kopieren",
    buttonAria: (email) => `E-Mail-Adresse ${email} in die Zwischenablage kopieren`,
    copied: "E-Mail kopiert",
    failed: "Kopieren fehlgeschlagen",
  },
  contactPermitText: "Schweizer B-Bewilligung bis 2030.",
  langSwitcher: {
    ariaLabel: "Sprache",
    current: (label) => `Aktuelle Sprache: ${label}`,
  },
  themeToggle: {
    ariaLabel: "Farbschema umschalten",
    toLight: "Zum hellen Modus wechseln",
    toDark: "Zum dunklen Modus wechseln",
  },
};

const es: Translations = {
  meta: {
    title: "Gabriel Clemente — Ingeniero full-stack JS/TS | Zúrich",
    description:
      "Ingeniero full-stack de JavaScript y TypeScript (React, Node, AWS). Trabajo en SaaS startup, healthtech y ciberseguridad — IriusRisk, Beyondbmi. Zúrich, permiso B suizo hasta 2030.",
  },
  skipLink: "Saltar al contenido",
  loaderLabel: "Una historia cargando",
  hireMe: {
    label: "Contáctame",
    ariaLabel: "Saltar al contacto y al currículum",
  },
  autoScroll: {
    pause: "Pausar autoscroll",
    resume: "Reanudar autoscroll",
  },
  hero: {
    sr: "Gabriel Clemente, ingeniero full-stack (TypeScript, React, Node), disponible para contratar en Zúrich, Zug o en remoto. Desplázate para ver toda la trayectoria profesional.",
    phrases: [
      "HOLA, SOY GABRIEL",
      "DESARROLLADOR FULL-STACK JS / TS",
      "STARTUPS · HEALTHTECH · CIBERSEGURIDAD ",
      "ESTA ES MI HISTORIA",
    ],
    scrollHint: "desplázate para entrar",
  },
  storyScrollBackHint:
    "Esta historia solo avanza hacia abajo. Usa la línea temporal a la derecha para volver atrás o sigue desplazándote. El autoscroll sigue hasta que lo pauses.",
  storyAriaLabel: "Trayectoria profesional de Gabriel Clemente",
  navAriaLabel: "Línea temporal de la historia",
  navItems: [
    { id: "valencia", num: "01", label: "Origen" },
    { id: "automation", num: "02", label: "Automatización" },
    { id: "realization", num: "03", label: "Realización" },
    { id: "leap", num: "04", label: "El salto" },
    { id: "futuria", num: "05", label: "Desarrollador full-stack de automatización" },
    { id: "beyondbmi", num: "06", label: "Ingeniero de software full-stack" },
    { id: "iriusrisk", num: "07", label: "Ingeniero frontend" },
    { id: "switzerland", num: "08", label: "Suiza" },
    { id: "shipping", num: "09", label: "Lanzamientos" },
    { id: "principles", num: "10", label: "Principios" },
    { id: "final", num: "11", label: "Disponible" },
  ],
  navItemAria: (num, label) => `Ir al capítulo ${num}: ${label}`,
  scenes: {
    valencia: {
      id: "valencia",
      eyebrow: "01 / Origen | España",
      title: "Origen",
      lines: [
        "Empecé en Valencia como pianista profesional y artista gráfico, construyendo disciplina con años de práctica deliberada.",
        "Esa base creativa hoy guía cómo construyo producto: comunicación clara, oficio y atención al detalle.",
      ],
    },
    automation: {
      id: "automation",
      eyebrow: "02 / Chispa | Primeros sistemas de automatización",
      title: "La chispa de la automatización",
      lines: [
        "Cuando la demanda superó al trabajo manual en mi negocio de personalización, construí mis primeras automatizaciones para mantener la calidad.",
        "Desde entonces enfoco el software igual: eliminar cuellos de botella, automatizar tareas repetitivas y escalar el resultado.",
      ],
    },
    realization: {
      id: "realization",
      eyebrow: "03 / Realización | Construir, no dejarse llevar",
      title: "La realización",
      lines: [
        "Tras viajar y trabajar en distintos roles, tomé una decisión clara: construir software a tiempo completo y asumir resultados de principio a fin.",
      ],
    },
    leap: {
      id: "leap",
      eyebrow: "04 / GABO LLC | Autónomo | Oct 2021 - Nov 2022",
      title: "El salto",
      lines: [
        "Bajo mi empresa registrada en EE. UU., GABO LLC, trabajé como desarrollador full-stack para una mezcla de clientes nuevos y recurrentes.",
        "Entregué webs de e-commerce y corporativas con un fuerte enfoque SEO, desde proyectos JavaScript desde cero hasta WordPress, PHP y stacks a medida.",
      ],
      extraChips: ["GABO LLC, EE. UU.", "Oct 2021 - Nov 2022", "Remoto | SEO primero"],
    },
    futuria: {
      id: "futuria",
      eyebrow: "05 / Futuria → Rehubik | Contratista | Oct 2021 - Nov 2022",
      title: "Desarrollador full-stack de automatización",
      lines: [
        "Futuria Services me incorporó para Rehubik, una empresa española de reformas que trabaja con IKEA, a través de GABO LLC. Su pipeline de leads era manual: los datos del formulario de WordPress había que exportarlos y gestionarlos a mano.",
        "Construí un plugin de WordPress y conecté flujos con Google Sheets y Google Apps Script para que el routing, los triggers y los emails a clientes funcionaran solos. Donde hizo falta lógica más pesada o herramientas externas, usé Python.",
        "Tras el lanzamiento, el equipo podía dirigir casi todo el seguimiento desde una hoja de cálculo, en lugar de copiar y pegar y exportar puntualmente.",
      ],
    },
    beyondbmi: {
      id: "beyondbmi",
      eyebrow: "06 / Beyondbmi | Dublín | Contratista, jornada completa | Nov 2022 - Abr 2024",
      title: "Ingeniero de software full-stack",
      lines: [
        "Beyondbmi es un SaaS de healthtech para tratamiento online de pérdida de peso: videoconsultas, integraciones terapéuticas, recetas vinculadas a farmacia y seguimiento del paciente.",
        "Entregué funcionalidades full-stack en alta de pacientes, herramientas para clínicos, trackers y flujos de vídeo. También construí automatizaciones de programación y recordatorios en AWS Lambda con Twilio y MessageBird para que los pacientes faltaran a menos citas.",
        "Nunca había usado Angular antes de entrar. Lo aprendí en el trabajo y entregué mi primera tarea en producción en la primera semana.",
      ],
      extraChips: ["Dublín, Irlanda", "Healthtech", "Herramientas clínicas"],
    },
    iriusrisk: {
      id: "iriusrisk",
      eyebrow: "07 / IriusRisk | Empleado a tiempo completo | Oct 2024 - Oct 2025",
      title: "Ingeniero frontend",
      lines: [
        "IriusRisk es una plataforma SaaS que ayuda a las empresas a automatizar el threat modeling y reforzar su postura de seguridad. Estuve en el equipo que entregó el primer editor de diagramas drag-and-drop para flujos de seguridad empresariales.",
        "Me hice cargo de UI compleja en React y TypeScript: diagramas grandes, estado intrincado, integración con backend, formularios nuevos y funciones del editor. Cerré más de 100 bugs del editor en unos seis meses, afiné la UX y rediseñé las páginas de dominio del producto de cabo a rabo para una navegación más clara.",
      ],
      extraChips: ["España | Scale-up", "SaaS de threat modeling", "Editor de diagramas empresarial"],
    },
    switzerland: {
      id: "switzerland",
      eyebrow: "08 / Suiza | Disponibilidad",
      title: "Llegada a Suiza",
      lines: [
        "Permiso B suizo hasta 2030: autorizado para vivir y trabajar en Suiza sin necesidad de patrocinio para empleadores suizos.",
        "Vivo en el centro de Zúrich (~dos paradas de tranvía de la Hauptbahnhof) desde noviembre de 2025; planeo mudarme a Baar, cantón de Zug.",
        "Idiomas en los que trabajo: inglés, español y valenciano nativos; neerlandés y portugués fluidos; alemán a nivel inicial, mejorando con constancia.",
        "Me interesan especialmente startups y scaleups en healthtech, ciberseguridad y SaaS. Remote-first me funciona bien, también híbrido y presencial en Suiza, la UE y remoto en todo el mundo.",
      ],
    },
    shipping: {
      id: "shipping",
      eyebrow: "09 / Trabajo actual | Lanzando en público",
      title: "Sigo lanzando",
      lines: [
        "Sigo entregando trabajo de producción mientras hago entrevistas, para que mi motor de delivery se mantenga activo.",
        "Llevé Puto Pulse (putopulse.org) a más de 500 suscriptores con flujos automatizados de contenido, email y redes sociales.",
        "Lancé arturorodes.com y publiqué frontend-auto-cms para que los equipos puedan editar y desplegar copia sin cuellos de botella de desarrolladores.",
      ],
    },
    principles: {
      id: "principles",
      eyebrow: "10 / Principios de ingeniería",
      title: "Cómo construyo",
      lines: [
        "Mis principios son prácticos: onboarding rápido, entrega fiable y código mantenible.",
        "Estos estándares son los que llevo a cada equipo y a cada sprint.",
      ],
    },
    final: {
      id: "final",
      eyebrow: "11 / Disponible para contratar",
      title: "Listo para tu equipo",
      lines: [
        "Desarrollador full-stack de JavaScript y TypeScript: entrego trabajo de producto complejo rápido en SaaS startup, especialmente en healthtech, ciberseguridad y stacks con mucha automatización.",
        "Abierto a posiciones a tiempo completo o contract-to-hire, remote-first, híbrido o presencial. Primera preferencia: zona de Zúrich o Zug; también toda Suiza, UE y remoto en todo el mundo.",
        "Contacto: sendmessage@gabo.email | Permiso B suizo hasta 2030.",
      ],
    },
  },
  principles: [
    {
      title: "Código que las personas pueden leer",
      body: "PRs revisables, contratos tipados y nombres claros antes que trucos ingeniosos.",
    },
    {
      title: "Automatizar todo",
      body: "Construir una vez, ejecutar muchas. Automatizo el trabajo repetitivo de delivery por defecto.",
    },
    {
      title: "Seguridad y protección del usuario",
      body: "He entregado en una plataforma de threat modeling usada por equipos de seguridad empresariales.",
    },
    {
      title: "Propiedad full-stack",
      body: "Cómodo desde la UI hasta el deploy. Asumo features de cabo a rabo.",
    },
    {
      title: "Onboarding rápido",
      body: "Me incorporo rápido y aporto valor temprano en bases de código maduras.",
    },
  ],
  finalCta: {
    email: "Escríbeme",
    emailAria: (email) => `Escribir a Gabriel Clemente: ${email}`,
    linkedin: "LinkedIn",
    linkedinAria: "Gabriel Clemente en LinkedIn (se abre en pestaña nueva)",
    cv: "Descargar CV (PDF)",
    cvAria: "Descargar CV en PDF (se abre en pestaña nueva)",
  },
  socials: {
    linkedinAria: "Perfil de LinkedIn (se abre en pestaña nueva)",
    githubAria: "Perfil de GitHub (se abre en pestaña nueva)",
    emailAria: (email) => `Escribir a ${email}`,
  },
  copyEmail: {
    button: "Copiar dirección de email",
    buttonTitle: "Copiar dirección de email",
    buttonAria: (email) => `Copiar la dirección de email ${email} al portapapeles`,
    copied: "Email copiado",
    failed: "No se pudo copiar",
  },
  contactPermitText: "Permiso B suizo hasta 2030.",
  langSwitcher: {
    ariaLabel: "Idioma",
    current: (label) => `Idioma actual: ${label}`,
  },
  themeToggle: {
    ariaLabel: "Cambiar tema de color",
    toLight: "Cambiar al modo claro",
    toDark: "Cambiar al modo oscuro",
  },
};

export const TRANSLATIONS: Record<Locale, Translations> = { en, de, es };

export function useTranslations(locale: Locale): Translations {
  return TRANSLATIONS[locale] ?? TRANSLATIONS[DEFAULT_LOCALE];
}

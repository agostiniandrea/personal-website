type Locale = "en" | "it";

const strings = {
  en: {
    businessKvkLabel: "KVK:",
    businessVatLabel: "VAT ID:",
    christmasForestAria: "Christmas Forest 2026 progress",
    christmasForestBody:
      "This December the Forest grows in two ways: one tree I plant myself every day, and two trees for every meaningful contribution. Together they carry the forest towards the Christmas goal.",
    christmasForestBodyDream:
      "These past weeks the Forest grew in two ways: one tree I plant myself every day, and two trees for every meaningful contribution. Together, and thanks to everyone who took part, they carried the forest past the Dream Goal.",
    christmasForestBodyReached:
      "This December the Forest grows in two ways: one tree I plant myself every day, and two trees for every meaningful contribution. Together they carried the forest past the Christmas goal, and now they carry it towards the Christmas Dream.",
    christmasForestCelebrateTitle: (goal: number) =>
      `${goal} trees. Christmas goal achieved!`,
    christmasForestDreamLabel: "Dream Goal",
    christmasForestDreamLegend: (goal: number) => `${goal} trees: Dream Goal`,
    christmasForestDreamNote: (goal: number) => `Dream Goal: ${goal}`,
    christmasForestDreamReached: "Dream Goal reached. Thank you.",
    christmasForestDreamSupport: (dream: number) =>
      `Together, we’ve grown beyond our ${dream}-tree dream goal. And we’re just getting started.`,
    christmasForestDreamTitle: (dream: number) =>
      `${dream} Trees. One Growing Community.`,
    christmasForestFinalPush: (count: number) =>
      count === 1
        ? "Let’s make that final tree happen!"
        : `Let’s make those final ${count} trees happen!`,
    christmasForestGoalsExplain: (goal: number, dream: number) =>
      `The goal is ${goal} trees by Christmas. Once it is reached, the forest keeps growing towards the ${dream} Dream Goal.`,
    christmasForestGoalLabel: "Christmas goal",
    christmasForestGoalLegend: (goal: number) =>
      `${goal} trees: Christmas goal`,
    christmasForestGoalReached: "Christmas goal reached",
    christmasForestLabel: "Christmas Forest 2026",
    christmasForestNextStop: (dream: number) =>
      `Next stop: ${dream} – Christmas Dream.`,
    christmasForestNote:
      "Live count from Tree-Nation: only trees already planted are counted.",
    christmasForestPeriod: "1 December – 6 January",
    christmasForestReachedShort: "Reached",
    christmasForestToGo: (count: number) =>
      `${count} ${count === 1 ? "tree" : "trees"} to go`,
    christmasForestToDream: (count: number) =>
      `${count} ${count === 1 ? "tree" : "trees"} to the Dream Goal`,
    christmasForestToGoal: (count: number) =>
      `${count} ${count === 1 ? "tree" : "trees"} to the Christmas goal`,
    closeMenu: "Close menu",
    co2LifetimeSuffix: "lifetime estimate",
    co2TooltipBody:
      "Estimated CO₂ capture over the trees’ expected lifetime, based on Tree-Nation data.",
    co2TooltipLabel: "About the CO₂ estimate",
    feedbackNudgeBody:
      "Your feedback helps improve this portfolio and fund real trees.",
    feedbackNudgeCta: "See how it grows",
    feedbackNudgeDismiss: "Dismiss feedback prompt",
    feedbackNudgeTitle: "Your feedback helps grow real trees.",
    forestFeedbackImpactTitle: "Feedback impact",
    forestPerContribution: (perContribution: number) =>
      `${perContribution} trees planted for each`,
    forestFeedbackTrees: (trees: number) =>
      `${trees} trees grown through portfolio feedback`,
    forestCertifiedLabel: "Certified by Tree-Nation: show the official counter",
    forestCertifiedNote: "Tree-Nation’s count may differ from this site.",
    forestContributions: (count: number) =>
      `${count} meaningful ${count === 1 ? "contribution" : "contributions"}`,
    forestCtaBody:
      "Every meaningful contribution can shape the portfolio. Community feedback grows a pair of real trees — one dedicated to you, one matched by me.",
    /* Describes what the card is, not which season it belongs to: the project
       feedback trees go to can change without the copy having to. */
    forestCurrentProjectLabel: "Current feedback project",
    /* A past phase, named for what it was. The project name that follows comes
       from Tree-Nation and is a link, so the line never says more than the
       project list does. */
    forestEarlierCampaignLead: "Earlier campaign: supported through",
    forestEarlierCampaignTrees: (count: number) => `${count} feedback trees`,
    /* The two plantings of the current campaign. The owner's is a gift made
       for them, not something they paid for; the second is mine. */
    forestGiftCertificate: (id: string) => `Tree-Nation certificate ${id}`,
    forestGiftIntro:
      "Your feedback grows a forest. For every contribution, I also plant trees myself to make the impact grow further.",
    forestGiftMatchingLabel: "Personal matching gift",
    forestGiftMatchingNote:
      "My own additional planting, matching the feedback owner’s gift.",
    forestGiftOwnerLabel: "Feedback owner gift",
    forestGiftOwnerNote:
      "Planted as a thank-you, dedicated to the person who sent the feedback.",
    /* A closed campaign, named for what it was. Its name is fixed text, so it
       reads the same as the day it ended. */
    forestPreviousCampaignLead: "Earlier campaign:",
    forestHeading:
      "This portfolio grows through feedback, research and iteration.",
    forestWaysByMe: "Planted by me",
    forestWaysCommunityBody:
      "When a contribution is meaningful and qualifies, it grows one tree dedicated to the contributor and one more that I match.",
    forestWaysCommunityEyebrow: "Community impact",
    forestWaysCommunityTitle: "Two trees for every meaningful contribution",
    forestWaysDailyBody:
      "I plant one tree myself every day, whether or not any feedback comes in. It is a personal commitment, independent of the community.",
    forestWaysDailyEyebrow: "Daily commitment",
    forestWaysDailyTitle: "One tree, every day",
    forestWaysForContributor: "For the contributor",
    forestWaysMatched: "Matched by me",
    forestWaysTogether: "Growing a little every day, together.",
    forestHeroCta: "Leave feedback",
    forestHeroEyebrow: "The Forest Project",
    forestHeroHeading: "Your feedback grows real trees.",
    forestHeroMechanism:
      "One tree every day. Two trees for every meaningful contribution.",
    forestHeroNextMilestone: "Next milestone",
    forestHeroTreesLabel: "Trees planted",
    forestInlineCta: "Explore the Forest",
    forestInlineEyebrow: "Feedback with impact",
    forestInlineHeading: "Thoughtful feedback grows into real trees.",
    forestInlineMetric: (feedbackTrees: number, totalTrees: number) =>
      `${feedbackTrees} trees planted through portfolio feedback · ${totalTrees} trees in my forest`,
    forestMilestone: (pct: number) => `${pct}% towards next milestone`,
    /* States the rung rather than a season name: the ladder advances on its own
       now, so the number is the only thing that identifies which goal fell. */
    forestMilestonePassed: (milestone: number) => `${milestone} trees reached`,
    forestProgressTitle: "My forest",
    forestSpeciesCo2: (kg: number) => `${kg} kg CO\u2082 over its life`,
    forestSpeciesRoleContributor: "for the contributor",
    forestSpeciesRoleMatched: "matched by me",
    /* Tree-Nation answers in English ("Fast-growing", "Native"); the map keeps
       the Italian copy honest instead of printing the API's words verbatim. */
    forestSpeciesKind: (category: string, origin: string) =>
      [category.toLowerCase(), origin.toLowerCase()].filter(Boolean).join(", "),
    forestSpreadTitle: "Where the forest grows",
    forestStatImprovements: "improvements shipped",
    forestStatInsights: "insights collected",
    forestStatTrees: "trees planted through feedback",
    forestSubheading:
      "Forest didn't start with this website — it began months earlier, as a personal commitment to give something back. Today it grows in three ways: community feedback, focused research, and my own iteration on the portfolio.",
    forestThisMonth: (count: number) => `+${count} this month`,
    forestTreeCountLabel: "Trees planted since May 2026",
    forestTreesUnit: "trees",
    forestVerifiedLabel: "View the forest on Tree-Nation",
    footerSustainabilityBody:
      "This website runs on renewable energy and supports global reforestation.",
    footerSustainabilityLabel: "Sustainable by design",
    goTo: (label: string) => `Go to ${label}`,
    journeyNow: "Now",
    mainNavigation: "Main navigation",
    mobileFeedbackNudgeBody: "One for you, one matched by me.",
    mobileFeedbackNudgeCta: "See how it grows",
    mobileFeedbackNudgeDismiss: "Dismiss Forest feedback prompt",
    mobileFeedbackNudgeTitle: "Your feedback can grow two real trees.",
    mobileMenuLabel: "Mobile navigation menu",
    mobileNavigation: "Mobile navigation",
    moreBeyondCodeSubtitle: "Life, travel and passions",
    moreBeyondCodeTitle: "Beyond Code",
    moreDownloadCv: "Download CV",
    moreLanguage: "Language",
    moreSkillsSubtitle: "Technologies and practices",
    moreSkillsTitle: "Skills & Tools",
    moreSustainabilitySubtitle: "Values and action",
    moreSustainabilityTitle: "Sustainability",
    moreTitle: "Explore",
    navigationMenu: "Navigation menu",
    openMenu: "Open menu",
    privacyPolicyLink: "Privacy policy",
    scrollDown: "Scroll down",
    scrollToTop: "Scroll to top",
    sectionNavigation: "Section navigation",
    skipToMainContent: "Skip to main content",
    speciesLabel: "species",
    storySubNavigation: "Story sections",
    switchToLocale: (name: string) => `Switch to ${name}`,
    tabForest: "Forest",
    tabHome: "Home",
    tabMore: "More",
    tabStory: "Story",
    tabWork: "Work",
    themeDark: "Dark",
    themeLight: "Light",
    themeSystem: "System",
    themeToggleLabel: "Colour theme",
    viewProject: (title: string) => `View project: ${title}`,
  },
  it: {
    businessKvkLabel: "KVK:",
    businessVatLabel: "Partita IVA:",
    christmasForestAria: "Avanzamento di Christmas Forest 2026",
    christmasForestBody:
      "A dicembre la Forest cresce in due modi: un albero che pianto io ogni giorno e due alberi per ogni contributo significativo. Insieme portano la foresta verso l’obiettivo di Natale.",
    christmasForestBodyDream:
      "In queste settimane la Forest è cresciuta in due modi: un albero che pianto io ogni giorno e due alberi per ogni contributo significativo. Insieme, e grazie a tutti quelli che hanno partecipato, hanno portato la foresta oltre l’obiettivo sogno.",
    christmasForestBodyReached:
      "A dicembre la Forest cresce in due modi: un albero che pianto io ogni giorno e due alberi per ogni contributo significativo. Insieme hanno portato la foresta oltre l’obiettivo di Natale, e ora la portano verso il Sogno di Natale.",
    christmasForestCelebrateTitle: (goal: number) =>
      `${goal} alberi. Obiettivo di Natale raggiunto!`,
    christmasForestDreamLabel: "Obiettivo sogno",
    christmasForestDreamLegend: (goal: number) =>
      `${goal} alberi: obiettivo sogno`,
    christmasForestDreamNote: (goal: number) => `Obiettivo sogno: ${goal}`,
    christmasForestDreamReached: "Obiettivo sogno raggiunto. Grazie.",
    christmasForestDreamSupport: (dream: number) =>
      `Insieme siamo andati oltre il nostro sogno di ${dream} alberi. E siamo solo all’inizio.`,
    christmasForestDreamTitle: (dream: number) =>
      `${dream} alberi. Una comunità che cresce.`,
    christmasForestFinalPush: (count: number) =>
      count === 1
        ? "Facciamo succedere quest’ultimo albero!"
        : `Facciamo succedere questi ultimi ${count} alberi!`,
    christmasForestGoalsExplain: (goal: number, dream: number) =>
      `L’obiettivo è ${goal} alberi entro Natale. Una volta raggiunto, la foresta continua a crescere verso l’obiettivo sogno di ${dream}.`,
    christmasForestGoalLabel: "Obiettivo di Natale",
    christmasForestGoalLegend: (goal: number) =>
      `${goal} alberi: obiettivo di Natale`,
    christmasForestGoalReached: "Obiettivo di Natale raggiunto",
    christmasForestLabel: "Christmas Forest 2026",
    christmasForestNextStop: (dream: number) =>
      `Prossima tappa: ${dream} – Sogno di Natale.`,
    christmasForestNote:
      "Conteggio live da Tree-Nation: contano solo gli alberi già piantati.",
    christmasForestPeriod: "1 dicembre – 6 gennaio",
    christmasForestReachedShort: "Raggiunto",
    christmasForestToGo: (count: number) =>
      count === 1 ? "Manca 1 albero" : `Mancano ${count} alberi`,
    christmasForestToDream: (count: number) =>
      `${count} ${count === 1 ? "albero" : "alberi"} all’obiettivo sogno`,
    christmasForestToGoal: (count: number) =>
      `${count} ${count === 1 ? "albero" : "alberi"} all’obiettivo di Natale`,
    closeMenu: "Chiudi menu",
    co2LifetimeSuffix: "stima sul ciclo di vita",
    co2TooltipBody:
      "Stima della CO₂ assorbita durante il ciclo di vita previsto degli alberi, basata sui dati di Tree-Nation.",
    co2TooltipLabel: "Informazioni sulla stima della CO₂",
    feedbackNudgeBody:
      "Il tuo feedback aiuta a migliorare questo portfolio e a finanziare alberi veri.",
    feedbackNudgeCta: "Scopri come cresce",
    feedbackNudgeDismiss: "Chiudi l'invito al feedback",
    feedbackNudgeTitle: "Il tuo feedback aiuta a far crescere alberi veri.",
    forestFeedbackImpactTitle: "Impatto dei feedback",
    forestPerContribution: (perContribution: number) =>
      `${perContribution} alberi piantati per ciascuno`,
    forestFeedbackTrees: (trees: number) =>
      `${trees} alberi cresciuti grazie ai feedback`,
    forestCertifiedLabel:
      "Certificato da Tree-Nation: mostra il contatore ufficiale",
    forestCertifiedNote:
      "Il conteggio di Tree-Nation può differire da quello di questo sito.",
    forestContributions: (count: number) =>
      `${count} ${count === 1 ? "contributo significativo" : "contributi significativi"}`,
    forestCtaBody:
      "Ogni contributo significativo può dare forma al portfolio. I feedback della community fanno crescere due alberi veri — uno dedicato a te, uno che aggiungo io.",
    forestCurrentProjectLabel: "Progetto attuale dei feedback",
    forestEarlierCampaignLead: "Campagna precedente: sostenuta attraverso",
    forestEarlierCampaignTrees: (count: number) =>
      `${count} alberi da feedback`,
    /* The two plantings of the current campaign. The owner's is a gift made
       for them, not something they paid for; the second is mine. */
    forestGiftCertificate: (id: string) => `Certificato Tree-Nation ${id}`,
    forestGiftIntro:
      "Il tuo feedback fa crescere una foresta. Per ogni contributo pianto anch’io degli alberi, per far crescere ancora di più l’impatto.",
    forestGiftMatchingLabel: "Il mio regalo di abbinamento",
    forestGiftMatchingNote:
      "Una mia piantumazione in più, che abbina il regalo per chi ha lasciato il feedback.",
    forestGiftOwnerLabel: "Regalo per chi lascia il feedback",
    forestGiftOwnerNote:
      "Piantati come ringraziamento, dedicati a chi ha inviato il feedback.",
    /* A closed campaign, named for what it was. Its name is fixed text, so it
       reads the same as the day it ended. */
    forestPreviousCampaignLead: "Campagna precedente:",
    forestHeading:
      "Questo portfolio cresce grazie a feedback, ricerca e iterazione.",
    forestWaysByMe: "Piantato da me",
    forestWaysCommunityBody:
      "Quando un contributo è significativo e rientra nell’iniziativa, fa crescere un albero dedicato a chi contribuisce e uno in più che aggiungo io.",
    forestWaysCommunityEyebrow: "Impatto della community",
    forestWaysCommunityTitle: "Due alberi per ogni contributo significativo",
    forestWaysDailyBody:
      "Pianto io stesso un albero ogni giorno, che arrivino feedback o no. È un impegno personale, indipendente dalla community.",
    forestWaysDailyEyebrow: "Impegno quotidiano",
    forestWaysDailyTitle: "Un albero, ogni giorno",
    forestWaysForContributor: "Per chi contribuisce",
    forestWaysMatched: "Aggiunto da me",
    forestWaysTogether: "Crescere un po’ ogni giorno, insieme.",
    forestHeroCta: "Lascia un feedback",
    forestHeroEyebrow: "Il progetto Forest",
    forestHeroHeading: "Il tuo feedback fa crescere alberi veri.",
    forestHeroMechanism:
      "Un albero ogni giorno. Due alberi per ogni contributo significativo.",
    forestHeroNextMilestone: "Prossimo traguardo",
    forestHeroTreesLabel: "Alberi piantati",
    forestInlineCta: "Esplora Forest",
    forestInlineEyebrow: "Feedback che lascia il segno",
    forestInlineHeading: "Ogni feedback fa crescere alberi veri.",
    forestInlineMetric: (feedbackTrees: number, totalTrees: number) =>
      `${feedbackTrees} alberi piantati grazie ai feedback sul portfolio · ${totalTrees} alberi nella mia foresta`,
    forestMilestone: (pct: number) => `${pct}% verso il prossimo traguardo`,
    forestMilestonePassed: (milestone: number) =>
      `${milestone} alberi raggiunti`,
    forestProgressTitle: "La mia foresta",
    forestSpeciesCo2: (kg: number) => `${kg} kg di CO\u2082 in tutta la vita`,
    forestSpeciesRoleContributor: "per chi contribuisce",
    forestSpeciesRoleMatched: "aggiunto da me",
    forestSpeciesKind: (category: string, origin: string) => {
      const words: Record<string, string> = {
        "fast-growing": "crescita rapida",
        agroforestry: "agroforestale",
        fruit: "da frutto",
        medicinal: "medicinale",
        native: "autoctona",
        introduced: "introdotta",
        nutritional: "alimentare",
        plant: "pianta",
      };
      const say = (w: string) => words[w.toLowerCase()] ?? w.toLowerCase();
      return [category, origin].filter(Boolean).map(say).join(", ");
    },
    forestSpreadTitle: "Dove cresce la foresta",
    forestStatImprovements: "migliorie realizzate",
    forestStatInsights: "spunti raccolti",
    forestStatTrees: "alberi piantati grazie ai feedback",
    forestSubheading:
      "Forest non è nata con questo sito — è iniziata mesi prima, come impegno personale a restituire qualcosa. Oggi cresce in tre modi: i feedback della community, la ricerca mirata e la mia iterazione continua sul portfolio.",
    forestThisMonth: (count: number) => `+${count} questo mese`,
    forestTreeCountLabel: "Alberi piantati da maggio 2026",
    forestTreesUnit: "alberi",
    forestVerifiedLabel: "Vedi la foresta su Tree-Nation",
    footerSustainabilityBody:
      "Questo sito funziona con energia rinnovabile e sostiene la riforestazione globale.",
    footerSustainabilityLabel: "Sostenibile per scelta",
    goTo: (label: string) => `Vai a ${label}`,
    journeyNow: "Oggi",
    mainNavigation: "Navigazione principale",
    mobileFeedbackNudgeBody: "Uno per te, uno lo aggiungo io.",
    mobileFeedbackNudgeCta: "Scopri come cresce",
    mobileFeedbackNudgeDismiss: "Chiudi l'invito al feedback Forest",
    mobileFeedbackNudgeTitle:
      "Il tuo feedback può far crescere due alberi veri.",
    mobileMenuLabel: "Menu di navigazione mobile",
    mobileNavigation: "Navigazione mobile",
    moreBeyondCodeSubtitle: "Vita, viaggi e passioni",
    moreBeyondCodeTitle: "Oltre il codice",
    moreDownloadCv: "Scarica il CV",
    moreLanguage: "Lingua",
    moreSkillsSubtitle: "Tecnologie e pratiche",
    moreSkillsTitle: "Competenze",
    moreSustainabilitySubtitle: "Valori e azioni",
    moreSustainabilityTitle: "Sostenibilità",
    moreTitle: "Esplora",
    navigationMenu: "Menu di navigazione",
    openMenu: "Apri menu",
    privacyPolicyLink: "Informativa sulla privacy",
    scrollDown: "Scorri in basso",
    scrollToTop: "Torna all'inizio",
    sectionNavigation: "Navigazione sezioni",
    skipToMainContent: "Salta al contenuto principale",
    speciesLabel: "specie",
    storySubNavigation: "Sezioni del percorso",
    switchToLocale: (name: string) => `Passa a ${name}`,
    tabForest: "Forest",
    tabHome: "Home",
    tabMore: "Altro",
    tabStory: "Percorso",
    tabWork: "Progetti",
    themeDark: "Scuro",
    themeLight: "Chiaro",
    themeSystem: "Sistema",
    themeToggleLabel: "Tema colori",
    viewProject: (title: string) => `Vedi progetto: ${title}`,
  },
} as const;

export function useI18n(locale?: string) {
  const key: Locale = locale === "it" ? "it" : "en";
  return strings[key];
}

export const SECTION_LABELS: Record<string, Record<Locale, string>> = {
  about: { en: "About", it: "Chi sono" },
  "beyond-code": { en: "Beyond Code", it: "Oltre il codice" },
  experience: { en: "Experience", it: "Esperienza" },
  forest: { en: "Forest", it: "Forest" },
  hero: { en: "Home", it: "Home" },
  journey: { en: "Journey", it: "Percorso" },
  projects: { en: "Projects", it: "Progetti" },
  skills: { en: "Skills", it: "Competenze" },
  sustainability: { en: "Sustainability", it: "Sostenibilità" },
};

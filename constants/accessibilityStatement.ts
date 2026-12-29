import BUSINESS_DETAILS from "./businessDetails";
import type { PolicySection } from "./privacyPolicy";

/**
 * The accessibility statement, in both languages. Like the privacy policy it
 * lives in code, so the text is versioned and reviewed with the site. It states
 * what was actually checked: update `updated` and the "How I checked" section
 * whenever the checks are repeated, and reword the claim if the site stops
 * meeting the level it claims.
 */

export interface AccessibilityStatementCopy {
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  title: string;
  updatedLabel: string;
  updated: string;
  intro: string;
  sections: PolicySection[];
  /** Link to W3C's own explanation of the claim, shown after the sections. */
  w3cLink: { label: string; url: string };
}

type StatementLocale = "en" | "it";

const { name, email } = BUSINESS_DETAILS;

const W3C_EXPLANATION_URL = "https://www.w3.org/WAI/WCAG2AA-Conformance";

const COPY: Record<StatementLocale, AccessibilityStatementCopy> = {
  en: {
    seoTitle: `Accessibility statement — ${name}`,
    seoDescription:
      "How accessible this website is, how it was checked, what is known to fall short and how to report a barrier.",
    eyebrow: "Accessibility",
    title: "Accessibility statement",
    updatedLabel: "Last evaluated",
    updated: "28 December 2026",
    intro:
      "I want this website to work for everyone, including people who use a keyboard, a screen reader, a zoomed screen or a phone. This page says what I checked, what I claim and what I know is missing.",
    sections: [
      {
        id: "status",
        heading: "Conformance status",
        paragraphs: [
          "I believe this website conforms to the Web Content Accessibility Guidelines (WCAG) 2.2 at Level AA. This is my own assessment: no third party has audited the site.",
        ],
      },
      {
        id: "scope",
        heading: "What this covers",
        paragraphs: [
          "The claim covers every page of agostiniandrea.dev in English and Italian: the home page with its sections, the privacy policy and this statement, including the menu, the feedback form and the light and dark themes.",
        ],
        items: [
          {
            label: "Technologies relied upon:",
            text: "HTML, CSS, JavaScript, WAI-ARIA and SVG.",
          },
          {
            label: "Not covered:",
            text: "the private admin area, the CV as a PDF file, and widgets and pages run by other parties that this site shows or links to, such as the Tree-Nation label and the pages it opens.",
          },
        ],
      },
      {
        id: "method",
        heading: "How I checked",
        items: [
          {
            text: "Automated checks with axe-core on the live site, at desktop and phone widths, in the light and dark themes, in English and Italian.",
          },
          {
            text: "My own checks of what automated tools cannot judge: text contrast over gradients, the language of each page, form field names and autocomplete, and keyboard use of the menu and the feedback dialog.",
          },
        ],
        closing: [
          "I will repeat these checks when the site changes in a way that could affect them.",
        ],
      },
      {
        id: "known",
        heading: "Known limitations",
        items: [
          {
            text: "The CV is a PDF file and may not be fully accessible with every assistive technology. If you need it in another form, write to me.",
          },
          {
            text: "Third-party content, such as the Tree-Nation widget and pages, follows its own provider's accessibility.",
          },
        ],
      },
      {
        id: "feedback",
        heading: "Report a barrier",
        paragraphs: [
          `If something on this site is hard or impossible for you to use, write to ${email} with the page and what happened. I will reply and fix real barriers as soon as I can.`,
        ],
      },
      {
        id: "badges",
        heading: "The badge in the footer",
        paragraphs: [
          "The “Everyone Is Welcome” badge next to the sustainability credentials is a statement of values from an independent initiative, not an accessibility claim.",
        ],
      },
    ],
    w3cLink: {
      label: "What WCAG 2 Level AA conformance means (W3C)",
      url: W3C_EXPLANATION_URL,
    },
  },
  it: {
    seoTitle: `Dichiarazione di accessibilità — ${name}`,
    seoDescription:
      "Quanto è accessibile questo sito, come è stato verificato, cosa è noto che manchi e come segnalare un ostacolo.",
    eyebrow: "Accessibilità",
    title: "Dichiarazione di accessibilità",
    updatedLabel: "Ultima verifica",
    updated: "28 dicembre 2026",
    intro:
      "Voglio che questo sito funzioni per tutti, anche per chi usa la tastiera, uno screen reader, uno schermo ingrandito o il telefono. Qui dico cosa ho verificato, cosa dichiaro e cosa so che manca.",
    sections: [
      {
        id: "status",
        heading: "Stato di conformità",
        paragraphs: [
          "Ritengo che questo sito sia conforme alle Web Content Accessibility Guidelines (WCAG) 2.2 a livello AA. È una mia valutazione: nessuna terza parte ha verificato il sito.",
        ],
      },
      {
        id: "scope",
        heading: "Cosa copre",
        paragraphs: [
          "La dichiarazione riguarda tutte le pagine di agostiniandrea.dev in inglese e in italiano: la home con le sue sezioni, l'informativa sulla privacy e questa dichiarazione, inclusi il menu, il modulo per i feedback e i temi chiaro e scuro.",
        ],
        items: [
          {
            label: "Tecnologie su cui si basa:",
            text: "HTML, CSS, JavaScript, WAI-ARIA e SVG.",
          },
          {
            label: "Non coperto:",
            text: "l'area di amministrazione privata, il CV in formato PDF e i widget e le pagine gestiti da altri che il sito mostra o a cui rimanda, come l'etichetta Tree-Nation e le pagine che apre.",
          },
        ],
      },
      {
        id: "method",
        heading: "Come ho verificato",
        items: [
          {
            text: "Controlli automatici con axe-core sul sito online, su schermi desktop e telefono, nei temi chiaro e scuro, in inglese e in italiano.",
          },
          {
            text: "Controlli miei su ciò che gli strumenti automatici non sanno giudicare: il contrasto del testo sui gradienti, la lingua di ogni pagina, i nomi dei campi e il completamento automatico dei moduli, l'uso da tastiera del menu e della finestra dei feedback.",
          },
        ],
        closing: [
          "Ripeterò questi controlli quando il sito cambierà in modo da poterli influenzare.",
        ],
      },
      {
        id: "known",
        heading: "Limiti noti",
        items: [
          {
            text: "Il CV è un file PDF e potrebbe non essere pienamente accessibile con ogni tecnologia assistiva. Se ti serve in un'altra forma, scrivimi.",
          },
          {
            text: "I contenuti di terzi, come il widget e le pagine di Tree-Nation, seguono l'accessibilità del loro fornitore.",
          },
        ],
      },
      {
        id: "feedback",
        heading: "Segnala un ostacolo",
        paragraphs: [
          `Se qualcosa su questo sito è difficile o impossibile da usare per te, scrivi a ${email} indicando la pagina e cosa è successo. Ti rispondo e correggo gli ostacoli reali appena posso.`,
        ],
      },
      {
        id: "badges",
        heading: "Il badge nel footer",
        paragraphs: [
          "Il badge «Everyone Is Welcome» accanto alle certificazioni di sostenibilità è una dichiarazione di valori di un'iniziativa indipendente, non una dichiarazione di accessibilità.",
        ],
      },
    ],
    w3cLink: {
      label: "Cosa significa la conformità WCAG 2 livello AA (W3C)",
      url: W3C_EXPLANATION_URL,
    },
  },
};

export function getAccessibilityStatement(
  locale?: string,
): AccessibilityStatementCopy {
  return COPY[locale === "it" ? "it" : "en"];
}

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useRouter } from "next/router";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import styled, { keyframes } from "styled-components";

import { LeafIcon, TreeIcon } from "@components/molecules";
import {
  BREAKPOINTS,
  FEEDBACK_CONTENT_REJECTED_CODE,
  FEEDBACK_EMAIL_MAX_LENGTH,
  FEEDBACK_MESSAGE_MAX_LENGTH,
  FEEDBACK_MESSAGE_MIN_LENGTH,
  FEEDBACK_NAME_MAX_LENGTH,
  FEEDBACK_URL_MAX_LENGTH,
} from "@constants";
import { trackEvent } from "@lib/utils/analytics";
import { getAttribution } from "@lib/utils/attribution";
import { detectClientEnvironment } from "@lib/utils/clientEnvironment";
import {
  getProlificCompletionUrl,
  getProlificSession,
} from "@lib/utils/prolific";
import { safeLocalStorage } from "@lib/utils/safeStorage";

const copy = {
  en: {
    ariaLabel: "Share feedback",
    closeAriaLabel: "Close",
    s1Title: "Help this portfolio grow.",
    s1Body:
      "I'd love to hear your thoughts. Every meaningful suggestion helps improve this project — and I'll plant two real trees in return: one dedicated to you, one matched by me.",
    s2Title: "What type of feedback?",
    s2CatAriaLabel: "Feedback category",
    s3Title: "What would you improve?",
    s3Placeholder: "Tell me anything.\n\nBe honest.",
    s3FieldAriaLabel: "Your feedback",
    s4Title: "Who should I thank?",
    optional: "Optional — only if you'd like to be credited.",
    namePlaceholder: "Name",
    nameAriaLabel: "Your name",
    emailPlaceholder: "Email",
    emailAriaLabel: "Your email",
    linkedinPlaceholder: "LinkedIn",
    linkedinAriaLabel: "LinkedIn URL",
    githubPlaceholder: "GitHub",
    githubAriaLabel: "GitHub URL",
    websitePlaceholder: "Website",
    websiteAriaLabel: "Website URL",
    publicAck: "I'm happy to be credited publicly for this suggestion.",
    errorMsg:
      "Something went wrong. Try again or email me directly at a.agostini92@gmail.com",
    errorContentMsg:
      "I couldn't accept this message. Please keep feedback respectful: go back, edit your message or name, and try again.",
    errorCooldownMsg:
      "Thank you, feedback from you has already been received recently. You can send more in 24 hours.",
    sending: "Sending…",
    send: "Send",
    continue: "Continue",
    back: "Back",
    s5Title: "Thank you.",
    s5Body:
      "Your leaf has been received. I'll personally read every submission.",
    s5Close: "Close",
    s5ReturnToProlific: "Return to Prolific",
    errName: "Name must be under 100 characters.",
    errEmail: "Please enter a valid email address.",
    errLinkedin: "Must be a valid LinkedIn profile URL.",
    errGithub: "Must be a valid GitHub profile URL.",
    errWebsite: "Must be a valid URL (e.g. https://example.com).",
  },
  it: {
    ariaLabel: "Invia feedback",
    closeAriaLabel: "Chiudi",
    s1Title: "Aiuta questo portfolio a crescere.",
    s1Body:
      "Mi farebbe piacere conoscere il tuo punto di vista. Ogni suggerimento significativo migliora il progetto — e in cambio pianto due alberi veri: uno dedicato a te e uno aggiunto da me.",
    s2Title: "Che tipo di feedback?",
    s2CatAriaLabel: "Categoria del feedback",
    s3Title: "Cosa miglioreresti?",
    s3Placeholder: "Dimmi tutto.\n\nSii onesto.",
    s3FieldAriaLabel: "Il tuo feedback",
    s4Title: "Chi devo ringraziare?",
    optional: "Facoltativo — solo se vuoi essere citato.",
    namePlaceholder: "Nome",
    nameAriaLabel: "Il tuo nome",
    emailPlaceholder: "Email",
    emailAriaLabel: "La tua email",
    linkedinPlaceholder: "LinkedIn",
    linkedinAriaLabel: "URL LinkedIn",
    githubPlaceholder: "GitHub",
    githubAriaLabel: "URL GitHub",
    websitePlaceholder: "Sito web",
    websiteAriaLabel: "URL sito web",
    publicAck:
      "Sono felice di essere citato pubblicamente per questo suggerimento.",
    errorMsg:
      "Qualcosa è andato storto. Riprova oppure scrivimi a a.agostini92@gmail.com",
    errorContentMsg:
      "Non ho potuto accettare questo messaggio. Mantieni un tono rispettoso: torna indietro, modifica il messaggio o il nome e riprova.",
    errorCooldownMsg:
      "Grazie, ho già ricevuto un tuo feedback di recente. Potrai inviarne un altro tra 24 ore.",
    sending: "Invio in corso…",
    send: "Invia",
    continue: "Continua",
    back: "Indietro",
    s5Title: "Grazie.",
    s5Body:
      "La tua foglia è stata ricevuta. Leggerò personalmente ogni messaggio.",
    s5Close: "Chiudi",
    s5ReturnToProlific: "Torna a Prolific",
    errName: "Il nome non può superare i 100 caratteri.",
    errEmail: "Inserisci un indirizzo email valido.",
    errLinkedin: "Inserisci un URL di profilo LinkedIn valido.",
    errGithub: "Inserisci un URL di profilo GitHub valido.",
    errWebsite: "Inserisci un URL valido (es. https://example.com).",
  },
};

/* ── Validation ── */

function validateName(v: string): string | null {
  if (!v) return null;
  if (v.length > FEEDBACK_NAME_MAX_LENGTH) return "errName";
  return null;
}

function validateEmail(v: string): string | null {
  if (!v) return null;
  if (v.length > FEEDBACK_EMAIL_MAX_LENGTH) return "errEmail";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? null : "errEmail";
}

function validateLinkedin(v: string): string | null {
  if (!v) return null;
  if (v.length > FEEDBACK_URL_MAX_LENGTH) return "errLinkedin";
  return /^https?:\/\/(www\.)?linkedin\.com\//.test(v) ? null : "errLinkedin";
}

function validateGithub(v: string): string | null {
  if (!v) return null;
  if (v.length > FEEDBACK_URL_MAX_LENGTH) return "errGithub";
  return /^https?:\/\/(www\.)?github\.com\//.test(v) ? null : "errGithub";
}

function validateWebsite(v: string): string | null {
  if (!v) return null;
  if (v.length > FEEDBACK_URL_MAX_LENGTH) return "errWebsite";
  try {
    const url = new URL(v);
    return url.protocol === "http:" || url.protocol === "https:"
      ? null
      : "errWebsite";
  } catch {
    return "errWebsite";
  }
}

interface FieldErrors {
  name: string | null;
  email: string | null;
  linkedin: string | null;
  github: string | null;
  website: string | null;
}

function getFieldErrors(data: FeedbackData): FieldErrors {
  return {
    name: validateName(data.name),
    email: validateEmail(data.email),
    linkedin: validateLinkedin(data.linkedin),
    github: validateGithub(data.github),
    website: validateWebsite(data.website),
  };
}

function hasFieldErrors(errors: FieldErrors): boolean {
  return Object.values(errors).some(Boolean);
}

type Step = 1 | 2 | 3 | 4 | 5;

/* Why a submission did not go through, as far as the visitor can act on it:
   the content rules refused it (they can edit it), the 24h cooldown or study
   duplicate check did (nothing to edit, try later), or anything else. */
type SubmitError = "generic" | "content" | "cooldown";

const SUBMIT_ERROR_COPY = {
  generic: "errorMsg",
  content: "errorContentMsg",
  cooldown: "errorCooldownMsg",
} as const;

async function classifyFailure(res: Response): Promise<SubmitError> {
  if (res.status === 429) return "cooldown";
  if (res.status === 400) {
    try {
      const body = await res.json();
      if (body?.code === FEEDBACK_CONTENT_REJECTED_CODE) return "content";
    } catch {
      /* Not JSON: it is just a failed request. */
    }
  }
  return "generic";
}

type FeedbackCategory =
  | "UX"
  | "Accessibility"
  | "Performance"
  | "Design"
  | "Content"
  | "Bug"
  | "General thoughts";

interface FeedbackData {
  category: FeedbackCategory | "";
  message: string;
  name: string;
  email: string;
  linkedin: string;
  github: string;
  website: string;
  publicAcknowledgment: boolean;
  _hp: string; // honeypot — must stay empty
}

export interface ForestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES: FeedbackCategory[] = [
  "UX",
  "Accessibility",
  "Performance",
  "Design",
  "Content",
  "Bug",
  "General thoughts",
];

const CATEGORY_LABELS: Record<FeedbackCategory, { en: string; it: string }> = {
  UX: { en: "UX", it: "UX" },
  Accessibility: { en: "Accessibility", it: "Accessibilità" },
  Performance: { en: "Performance", it: "Performance" },
  Design: { en: "Design", it: "Design" },
  Content: { en: "Content", it: "Contenuto" },
  Bug: { en: "Bug", it: "Bug" },
  "General thoughts": { en: "General thoughts", it: "Considerazioni generali" },
};

const EMPTY: FeedbackData = {
  category: "",
  message: "",
  name: "",
  email: "",
  linkedin: "",
  github: "",
  website: "",
  publicAcknowledgment: false,
  _hp: "",
};

/* ── Animations ── */

const fadeIn = keyframes`
  from { opacity: 0; }
  to   { opacity: 1; }
`;

const slideUp = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`;

const leafFall = keyframes`
  0%   { opacity: 1; transform: translateY(-10px) rotate(0deg) translateX(0); }
  100% { opacity: 0; transform: translateY(110px) rotate(55deg) translateX(var(--drift, 0px)); }
`;

/* ── Layout ── */

const Backdrop = styled.div`
  -webkit-backdrop-filter: blur(5px);
  align-items: center;
  animation: ${fadeIn} 0.2s ease;
  backdrop-filter: blur(5px);
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  inset: 0;
  justify-content: center;
  padding: ${({ theme }) => theme.space.lg};
  position: fixed;
  z-index: 1000;
`;

const Card = styled.div`
  animation: ${slideUp} 0.25s ease;
  background: ${({ theme }) => theme.colors.background};
  border: 1px solid rgba(128, 128, 128, 0.15);
  border-radius: 1.25rem;
  max-height: 92vh;
  max-width: 520px;
  overflow-y: auto;
  padding: 2.5rem 2rem;
  position: relative;
  width: 100%;

  @media (min-width: ${BREAKPOINTS.mobile}) {
    padding: ${({ theme }) => theme.space["3xl"]};
  }
`;

const CloseBtn = styled.button`
  align-self: center;
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.paragraph};
  cursor: pointer;
  flex-shrink: 0;
  font-size: 1.125rem;
  line-height: ${({ theme }) => theme.lineHeights.tight};
  padding: ${({ theme }) => theme.space.xs};
  transition: color 0.15s ease;

  @media (hover: hover) {
    &:hover {
      color: ${({ theme }) => theme.colors.headline};
    }
  }

  &:focus-visible {
    border-radius: ${({ theme }) => theme.radii.xs};
    outline: 2px solid ${({ theme }) => theme.colors.highlight};
    outline-offset: 3px;
  }
`;

/* ── Step indicator ── */

const ModalHeader = styled.div`
  align-items: center;
  display: flex;
  gap: ${({ theme }) => theme.space.md};
  margin-bottom: 2rem;
`;

const Dots = styled.div`
  display: flex;
  flex: 1;
  gap: 0.375rem;
`;

const Dot = styled.span<{ $on: boolean }>`
  background: ${({ theme, $on }) =>
    $on ? theme.colors.highlight : "rgba(128,128,128,0.18)"};
  border-radius: 999px;
  flex: 1;
  height: 3px;
  transition: background 0.3s ease;
`;

/* ── Step content wrapper ── */

const StepWrap = styled.div`
  animation: ${slideUp} 0.2s ease;
`;

/* ── Typography ── */

const Icon = styled.div`
  color: ${({ theme }) => theme.colors.highlight};
  line-height: 0;
  margin-bottom: 1.25rem;
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.headline};
  font-family: ${({ theme }) => theme.fontFamilies.heading};
  font-size: ${({ theme }) => theme.fontSizes.xl};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  line-height: ${({ theme }) => theme.lineHeights.tight};
  margin: 0 0 0.75rem;

  @media (min-width: ${BREAKPOINTS.mobile}) {
    font-size: ${({ theme }) => theme.fontSizes["2xl"]};
  }
`;

const Body = styled.p`
  color: ${({ theme }) => theme.colors.paragraph};
  font-size: ${({ theme }) => theme.fontSizes.md};
  line-height: ${({ theme }) => theme.lineHeights.relaxed};
  margin: 0 0 2rem;
`;

/* ── Step 2: Categories ── */

const CatGrid = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.space.sm};
  grid-template-columns: 1fr 1fr;
  margin-bottom: 2rem;
`;

const CatBtn = styled.button<{ $selected: boolean }>`
  background: ${({ theme, $selected }) =>
    $selected ? theme.colors.surface : "transparent"};
  border: 1.5px solid
    ${({ theme, $selected }) =>
      $selected ? theme.colors.highlight : "rgba(128,128,128,0.2)"};
  border-radius: 0.625rem;
  color: ${({ theme, $selected }) =>
    $selected ? theme.colors.highlight : theme.colors.paragraph};
  cursor: pointer;
  font-family: ${({ theme }) => theme.fontFamilies.default};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  padding: 0.625rem 0.875rem;
  text-align: left;
  transition: all 0.15s ease;

  @media (hover: hover) {
    &:hover {
      border-color: ${({ theme }) => theme.colors.highlight};
      color: ${({ theme }) => theme.colors.headline};
    }
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.highlight};
    outline-offset: 2px;
  }
`;

/* ── Step 3: Textarea ── */

const Textarea = styled.textarea`
  background: transparent;
  border: 1.5px solid rgba(128, 128, 128, 0.2);
  border-radius: 0.75rem;
  box-sizing: border-box;
  color: ${({ theme }) => theme.colors.headline};
  font-family: ${({ theme }) => theme.fontFamilies.default};
  font-size: ${({ theme }) => theme.fontSizes.md};
  line-height: ${({ theme }) => theme.lineHeights.relaxed};
  margin-bottom: 2rem;
  min-height: 160px;
  padding: ${({ theme }) => theme.space.lg};
  resize: vertical;
  transition: border-color 0.15s ease;
  width: 100%;

  &::placeholder {
    color: ${({ theme }) => theme.colors.paragraph};
    opacity: 0.55;
  }

  &:focus {
    border-color: ${({ theme }) => theme.colors.highlight};
    outline: none;
  }
`;

/* ── Step 4: Optional fields ── */

const OptionalLabel = styled.p`
  color: ${({ theme }) => theme.colors.paragraph};
  font-size: ${({ theme }) => theme.fontSizes.xs};
  letter-spacing: 0.12em;
  margin: 0 0 0.875rem;
  text-transform: uppercase;
`;

const InputList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};
  margin-bottom: 1.5rem;
`;

const InputWrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const Input = styled.input<{ $invalid?: boolean }>`
  background: transparent;
  border: 1.5px solid
    ${({ $invalid }) => ($invalid ? "#ef4444" : "rgba(128, 128, 128, 0.2)")};
  border-radius: 0.625rem;
  box-sizing: border-box;
  color: ${({ theme }) => theme.colors.headline};
  font-family: ${({ theme }) => theme.fontFamilies.default};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.lg};
  transition: border-color 0.15s ease;
  width: 100%;

  &::placeholder {
    color: ${({ theme }) => theme.colors.paragraph};
    opacity: 0.55;
  }

  &:focus {
    border-color: ${({ $invalid }) =>
      $invalid ? "#ef4444" : "var(--highlight)"};
    outline: none;
  }
`;

const FieldError = styled.span`
  color: #ef4444;
  font-size: ${({ theme }) => theme.fontSizes.xs};
  padding-left: 0.25rem;
`;

const CheckboxRow = styled.label`
  align-items: flex-start;
  cursor: pointer;
  display: flex;
  gap: ${({ theme }) => theme.space.md};
  margin-bottom: 2rem;

  input[type="checkbox"] {
    accent-color: ${({ theme }) => theme.colors.highlight};
    cursor: pointer;
    flex-shrink: 0;
    height: 1rem;
    margin-top: 0.1875rem;
    width: 1rem;
  }
`;

const CheckboxText = styled.span`
  color: ${({ theme }) => theme.colors.paragraph};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  line-height: ${({ theme }) => theme.lineHeights.relaxed};
`;

const ErrorMsg = styled.p`
  color: #ef4444;
  font-size: ${({ theme }) => theme.fontSizes.sm};
  margin: 0 0 1rem;
`;

/* ── Buttons ── */

const BtnRow = styled.div`
  align-items: center;
  display: flex;
  gap: 1.25rem;
`;

const BackBtn = styled.button`
  align-items: center;
  display: inline-flex;
  gap: 0.4rem;
  justify-content: center;
  background: none;
  border: none;
  color: ${({ theme }) => theme.colors.paragraph};
  cursor: pointer;
  font-family: ${({ theme }) => theme.fontFamilies.default};
  font-size: ${({ theme }) => theme.fontSizes.sm};
  padding: 0;
  transition: color 0.15s ease;

  @media (hover: hover) {
    &:hover {
      color: ${({ theme }) => theme.colors.headline};
    }
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.highlight};
    outline-offset: 3px;
  }
`;

const PrimaryBtn = styled.button`
  align-items: center;
  background: ${({ theme }) => theme.colors.button};
  border: 2px solid transparent;
  border-radius: ${({ theme }) => theme.radii.xs};
  color: ${({ theme }) => theme.colors.button_text};
  cursor: pointer;
  display: inline-flex;
  font-family: ${({ theme }) => theme.fontFamilies.default};
  font-size: ${({ theme }) => theme.fontSizes.md};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  gap: ${({ theme }) => theme.space.sm};
  padding: 0.875rem 1.75rem;
  transition: all 0.2s ease;

  @media (hover: hover) {
    &:hover {
      background: transparent;
      border-color: ${({ theme }) => theme.colors.highlight};
      color: ${({ theme }) => theme.colors.highlight};
    }
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.4;
    pointer-events: none;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.headline};
    outline-offset: 3px;
  }
`;

/* ── Step 5: Success ── */

const SuccessWrap = styled.div`
  animation: ${slideUp} 0.3s ease;
  padding: ${({ theme }) => theme.space.lg} 0;
  text-align: center;
`;

const Leaves = styled.div`
  height: 90px;
  margin-bottom: 1.5rem;
  position: relative;
`;

const Leaf = styled.span<{ $delay: number; $drift: string }>`
  --drift: ${({ $drift }) => $drift};
  animation: ${leafFall} 1.3s ease-out ${({ $delay }) => $delay}s both;
  color: ${({ theme }) => theme.colors.highlight};
  left: 50%;
  line-height: 0;
  position: absolute;
  top: 0;
`;

const SuccessTitle = styled.h2`
  color: ${({ theme }) => theme.colors.headline};
  font-family: ${({ theme }) => theme.fontFamilies.heading};
  font-size: ${({ theme }) => theme.fontSizes["2xl"]};
  font-weight: ${({ theme }) => theme.fontWeights.bold};
  margin: 0 0 0.75rem;
`;

const SuccessBody = styled.p`
  color: ${({ theme }) => theme.colors.paragraph};
  font-size: ${({ theme }) => theme.fontSizes.md};
  line-height: ${({ theme }) => theme.lineHeights.relaxed};
  margin: 0 auto 2rem;
  max-width: 34ch;
`;

/* ── Component ── */

const LEAVES = [
  { delay: 0, drift: "20px" },
  { delay: 0.18, drift: "-28px" },
  { delay: 0.34, drift: "10px" },
  { delay: 0.5, drift: "-18px" },
  { delay: 0.65, drift: "36px" },
];

export const ForestModal: React.FC<ForestModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [step, setStep] = useState<Step>(1);
  const [data, setData] = useState<FeedbackData>(EMPTY);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<SubmitError | null>(null);
  const [mounted, setMounted] = useState(false);
  /* Set only for a recruited study participant, and only once their feedback
     is safely stored — it is their way back to Prolific to be paid. Null for
     every ordinary visitor, so the success step is unchanged for them. */
  const [completionUrl, setCompletionUrl] = useState<string | null>(null);
  const firstFocusRef = useRef<HTMLButtonElement>(null);
  const { locale } = useRouter();
  const t = locale === "it" ? copy.it : copy.en;
  /* The step buttons repeat across every step, so their label + arrow pairing
     is built once here rather than at each of the six call sites. */
  const continueLabel = (
    <>
      {t.continue}
      <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
    </>
  );
  const backLabel = (
    <>
      <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
      {t.back}
    </>
  );

  const fieldErrors = getFieldErrors(data);
  const canSubmit = !hasFieldErrors(fieldErrors) && !submitting;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setData(EMPTY);
      setTouched({});
      setError(null);
      setCompletionUrl(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) firstFocusRef.current?.focus();
  }, [step, isOpen]);

  const next = useCallback(
    () => setStep((s) => Math.min(s + 1, 5) as Step),
    [],
  );
  const back = useCallback(() => {
    setError(null);
    setStep((s) => Math.max(s - 1, 1) as Step);
  }, []);

  const touch = (field: string) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const submit = async () => {
    setTouched({
      name: true,
      email: true,
      linkedin: true,
      github: true,
      website: true,
    });
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      /* Present only when the visit began on a Prolific study link. The ids
         travel with the submission so the feedback can be matched to a paid
         participant; they are never shown anywhere. */
      const prolific = getProlificSession();
      /* Campaign tags captured on landing (first touch). Never sent for a study
         participant: those submissions stay out of any campaign report, and
         the server drops it for them as well. */
      const attribution = prolific ? null : getAttribution();
      /* Device type, browser and operating system, as three coarse labels read
         from the visitor's own browser at the moment of sending. Never stored
         in the browser; the server only accepts known labels. */
      const environment = detectClientEnvironment();
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          ...(environment && { environment }),
          ...(prolific ? { prolific } : attribution ? { attribution } : {}),
        }),
      });
      if (!res.ok) {
        setError(await classifyFailure(res));
        return;
      }
      trackEvent("feedback_submitted", {
        feedback_category: data.category,
        locale: locale ?? "en",
      });
      /* A convenience flag for the nudges, written after the feedback is already
         saved: if storage is blocked it must not turn a successful submission
         into an error screen (nor lose the Prolific return link). */
      safeLocalStorage.setItem("forest-feedback-submitted", "true");
      window.dispatchEvent(new Event("feedback-submitted"));
      if (prolific) setCompletionUrl(getProlificCompletionUrl());
      setStep(5);
    } catch {
      setError("generic");
    } finally {
      setSubmitting(false);
    }
  };

  if (!mounted || !isOpen) return null;

  const modal = (
    <Backdrop
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={t.ariaLabel}
    >
      <Card>
        <ModalHeader>
          {step < 5 ? (
            <Dots aria-hidden="true">
              {([1, 2, 3, 4] as const).map((s) => (
                <Dot key={s} $on={s <= step} />
              ))}
            </Dots>
          ) : (
            <div style={{ flex: 1 }} />
          )}
          <CloseBtn onClick={onClose} aria-label={t.closeAriaLabel}>
            <X size={18} strokeWidth={2} aria-hidden="true" />
          </CloseBtn>
        </ModalHeader>

        {step === 1 && (
          <StepWrap key="s1">
            <Icon>
              <TreeIcon size={40} />
            </Icon>
            <Title>{t.s1Title}</Title>
            <Body>{t.s1Body}</Body>
            <PrimaryBtn ref={firstFocusRef} onClick={next} type="button">
              {continueLabel}
            </PrimaryBtn>
          </StepWrap>
        )}

        {step === 2 && (
          <StepWrap key="s2">
            <Title>{t.s2Title}</Title>
            <CatGrid role="group" aria-label={t.s2CatAriaLabel}>
              {CATEGORIES.map((cat) => (
                <CatBtn
                  key={cat}
                  $selected={data.category === cat}
                  onClick={() => setData((d) => ({ ...d, category: cat }))}
                  type="button"
                  aria-pressed={data.category === cat}
                >
                  {CATEGORY_LABELS[cat][locale === "it" ? "it" : "en"]}
                </CatBtn>
              ))}
            </CatGrid>
            <BtnRow>
              <BackBtn onClick={back} type="button">
                {backLabel}
              </BackBtn>
              <PrimaryBtn
                ref={firstFocusRef}
                onClick={next}
                disabled={!data.category}
                type="button"
              >
                {continueLabel}
              </PrimaryBtn>
            </BtnRow>
          </StepWrap>
        )}

        {step === 3 && (
          <StepWrap key="s3">
            <Title>{t.s3Title}</Title>
            <Textarea
              placeholder={t.s3Placeholder}
              value={data.message}
              onChange={(e) =>
                setData((d) => ({ ...d, message: e.target.value }))
              }
              aria-label={t.s3FieldAriaLabel}
              maxLength={FEEDBACK_MESSAGE_MAX_LENGTH}
              autoFocus
            />
            <BtnRow>
              <BackBtn onClick={back} type="button">
                {backLabel}
              </BackBtn>
              <PrimaryBtn
                onClick={next}
                disabled={
                  data.message.trim().length < FEEDBACK_MESSAGE_MIN_LENGTH
                }
                type="button"
              >
                {continueLabel}
              </PrimaryBtn>
            </BtnRow>
          </StepWrap>
        )}

        {step === 4 && (
          <StepWrap key="s4">
            <Title>{t.s4Title}</Title>
            <OptionalLabel>{t.optional}</OptionalLabel>
            <InputList>
              <InputWrap>
                <Input
                  placeholder={t.namePlaceholder}
                  value={data.name}
                  $invalid={!!(touched.name && fieldErrors.name)}
                  onChange={(e) =>
                    setData((d) => ({ ...d, name: e.target.value }))
                  }
                  onBlur={() => touch("name")}
                  aria-label={t.nameAriaLabel}
                  autoComplete="name"
                />
                {touched.name && fieldErrors.name && (
                  <FieldError role="alert">
                    {t[fieldErrors.name as keyof typeof t]}
                  </FieldError>
                )}
              </InputWrap>
              <InputWrap>
                <Input
                  placeholder={t.emailPlaceholder}
                  type="email"
                  value={data.email}
                  $invalid={!!(touched.email && fieldErrors.email)}
                  onChange={(e) =>
                    setData((d) => ({ ...d, email: e.target.value }))
                  }
                  onBlur={() => touch("email")}
                  aria-label={t.emailAriaLabel}
                  autoComplete="email"
                />
                {touched.email && fieldErrors.email && (
                  <FieldError role="alert">
                    {t[fieldErrors.email as keyof typeof t]}
                  </FieldError>
                )}
              </InputWrap>
              <InputWrap>
                <Input
                  placeholder={t.linkedinPlaceholder}
                  value={data.linkedin}
                  $invalid={!!(touched.linkedin && fieldErrors.linkedin)}
                  onChange={(e) =>
                    setData((d) => ({ ...d, linkedin: e.target.value }))
                  }
                  onBlur={() => touch("linkedin")}
                  aria-label={t.linkedinAriaLabel}
                />
                {touched.linkedin && fieldErrors.linkedin && (
                  <FieldError role="alert">
                    {t[fieldErrors.linkedin as keyof typeof t]}
                  </FieldError>
                )}
              </InputWrap>
              <InputWrap>
                <Input
                  placeholder={t.githubPlaceholder}
                  value={data.github}
                  $invalid={!!(touched.github && fieldErrors.github)}
                  onChange={(e) =>
                    setData((d) => ({ ...d, github: e.target.value }))
                  }
                  onBlur={() => touch("github")}
                  aria-label={t.githubAriaLabel}
                />
                {touched.github && fieldErrors.github && (
                  <FieldError role="alert">
                    {t[fieldErrors.github as keyof typeof t]}
                  </FieldError>
                )}
              </InputWrap>
              <InputWrap>
                <Input
                  placeholder={t.websitePlaceholder}
                  value={data.website}
                  $invalid={!!(touched.website && fieldErrors.website)}
                  onChange={(e) =>
                    setData((d) => ({ ...d, website: e.target.value }))
                  }
                  onBlur={() => touch("website")}
                  aria-label={t.websiteAriaLabel}
                />
                {touched.website && fieldErrors.website && (
                  <FieldError role="alert">
                    {t[fieldErrors.website as keyof typeof t]}
                  </FieldError>
                )}
              </InputWrap>
            </InputList>
            {/* Honeypot — hidden from real users, bots fill it */}
            <input
              type="text"
              name="_hp"
              value={data._hp}
              onChange={(e) => setData((d) => ({ ...d, _hp: e.target.value }))}
              tabIndex={-1}
              aria-hidden="true"
              autoComplete="off"
              style={{
                position: "absolute",
                left: "-9999px",
                width: "1px",
                height: "1px",
                opacity: 0,
              }}
            />
            <CheckboxRow>
              <input
                type="checkbox"
                checked={data.publicAcknowledgment}
                onChange={(e) =>
                  setData((d) => ({
                    ...d,
                    publicAcknowledgment: e.target.checked,
                  }))
                }
                id="public-ack"
              />
              <CheckboxText>{t.publicAck}</CheckboxText>
            </CheckboxRow>
            {error && (
              <ErrorMsg role="alert" data-error-kind={error}>
                {t[SUBMIT_ERROR_COPY[error]]}
              </ErrorMsg>
            )}
            <BtnRow>
              <BackBtn onClick={back} type="button">
                {backLabel}
              </BackBtn>
              <PrimaryBtn onClick={submit} disabled={!canSubmit} type="button">
                {submitting ? t.sending : t.send}
              </PrimaryBtn>
            </BtnRow>
          </StepWrap>
        )}

        {step === 5 && (
          <SuccessWrap key="s5">
            <Leaves aria-hidden="true">
              {LEAVES.map(({ delay, drift }, i) => (
                <Leaf key={i} $delay={delay} $drift={drift}>
                  <LeafIcon size={18} />
                </Leaf>
              ))}
            </Leaves>
            <SuccessTitle>{t.s5Title}</SuccessTitle>
            <SuccessBody>{t.s5Body}</SuccessBody>
            {/* A study participant leaves for Prolific to have the submission
                credited; everyone else just closes the dialog. Same slot, so
                the step looks the same either way. */}
            {completionUrl ? (
              <PrimaryBtn
                as="a"
                data-testid="prolific-complete"
                href={completionUrl}
              >
                {t.s5ReturnToProlific}
                <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
              </PrimaryBtn>
            ) : (
              <PrimaryBtn onClick={onClose} type="button">
                {t.s5Close}
              </PrimaryBtn>
            )}
          </SuccessWrap>
        )}
      </Card>
    </Backdrop>
  );

  return createPortal(modal, document.body);
};

export default ForestModal;

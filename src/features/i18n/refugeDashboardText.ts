import type { SupportedLanguage } from "./i18n";

const text = {
  es: {
    refuge: "Refugio",
    subtitle: "Un día a la vez, con apoyo y esperanza.",
    streakLabel: "TU CAMINO",
    streakTitle: "Días en tu racha",
    days: "días",
    day: "día",
    best: "Tu mejor racha",
    encouragement: "Cada día cuenta. Si hoy cuesta, puedes volver a empezar con apoyo.",
    accountabilityTitle: "Acompañamiento uno a uno",
    accountabilityBody: "Elige a una persona de confianza para caminar contigo, además de la comunidad.",
    accountabilityAction: "Ver acompañamiento",
  },
  en: {
    refuge: "Refuge",
    subtitle: "One day at a time, with support and hope.",
    streakLabel: "YOUR JOURNEY",
    streakTitle: "Days in your streak",
    days: "days",
    day: "day",
    best: "Your longest streak",
    encouragement: "Every day counts. If today feels hard, you can begin again with support.",
    accountabilityTitle: "One-to-one accountability",
    accountabilityBody: "Choose a trusted person to walk with you, alongside the community.",
    accountabilityAction: "View accountability",
  },
  fr: {
    refuge: "Refuge",
    subtitle: "Un jour à la fois, avec du soutien et de l’espoir.",
    streakLabel: "VOTRE PARCOURS",
    streakTitle: "Jours de suite",
    days: "jours",
    day: "jour",
    best: "Votre plus longue série",
    encouragement: "Chaque jour compte. Si aujourd’hui est difficile, vous pouvez recommencer avec du soutien.",
    accountabilityTitle: "Accompagnement individuel",
    accountabilityBody: "Choisissez une personne de confiance pour avancer avec vous, en plus de la communauté.",
    accountabilityAction: "Voir l’accompagnement",
  },
  pt: {
    refuge: "Refúgio",
    subtitle: "Um dia de cada vez, com apoio e esperança.",
    streakLabel: "SUA JORNADA",
    streakTitle: "Dias na sua sequência",
    days: "dias",
    day: "dia",
    best: "Sua melhor sequência",
    encouragement: "Cada dia conta. Se hoje estiver difícil, você pode recomeçar com apoio.",
    accountabilityTitle: "Acompanhamento individual",
    accountabilityBody: "Escolha uma pessoa de confiança para caminhar com você, além da comunidade.",
    accountabilityAction: "Ver acompanhamento",
  },
} satisfies Record<SupportedLanguage, Record<string, string>>;

export function getRefugeDashboardText(language: SupportedLanguage) {
  return text[language];
}

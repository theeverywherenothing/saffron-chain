/** Landing narrative. Each section answers one question from the brief, in order. */
export const landingSections = [
  { id: 'top', nav: 'Intro', question: 'What is SaffronChain?' },
  { id: 'problem', nav: 'Problem', question: 'What goes wrong in the saffron supply chain today?' },
  { id: 'solution', nav: 'Solution', question: 'How does SaffronChain address it?' },
  { id: 'journey', nav: 'Journey', question: 'Who participates, and what does each record?' },
  { id: 'simulation', nav: 'Simulation', question: 'What happens to one batch, step by step?' },
  { id: 'ledger', nav: 'Ledger', question: 'What does the blockchain contribute, and what does it not?' },
  { id: 'architecture', nav: 'Architecture', question: 'How does a request move through the system?' },
  { id: 'lineage', nav: 'Lineage', question: 'How does one batch become many packages without losing its history?' },
  { id: 'data', nav: 'Data', question: 'What records sit behind it, and how are prices kept honest?' },
  { id: 'market', nav: 'Marketplace', question: 'How does traceability connect to trade?' },
  { id: 'next', nav: 'Next', question: 'What is real, what is simulated, and what comes next?' },
] as const

export type SectionId = (typeof landingSections)[number]['id']

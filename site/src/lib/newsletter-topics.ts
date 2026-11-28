/** Brevo contact lists (folder "ramiyarkaranjia.com newsletter"). Everyone is on MAIN_LIST; topics are optional extras. */
export const MAIN_LIST = 4;
export const TOPICS = [
  { id: "teachings", label: "Introduction & Teachings", list: 5, sections: ["introduction", "intro-course", "divine-beings", "quotes", "pedia", "correcting-misinformation", "life-story", "languages", "time"] },
  { id: "prayers", label: "Prayers & Audio", list: 6, sections: ["audio", "yashts", "tamam-khordeh-avesta"] },
  { id: "rituals", label: "Rituals & Practices", list: 7, sections: ["rituals", "practices", "festivals"] },
  { id: "faqs", label: "Tell Me Why (FAQs)", list: 8, sections: ["faqs"] },
  { id: "shahnameh", label: "Shahnameh & Stories", list: 9, sections: ["shahnameh"] },
  { id: "sasanian", label: "Sasanian History Series", list: 10, sections: ["series"] },
  { id: "history", label: "Iranian History", list: 11, sections: ["history"] },
] as const;
export const ALL_LISTS = [MAIN_LIST, ...TOPICS.map((t) => t.list)];

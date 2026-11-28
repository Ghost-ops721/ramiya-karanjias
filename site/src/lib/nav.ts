export type NavItem = {
  title: string;
  slug: string;
  children?: NavItem[];
};

export type Section = {
  id: string;
  title: string;
  blurb: string;
  items: NavItem[];
};

/** Information architecture from ramiyarkaranjia.com menus - content only, no invented pages. */
export const sections: Section[] = [
  {
    id: "introduction",
    title: "Zoroastrianism - An Introduction",
    blurb: "Start here: God, the Prophet, teachings, ethics, and daily spiritual life.",
    items: [
      { title: "Zoroastrianism - An Introduction", slug: "lets-understand-zoroastrianism-mar-sep-2016" },
      { title: "Necessity to Understand Religion", slug: "need-to-understand-religioneligion" },
      { title: "Ahura Mazda", slug: "ahura-mazda" },
      { title: "Prophet Zarathushtra", slug: "prophet-zarathushtra" },
      { title: "Teachings and World View", slug: "world-view-and-teachings" },
      { title: "Zoroastrian Ethics and Virtues", slug: "zoroastrian-ethics-and-virtues" },
      { title: "Human Being - Concept and Composition", slug: "human-being-concept-and-composition" },
      { title: "Zoroastrian Priests", slug: "zoroastrian-priests" },
      { title: "Manthra Prayers", slug: "manthra-prayers" },
      { title: "Spirituality", slug: "spirituality" },
    ],
  },
  {
    id: "intro-course",
    title: "Introduction Course (2020)",
    blurb: "A six-part course: religion, Ahura Mazda, the Prophet, teachings, humans, and fire.",
    items: [
      { title: "0. Introduction to Religion & Zoroastrianism", slug: "0-introduction-to-religion-zoroastrianism" },
      { title: "1. Ahura Mazda, the God", slug: "1-ahura-mazda-the-god" },
      { title: "2. Zarathushtra, the Prophet", slug: "2-zarathushtra-the-prophet" },
      { title: "3. Zoroastrian Teachings & World-view", slug: "3-zoroastrian-teachings-world-view" },
      { title: "4. Concept and Role of Humans", slug: "4-concept-and-role-of-humans" },
      { title: "5. Concept of Fire", slug: "5-concept-of-fire" },
    ],
  },
  {
    id: "correcting-misinformation",
    title: "Correcting Misinformation",
    blurb: "Clarifications on commonly misunderstood topics.",
    items: [
      {
        title: "Resurrection in Zoroastrianism",
        slug: "resurrection-in-the-zoroastrian-apocalyptic-tradition",
      },
    ],
  },
  {
    id: "life-story",
    title: "Zarathushtra Spitama’s Life Story",
    blurb: "The life of the Prophet, told in full.",
    items: [
      { title: "Zarathushtra Spitama’s Life Story", slug: "prophet-zarathushtra-spitama-life-story" },
    ],
  },
  {
    id: "divine-beings",
    title: "Zoroastrian Divine Beings",
    blurb: "Roj, Mah, and the divine beings of the religion.",
    items: [{ title: "Zoroastrian Divine Beings (Roj & Mah)", slug: "zoroastrian-divine-beings" }],
  },
  {
    id: "rituals",
    title: "Zoroastrian Rituals",
    blurb: "From Kasti and Navjot to Yasna, Vendidad, and death rituals.",
    items: [
      { title: "Zoroastrian Rituals - Overview", slug: "rituals-in-zoroastrianism" },
      { title: "Kasti ritual", slug: "kasti-ritual" },
      { title: "Nahan and Bareshnum", slug: "nahan-and-bareshnum-rituals" },
      { title: "Afringan, Jashan and Faresta", slug: "afringan-jashan-and-faresta-rituals" },
      { title: "Stum and Farokhshi", slug: "stum-and-farokhshi-rituals" },
      { title: "Bāj-dharna (Dron-Yasht)", slug: "the-baj-dharna-dron-yasht-ritual" },
      { title: "Death rituals", slug: "death-rituals" },
      { title: "Wedding customs and ritual", slug: "marriage-customs-and-ritual" },
      { title: "Navjot ritual", slug: "navjot-ritual" },
      { title: "Navar and Maratab", slug: "navar-and-maratab-rituals" },
      { title: "Yasna", slug: "yasna-ritual" },
      { title: "Vendidad", slug: "vendidad-ritual" },
      { title: "Nirang-din", slug: "nirang-din-ritual" },
      { title: "Boi", slug: "boi-ritual" },
    ],
  },
  {
    id: "festivals",
    title: "Zoroastrian Festivals",
    blurb: "The calendar of festivals and holy days.",
    items: [{ title: "Festivals of Zoroastrians", slug: "festivals-of-zoroastrians" }],
  },
  {
    id: "practices",
    title: "Practices & Customs",
    blurb: "Daily practice, prayers, Kasti, Muktad, and the Ses.",
    items: [
      { title: "Practices and Customs", slug: "zoroastrian-daily-life-practices-and-customs" },
      { title: "Prayers - Which, When and Why", slug: "prayers-which-when-and-why" },
      { title: "Prayers During Muktad Days", slug: "muktad-prayers" },
      { title: "Significance of Ses", slug: "significance-of-ses" },
      { title: "How to Do the Kasti Ritual", slug: "how-to-do-the-kasti-ritual" },
      { title: "Muktad or Farvardegan", slug: "muktad-or-farvardegan" },
      { title: "Sadra and Kasti", slug: "sadra-and-kasti" },
    ],
  },
  {
    id: "languages",
    title: "Avesta, Pahlavi, Pazand & Persian",
    blurb: "The languages and texts of the tradition.",
    items: [
      { title: "Iranian Languages - Overview", slug: "iranian-languages-avesta-pahlavi-etc" },
      { title: "Avesta", slug: "avesta" },
      { title: "Old Persian", slug: "old-persian" },
      { title: "Pahlavi", slug: "pahlavi" },
      { title: "Pazand", slug: "pazand" },
      { title: "Persian", slug: "persian" },
      { title: "Gatha Days Prayers", slug: "prayers-for-5-gatha-days" },
    ],
  },
  {
    id: "tamam-khordeh-avesta",
    title: "Tamam Khordeh Avesta - Shahenshahi",
    blurb: "Full Shahenshahi Khordeh Avesta prayers and text.",
    items: [
      {
        title: "Tamam Khordeh Avesta (Shahenshahi)",
        slug: "tamam-khordeh-avesta-shahenshahi",
      },
    ],
  },
  {
    id: "audio",
    title: "Prayers - Audio & Texts",
    blurb: "Listen and read: Kasti, Sarosh Baj, 101 Names, and more.",
    items: [
      { title: "Prayers - Audio", slug: "audio-prayers" },
      { title: "Kasti Prayers", slug: "navjote-prayers" },
      { title: "Sarosh Baj", slug: "sarosh-baj" },
      { title: "101 Names of God", slug: "101-names-of-god" },
      { title: "Doa Tandarosti", slug: "doa-tandarosti" },
      { title: "Cherag-no-Namaskar", slug: "cherag-no-namaskar" },
      { title: "Names of Roj, Mah, Geh, Gatha and Gahambar", slug: "names-of-roj-mah-etc" },
      { title: "Framraot Ha (Muktad days 1-5)", slug: "framraot-ha-for-days-1-to-5-of-muktad" },
      { title: "5 Gathas (Text only)", slug: "text-of-5-gathas" },
    ],
  },
  {
    id: "yashts",
    title: "Yashts - An Understanding",
    blurb: "Explanations of the major Yashts.",
    items: [
      { title: "Yashts - An Understanding", slug: "yashts-2" },
      { title: "Hormazd Yasht", slug: "hormazd-yasht-2" },
      { title: "Haptan Yasht", slug: "haptan-yasht" },
      { title: "Ardibahesht Yasht", slug: "ardibahesht-yasht" },
      { title: "Farvardin Yasht", slug: "farvardin-yasht" },
      { title: "Avan Yasht", slug: "avan-yasht" },
      { title: "Behram Yasht", slug: "behram-yasht" },
      { title: "Hom and Vanant Yashts", slug: "hom-and-vanant-yashts" },
      { title: "Siroza Yasht", slug: "siroza-yasht" },
      { title: "Zamyad Yasht", slug: "zamyad-yasht" },
      { title: "Yashts (overview)", slug: "yashts" },
    ],
  },
  {
    id: "time",
    title: "Gehs & Nyāsh",
    blurb: "The five watches of the day and the five Nyāsh.",
    items: [
      { title: "5 Gehs - An Understanding", slug: "5-gehs-an-understanding" },
      { title: "5 Nyāsh - An Understanding", slug: "5-nyash-an-understanding" },
    ],
  },
  {
    id: "history",
    title: "Ancient Iranian History",
    blurb: "From the Peshdadian kings through the Sasanian empire.",
    items: [
      { title: "History of Iran - Highlights", slug: "history-of-iran-highlights" },
      { title: "I Peshdad", slug: "827-2" },
      { title: "II Kayan", slug: "ii-kayan" },
      { title: "III Achaemenian / Hakhamanish", slug: "iii-achaemenian-hakhamanish" },
      { title: "IV Arshkan / Parthian", slug: "iv-arshkan-parthian" },
      { title: "V Sasan", slug: "v-sasan" },
    ],
  },
  {
    id: "shahnameh",
    title: "Shahnameh & Stories",
    blurb: "Epic tales: Jamshed, Faridun, Rustam, Behram, and more.",
    items: [
      { title: "Stories from the Shahnameh", slug: "stories-from-the-shahnameh" },
      { title: "King Hoshang and the Divinity of Fire", slug: "king-hoshang-and-divinity-of-fire" },
      { title: "The Rise and Fall of King Jamshed", slug: "the-rise-and-fall-of-king-jamshed" },
      { title: "Faridun and Zohak", slug: "faridun-and-zohak-the-victory-of-good-over-evil" },
      { title: "Marriage of Zal and Rodabeh", slug: "marriage-of-zal-and-rodabeh" },
      { title: "Sohrab and Rustam", slug: "sohrab-and-rustam-the-tragic-story" },
      { title: "Behram Gur Defeats Lions", slug: "behram-gur-defeats-lions-to-become-the-king" },
      { title: "The Justice of King Nosherwan", slug: "the-justice-of-king-nosherwan" },
      { title: "Buzorg-Meher and the Game of Chess", slug: "buzorg-meher-and-the-game-of-chess" },
    ],
  },
  {
    id: "pedia",
    title: "Zarthoshti-Pedia",
    blurb: "A mini encyclopedia of Zoroastrian and Iranian terms.",
    items: [
      {
        title: "Zarthoshti-Pedia - Mini Encyclopedia",
        slug: "zarthoshti-pedia-a-mini-encyclopedia-for-zoroastrian-and-iranian-terms",
      },
    ],
  },
  {
    id: "faqs",
    title: "Tell Me Why - FAQs",
    blurb: "Plain answers to common questions, topic by topic.",
    items: [
      { title: "Tell Me Why - Index", slug: "tell-me-why" },
      { title: "1. QA about Ahura Mazda", slug: "1-qa-about-ahura-mazda" },
      { title: "2. QA about Prophet Zarathushtra", slug: "qa-about-prophet-zaratushtra" },
      { title: "3. QA about Religion", slug: "3-qa-about-religion" },
      { title: "4. QA about Divine Beings", slug: "4-qa-about-divine-beings-yazads-etc" },
      { title: "5. QA about Creation & the Two Worlds", slug: "creation-the-2-worlds" },
      { title: "6. QA about Fire & Fire Temples", slug: "6-qa-about-fire-fire-temples" },
      { title: "7. QA about Navjot, Sadra & Kasti", slug: "7-qa-about-navjot-sadra-kasti" },
      { title: "8. QA about Prayers", slug: "8-qa-about-prayers" },
      { title: "9. QA about Rituals", slug: "9-qa-about-rituals" },
      { title: "10. QA about Zoroastrian History", slug: "10-qa-about-history" },
      { title: "11. QA about Muktad", slug: "11-qa-about-muktad" },
      { title: "12. QA about Zoroastrian Practices", slug: "12-qa-about-zoroastrian-practices" },
      { title: "13. QA about Iranian Geography", slug: "13-qa-about-geography" },
      { title: "14. QA about Great Zoroastrians", slug: "14-qa-about-great-zoroastrians" },
      { title: "15. QA about Priests", slug: "15-qa-about-priests" },
      { title: "16. QA about Death and Dokhmenashini", slug: "16-qa-about-death-and-dokhmenashini" },
      { title: "17. QA about Religious Literature", slug: "17-qa-about-zoroastrian-religious-literature" },
      { title: "18. QA about Animals", slug: "18-qa-about-animals-in-zoroastrian-religion" },
      { title: "19. QA about Other Religions", slug: "19-qa-about-zoroastrianism-other-religions" },
      { title: "20. QA about Numbers", slug: "20-qa-about-zoroastrianism-numbers" },
      { title: "21. QA about Festivals", slug: "21-qa-about-zoroastrian-festivals" },
    ],
  },
  {
    id: "newspaper-columns",
    title: "Tell Me Why & Newspaper Columns",
    blurb: "Weekly Q&A columns from Jame Jamshed and articles from Parsi Times, newest first.",
    items: [
      { title: "How has Bai Motlibai Maneckji Wadia contributed to enrich the Parsis?", slug: "how-has-bai-motlibai-maneckji-wadia-contributed-to-enrich-the-parsis-tmy-jj-of-19-26-1-20" },
      { title: "Can you please explain the different steps involved in the Navjot ritual", slug: "can-you-please-explain-the-different-steps-involved-in-the-navjot-ritual-tmy-jj-of-22-29-12-19-5-12-1-20" },
      { title: "What do the ritual gestures in the Jashan ceremony convey?", slug: "what-do-the-ritual-gestures-in-the-jashan-ceremony-convey-tmy-jj-of-18-15-12-19" },
      { title: "What is the proper way to attend the Pāy-dast?", slug: "c-what-is-the-proper-way-to-attend-the-pay-dast-tmy-jj-of-10-to-24-11-19" },
      { title: "What is the contribution of King Cyrus the Great to Iranian history?", slug: "what-is-the-contribution-of-cyrus-the-great-to-iranian-history-tmy-jj-of-13-10-to-3-11-19" },
      { title: "Is it true that Zoroastrian priests have a very good memory?", slug: "is-it-true-that-zoroastrian-priests-have-a-very-good-memory-tmy-jj-of-6-10-19" },
      { title: "Is there a tradition in Zoroastrian religion to substitute prayers by the recitation of certain numbers of Yatha ahu vairyo and Ashem vohu?", slug: "is-there-a-tradition-in-zoroastrian-religion-to-substitute-prayers-by-the-recitation-of-certain-numbers-of-yatha-ahu-vairyo-and-ashem-vohu-tmy-jj-of-29-9-19" },
      { title: "Why does king Faridun have a special place in the Mazdayasni Zarthoshti religion?", slug: "c-why-does-king-faridun-have-a-special-place-in-the-mazdayasni-zarthoshti-religion-tmy-jj-of-8-15-22-9-19" },
      { title: "When performing the Kasti ritual, why do we hold the Kasti while reciting the Jasa me avanghe Mazda?", slug: "b-when-performing-the-kasti-ritual-why-do-we-hold-the-kasti-while-reciting-the-jasa-me-avanghe-mazda-tmy-jj-of-1-9-19" },
      { title: "What is the significance of pre-marriage and marriage customs, practices and rituals?", slug: "a-what-is-the-significance-of-pre-marriage-and-marriage-customs-practices-and-rituals-tmy-jj-from-23-6-to-25-8-19" },
      { title: "What is the contribution of king Jamshed towards Mazdayasni religion and progress of civilisation?", slug: "what-is-the-contribution-of-king-jamshed-towards-mazdayasni-religion-and-progress-of-civilisation-tmy-jj-of-9-16-6-19" },
      { title: "What is the most important virtue in the Zoroastrian religion?", slug: "what-is-the-most-important-virtue-in-the-zoroastrian-religion-tmy-jj-of-26-5-2-6-19" },
      { title: "Why is the entire Kem na Mazda recited before untying the Kasti during the Kasti ritual?", slug: "why-is-the-entire-kem-na-mazda-recited-before-untying-the-kasti-during-the-kasti-ritual-tmy-jj-of-12-19-5-19" },
      { title: "Are there any specific prayers linked to various needs, like seeking help in sickness, or remembrance of the departed ones?", slug: "are-there-any-specific-prayers-linked-to-various-needs-like-seeking-help-in-sickness-or-remembrance-of-the-departed-ones-tmy-jj-of-28-4-5-5-19" },
      { title: "What is the difference between a Nyash and a Yasht?", slug: "what-is-the-difference-between-a-nyash-and-a-yasht-tmy-jj-of-21-4-19" },
      { title: "Why do Zoroastrians, especially in Mumbai, need to be grateful to Bai Jerbai Nowrosjee Wadia?", slug: "why-do-zoroastrians-especially-in-mumbai-need-to-be-grateful-to-bai-jerbai-nowrosjee-wadia-tmy-jj-of-7-14-4-19" },
      { title: "What is the Vourukasha Sea?", slug: "what-is-the-vourukasha-sea-tmy-jj-of-24-3-19" },
      { title: "What is the Fareshta ritual?", slug: "what-is-the-fareshta-ritual-tmy-jj-of-10-3-19" },
      { title: "Who can attend a Jashan ceremony?", slug: "who-can-attend-a-jashan-ceremony-tmy-jj-of-3-3-19" },
      { title: "In what languages are the Kasti prayers composed?", slug: "a-in-what-language-are-the-kasti-prayers-composed-tmy-jj-of-24-2-19" },
      { title: "How can we believe in the existence of God if we cannot see Him?", slug: "how-can-we-believe-in-the-existence-of-god-if-we-cannot-see-him-tmy-jj-of-17-2-19" },
      { title: "Who was Mr. Khurshedji Rustamji Cama?", slug: "who-was-mr-khurshedji-rustamji-cama-tmy-jj-of-3-10-2-19" },
      { title: "Why do people sponsor a Navar – the Zoroastrian priestly initiation?", slug: "why-do-people-sponsor-a-navar-the-zoroastrian-priestly-initiation-tmy-jj-of-20-27-1-19" },
      { title: "Why is the use of mobile phones prohibited in fire temples?", slug: "why-is-the-use-of-mobile-phones-prohibited-in-fire-temples-tmy-jj-of-13-1-19" },
      { title: "Who is Shah Kae Lohrasp?", slug: "who-is-shah-kae-lohrasp-tmy-jj-of-6-1-19" },
      { title: "What are the different usages of the term Baj in Avesta?", slug: "what-are-the-different-usages-of-the-term-baj-in-avesta-tmy-jj-of-23-30-12-18" },
      { title: "What are the distinctive religious duties of a Zoroastrian according to texts?", slug: "what-are-the-distinctive-religious-duties-of-a-zoroastrian-according-to-texts-tmy-jj-of-16-12-18" },
      { title: "What is the perception of stars in the Avesta?", slug: "what-is-the-perception-of-stars-in-the-avesta-tmy-jj-of-9-12-18" },
      { title: "Who was Shams-ul-Ulema Ervad Dr. Sir Jivanji Jamshedji Modi?", slug: "who-was-shams-ul-ulema-ervad-dr-sir-jivanji-jamshedji-modi-tmy-jj-of-25-11-2-12-18" },
      { title: "What are the similarities between fire and man?", slug: "what-are-the-similarities-between-fire-and-man-tmy-jj-of-11-18-11-18" },
      { title: "What is the position of rooster in Zoroastrian religion?", slug: "what-is-the-position-of-rooster-in-zoroastrian-religion-tmy-jj-of-4-11-18" },
      { title: "What is the significance of performing Vendidad for departed souls?", slug: "what-is-the-significance-of-performing-vendidad-for-departed-soul-why-is-there-a-high-cost-for-performing-it-tmy-jj-of-28-10-18" },
      { title: "What is the Vendidad ritual?", slug: "what-is-the-vendidad-ritual-tmy-jj-of-21-10-18" },
      { title: "What is the position of camel in Zoroastrian texts?", slug: "what-is-the-position-of-camel-in-zoroastrian-texts-tmy-jj-of-14-10-18" },
      { title: "Why should Kavasji Edalji Kanga be remembered by the community?", slug: "why-should-kavasji-edalji-kanga-be-remembered-by-the-community-tmy-jj-of-30-9-and-7-10-18" },
      { title: "Please explain the after death ritual Sarosh-no-Kardo or Sarosh-nu-Patru", slug: "please-explain-the-after-death-ritual-sarosh-no-kardo-or-sarosh-nu-patru-tmy-jj-of-23-9-18" },
      { title: "How is the Uthamna kriya performed?", slug: "how-is-the-uthamna-kriya-performed-tmy-jj-of-16-9-18" },
      { title: "What is Jora nu Uthamnu ?", slug: "what-is-jora-nu-uthamnu-tmy-jj-of-9-9-18" },
      { title: "What is the significance of the Uthamna ritual", slug: "what-is-the-significance-of-the-uthamna-ritual-tmy-jj-of-2-9-18" },
      { title: "Did prophet Zarathushtra start the veneration of fire in Zoroastrian religion?", slug: "did-prophet-zarathushtra-start-the-veneration-of-fire-in-zoroastrian-religion-tmy-jj-of-19-26-8-18" },
      { title: "What is the difference between being religious and being spiritual?", slug: "what-is-the-difference-between-being-religious-and-being-spiritual-tmy-jj-12-8-18" },
      { title: "What is the role of Ram Yazad?", slug: "what-is-the-role-of-ram-yazad-tmy-j-j-of-5-8-18" },
      { title: "What is the status of a horse in Zoroastrian religion?", slug: "what-is-the-status-of-a-horse-in-zoroastrian-religion-tmy-jj-of-8-7-15-7-22-7-and-29-7-18" },
      { title: "What is the concept of 5 gehs in Zoroastrian religion?", slug: "what-is-the-concept-of-5-gehs-in-zoroastrian-religion-tmy-jj-of-17-6-24-6-and-1-7-18" },
      { title: "Can rituals be performed for animals like a pet dog?", slug: "can-rituals-be-performed-for-animals-like-a-pet-dog-tmy-jj-of-10-6-18" },
      { title: "How is an Agyari consecrated?", slug: "how-is-an-agyari-consecrated-tmy-jj-of-3-6-18" },
      { title: "How is an Atash Behram consecrated?", slug: "how-is-an-atash-behram-consecrated-tmy-jj-of-27-5-18" },
      { title: "What are the miracles associated with the life of prophet Zarathushtra", slug: "what-are-the-miracles-associated-with-the-life-of-prophet-zarathushtra-tmy-jj-of-6-13-20-5-18" },
      { title: "What does the Kasti symbolize?", slug: "what-does-the-kasti-symbolize-how-is-it-made-tmy-jame-jamshed-of-22-29-4-2018" },
      { title: "What are the days of the Zoroastrian religious year which are specially connected with prophet Zarathushtra?", slug: "what-are-the-days-of-the-zoroastrian-religious-year-which-are-specially-connected-with-prophet-zarathushtra-tmy-jame-jamshed-of-8-15-4-2018" },
      { title: "Who was Manekji Limji Hataria?", slug: "who-was-manekji-limji-hataria-tmy-jj-of-25-3-1-4-2018" },
      { title: "Why should the Sadra be made of nine parts?", slug: "why-should-the-sadra-be-made-of-nine-parts-tmy-jame-jamshed-of-4-11-3-2018" },
      { title: "How did Firdausi Toosi, the great poet of Shahnameh, get his name?", slug: "how-did-firdausi-toosi-the-great-poet-of-shahnameh-get-his-name-tmy-jame-jamshed-of-18-25-2-18" },
      { title: "Is there a difference between the 3 words’ phrase– humata, hukhta, hvarshta and manashni, gavashni, kunashni?", slug: "is-there-a-difference-between-the-3-words-phrase-humata-hukhta-hvarshta-and-manashni-gavashni-kunashni-tmy-jame-jamshed-of-4-11-2-18" },
      { title: "What is the importance of Tir Yazad in Zoroastrian religion?", slug: "what-is-the-importance-of-tir-yazad-in-zoroastrian-religion-tmy-jame-jamshed-of-28-1-18" },
      { title: "Can Zoroastrians burst fire crackers during Diwali?", slug: "can-zoroastrians-burst-fire-crackers-during-diwali-tmy-jame-jamshed-of-21-1-18" },
      { title: "What are the different words used for a Zoroastrian fire temple?", slug: "what-are-the-different-words-used-for-a-zoroastrian-fire-temple-tmy-jame-jamshed-of-14-1-18" },
      { title: "Why do we refer to fire as a Padshah, that is, “a king”?", slug: "why-do-we-refer-to-fire-as-a-padshah-that-is-a-king-tmy-jame-jamshed-of-31-12-17-and-7-1-18" },
      { title: "What is your suggestion for those who don’t pray?", slug: "what-is-your-suggestion-for-those-who-dont-pray-tmy-jame-jamshed-of-17-and-24-12-17" },
      { title: "Was Prophet Zarathushtra an ordinary mortal or a divine being?", slug: "was-prophet-zarathushtra-an-ordinary-mortal-or-a-divine-being-tmy-jame-jamshed-of-3-and-10-12-17" },
      { title: "What are the names of Ahura Mazda?", slug: "what-are-the-names-of-ahura-mazda-why-should-we-recite-them-tmy-jame-jamshed-of-19-and-26-11-17" },
      { title: "What is the concept of Time in Zoroastrian religion?", slug: "what-is-the-concept-of-time-in-zoroastrian-religion-tmy-jame-jamshed-of-5-11-and-12-11-17" },
      { title: "What do the words Padshah-Pahelvans mean in Parsi tradition?", slug: "what-do-the-words-padshah-pahelvans-mean-in-parsi-tradition-tmy-jame-jamshed-of-29-10-17" },
      { title: "Is there an hierarchy of divine beings in the Avesta?", slug: "is-there-an-hierarchy-of-divine-beings-in-the-avesta-tmy-jame-jamshed-of-22-10-17" },
      { title: "What is the ‘Biji havan’ geh?", slug: "what-is-the-biji-havan-geh-tmy-jame-jamshed-of-15-10-17" },
      { title: "Can hair and nail be cut at any time of the day or night?", slug: "can-hair-and-nail-be-cut-at-any-time-of-the-day-or-night-tmy-jame-jamshed-of-8-10-17" },
      { title: "Should there be any particular order in our daily prayers?", slug: "should-there-be-any-particular-order-in-our-daily-prayers-tmy-jame-jamshed-of-24-9-and-1-10-17" },
      { title: "Who was Ardeshir Bābekān?", slug: "who-was-ardeshir-babekan-tmy-jame-jamshed-of-17-9-17" },
      { title: "Who was King Darius the Great?", slug: "who-was-king-darius-the-great-tmy-jame-jamshed-of-3-10-9-17" },
      { title: "What are the Gathas?", slug: "what-are-the-gathas-why-are-they-so-named-tmy-jame-jamshed-of-20-27-8-17" },
      { title: "What is the importance of the Alburz mountains in Zoroastrian religion?", slug: "what-is-the-importance-of-the-alburz-mountains-in-zoroastrian-religion-tmy-jame-jamshed-of-30-7-and-6-8-17" },
      { title: "Why are Parsi/Irani Zoroastrians so averse to cremation?", slug: "why-are-parsiirani-zoroastrians-so-averse-to-cremation-tmy-jame-jamshed-of-23-7-17" },
      { title: "How is the formation of rain explained in Zoroastrian religion?", slug: "how-is-the-formation-of-rain-explained-in-zoroastrian-religion-tmy-jame-jamshed-of-16-7-17" },
      { title: "What are Monajats?", slug: "what-are-monajats-tmy-jame-jamshed-of-9-7-17" },
      { title: "What is a Gahambar?", slug: "what-is-a-gahambar-tmy-jame-jamshed-of-2-7-17" },
      { title: "Who was Dasturji Jamshedji Sorabji Kukadaru?", slug: "who-was-dasturji-jamshedji-sorabji-kukadaru-tmy-jame-jamshed-of-18-25-6-17" },
      { title: "What is the meaning of the song ‘Chhaiye Ame Zarthoshti’, which is generally regarded as the community anthem?", slug: "what-is-the-meaning-of-the-song-chhaiye-ame-zarthoshti-which-is-generally-regarded-as-the-community-anthem-tmy-jame-jamshed-of-11-6-17" },
      { title: "Who was Afrasiyab?", slug: "who-was-afrasiyab-tmy-jame-jamshed-of-4-6-17" },
      { title: "Are Dakhmas in Iran same as in India?", slug: "are-dakhmas-in-iran-same-as-in-india-tmy-jame-jamshed-of-21-28-5-17" },
      { title: "How is a Dakhma constructed and consecrated?", slug: "how-is-a-dakhma-constructed-and-consecrated-tmy-jame-jamshed-of-7-14-5-17" },
      { title: "Why is Lake Chaeschist important in the Zoroastrian religion?", slug: "why-is-lake-chaeschist-important-in-the-zoroastrian-religion-tmy-jame-jamshed-of-30-4-17" },
      { title: "Who is Airyaman Yazad?", slug: "who-is-airyaman-yazad-tmy-jame-jamshed-of-16-4-17" },
      { title: "What is the importance of the Alburz /Alborz mountain in Zoroastrian history and religion?", slug: "what-is-the-importance-of-the-alburz-alborz-mountain-in-zoroastrian-history-and-religion-tmy-jame-jamshed-of-9-4-16" },
      { title: "What are the Persian Revayats/Rivayats?", slug: "what-are-the-persian-revayatsrivayats-tmy-james-jamshed-of-26-3-2-4-17" },
      { title: "What are the essential aspects of being a Mazdayasni Zarthoshti?", slug: "what-are-the-essential-aspects-of-being-a-mazdayasni-zarthoshti-tmy-jame-jamshed-of-19-3-17" },
      { title: "Is it necessary to wear both the Sadra and the Kasti together?", slug: "is-it-necessary-to-wear-both-the-sadra-and-the-kasti-together-tmy-jame-jamshed-of-12-3-17" },
      { title: "What are Khrafastars?", slug: "what-are-khrafastars-tmy-jame-jamshed-of-26-2-5-3-17" },
      { title: "KEM NA MAZDA- Invoking Dadar Ahura Mazda’s Protection", slug: "kem-na-mazda-invoking-dadar-ahura-mazdas-protection-parsi-times-18-2-2017" },
      { title: "What is Naso or Nasu?", slug: "what-is-naso-or-nasu-tmy-jame-jamshed-of-12-19-2-17" },
      { title: "What is the Visparad?", slug: "what-is-the-visparad-tmy-jame-5-2-17" },
      { title: "Who was Dastur Azar Kaiwan?", slug: "who-was-dastur-azar-kaiwan-tmy-jame-jamshed-of-22-29-1-17" },
      { title: "What is the Arda Viraf Naamu?", slug: "what-is-the-arda-viraf-naamu-tmy-jame-jamshed-of-8-15-1-17" },
      { title: "What are Flying fires or Special fires?", slug: "what-are-flying-fires-or-special-fires-tmy-jame-jamshed-of-1-1-17" },
      { title: "What is Farajyat bandagi?", slug: "what-is-farjyat-bandagi-tmy-jame-jamshed-of-25-12-16" },
      { title: "What is prophet Zarathushtra holding in his hands in his photographs?", slug: "what-is-prophet-zarathushtra-holding-in-his-hands-in-his-photographs-tmy-jame-jamshed-of-18-12-16" },
      { title: "What is the Denkard?", slug: "what-is-the-denkard-tmy-jame-jamshed-of-11-12-16" },
      { title: "What is Bundahishna?", slug: "what-is-bundahishna-tmy-jame-amshed-of-4-12-16" },
      { title: "WE ONLY LIVE ONCE", slug: "we-only-live-once-parsi-times-of-26-11-3-12-2016" },
      { title: "What are hamkaars?", slug: "what-are-hamkaars-tmy-jame-jamshed-of-27-11-16" },
      { title: "How can we visualize Ahura Mazda?", slug: "how-can-we-visualize-ahura-mazda-jj-20-11-16" },
      { title: "Who is a Mazdayasni?", slug: "who-is-a-mazdayasni-tmy-jame-jamshed-of-13-11-16" },
      { title: "Who was Aspe siha?", slug: "who-was-aspe-siha-tmy-jame-jamshed-of-06-11-16" },
      { title: "Does Zoroastrian religion believe in Miracles?", slug: "does-zoroastrian-religion-believe-in-miracles-tmy-jame-jamshe-dof-30-10-16" },
      { title: "What is the Bareshnum?", slug: "what-is-the-bareshnum-jamd-jamshed-of-16-23-10-16" },
      { title: "The Relevance of ‘Gehs’", slug: "the-relevance-of-gehs-parsi-times-of-2-10-16" },
      { title: "What is a Nahan?", slug: "what-is-a-nahan-jame-jamshed-of-9-10-16" },
      { title: "What is the Chinwad Pul (bridge)", slug: "tell-me-why-jame-jamshed-of-2-10-16" },
    ],
  },
  {
    id: "quotes",
    title: "Quotes",
    blurb: "Passages from Zoroastrian texts.",
    items: [{ title: "Quotes from Zoroastrian Texts", slug: "quotes-from-zoroastrian-texts" }],
  },
  {
    id: "books",
    title: "Books",
    blurb: "Links to books by Dr. Karanjia and related works.",
    items: [{ title: "Links to Books", slug: "books-on-zoroastrian-religion" }],
  },
  {
    id: "series",
    title: "Sasanian History Series",
    blurb: "Serial essays on the Sasanian dynasty, from founding kings to the last emperors.",
    items: [
      {
        title: "SSS 42. Yazdezerd III - Part 5 (End)",
        slug: "sss-42-yazdezerd-iii-yazdezerd-sheheryar-the-last-sasanian-emperor-part-5-end",
      },
      {
        title: "SSS 41. Yazdezerd III - Part 4",
        slug: "sss-41-yazdezerd-iii-yazdezerd-sheheryar-the-last-sasanian-emperor-part-4",
      },
      {
        title: "SSS 40. Yazdezerd III - Part 3",
        slug: "sss-40-yazdezerd-iii-yazdezerd-sheheryar-the-last-sasanian-emperor-part-3",
      },
      {
        title: "SSS 39. Yazdezerd III - Part 2",
        slug: "sss-39-yazdezerd-iii-yazdezerd-sheheryar-the-last-sasanian-emperor-part-2",
      },
      {
        title: "SSS 38. Yazdezerd III - Part 1",
        slug: "sss-38-yazdezerd-sheheryar-yazdezerd-iii-the-last-sasanian-emperor-part-1",
      },
      {
        title: "SSS 37. Ten Rulers in Eight Years - Part 2",
        slug: "sss-37-10-rulers-in-8-years-before-the-last-sasanian-emperor-part-2",
      },
      {
        title: "SSS 36. Ten Rulers in Eight Years - Part 1",
        slug: "sss-36-10-rulers-in-8-years-628-635before-the-last-sasanian-emperor-part-1",
      },
      {
        title: "SSS 35. King Kobad II / Shiroy (Feb 628 - Nov 628)",
        slug: "sss-35-king-kobad-ii-shiroy-feb-628-nov-628",
      },
      {
        title: "SSS 34. King Khushru Parviz - Part 11 (last)",
        slug: "sss-34-king-khushru-parviz-khushru-cosroe-ii-591-628-part-11-last",
      },
      {
        title: "SSS 33. King Khushru Parviz - Part 10",
        slug: "sss-33-king-khushru-parviz-khushru-cosroe-ii-591-628-part-10",
      },
      {
        title: "SSS 32. King Khushru Parviz - Part 9",
        slug: "sss-32-king-khushru-parviz-khushru-cosroe-ii-591-628-part-9",
      },
      {
        title: "SSS 31. King Khushru Parviz - Part 8",
        slug: "sss-31-king-khushru-parviz-khushru-cosroe-ii-591-628-part-8",
      },
      {
        title: "SSS 30. King Khushru Parviz - Part 7",
        slug: "sss-30-king-khushru-parviz-khushru-cosroe-ii-591-628-part-7",
      },
      {
        title: "SSS 29. King Khushru Parviz - Part 6",
        slug: "sss-29-king-khushru-parviz-khushru-cosroe-ii-591-628-part-6",
      },
      {
        title: "SSS 28. King Khushru Parviz - Part 5",
        slug: "sss-28-king-khushru-parviz-khushru-cosroe-ii-591-628-part-5",
      },
      {
        title: "SSS 27. King Khushru Parviz - Part 4",
        slug: "sss-27-king-khushru-parviz-khushru-cosroe-ii-591-628-part-4",
      },
      {
        title: "SSS 26. King Khushru Parviz - Part 3",
        slug: "sss-26-king-khushru-parviz-khushru-cosroe-ii-591-628-part-3",
      },
      {
        title: "SSS 25. King Khushru Parviz - Part 2",
        slug: "sss-24-king-khushru-parviz-khushru-cosroe-ii-591-628-part-2",
      },
      {
        title: "SSS 24. King Khushru Parviz - Part 1",
        slug: "sss-24-king-khushru-parviz-khushru-cosroe-ii-591-628-part-1",
      },
      {
        title: "SSS 23. King Hormazd IV - Part 2",
        slug: "sss-23-king-hormazd-iv-579-591-part-2",
      },
      {
        title: "SSS 22. King Hormazd IV - Part 1",
        slug: "sss-22-king-hormazd-iv-579-591-part-1",
      },
      {
        title: "SSS 21. King Khushru / Nosherwan Ādel - Part 7 (last)",
        slug: "sss-21-king-khushru-cosroe-i-nosherwan-adel-531-579-part-7-last",
      },
      {
        title: "SSS 20. King Khushru / Nosherwan Ādel - Part 6",
        slug: "sss-20-king-khushru-cosroe-i-nosherwan-adel-531-579-part-6",
      },
      {
        title: "SSS 19. King Khushru / Nosherwan Ādel - Part 5",
        slug: "sss-19-king-khushru-cosroe-i-nosherwan-adel-531-579-part-5",
      },
      {
        title: "SSS 18. King Khushru / Nosherwan Ādel - Part 4",
        slug: "sss18-king-khushru-cosroe-i-nosherwan-adel-531-579-part-4",
      },
      {
        title: "SSS 17. King Khushru / Nosherwan Ādel - Part 3",
        slug: "sss17-king-khushru-cosroe-i-nosherwan-adel-531-579-part-3",
      },
      {
        title: "SSS 16. King Khushru / Nosherwan Ādel - Part 2",
        slug: "sss15-king-khushru-cosroe-i-nosherwan-adel-531-579-part-2",
      },
      {
        title: "SSS 15. King Khushru / Nosherwan Ādel - Part 1",
        slug: "sss15-king-khushru-cosroe-i-nosherwan-adel-531-579-part-i",
      },
      {
        title: "SSS 14. Kings Balāsh, Kobād I and Jamasp",
        slug: "sss14-kings-balash-palash-484-487-kobad-i-487-496-498-591-and-jamasp-496-498",
      },
      {
        title: "SSS 13. Kings Yazdezard II, Hormazd III & Piruz I",
        slug: "sss13-kings-yazdezard-ii-440-457-hormazd-iii-457-458-piruz-i-458-484",
      },
      {
        title: "SSS 12. King Behram V, Behram-gur - Part 4",
        slug: "sss12-king-behram-v-behram-gur-419-439-part-4-concluded",
      },
      {
        title: "SSS 11. King Behram V, Behram-gur - Part 3",
        slug: "sss11-king-behram-v-behram-gur-part-3",
      },
      {
        title: "SSS 10. King Behram V, Behram-gur - Part 2",
        slug: "sss10-king-behram-v-behram-gur-part-2",
      },
      {
        title: "SSS 9. King Behram V, Behram-gur - Part 1",
        slug: "sss9-king-behram-v-behram-gur-part-1",
      },
      {
        title: "SSS 8. Yazdezerd I (Athil) and 3 kings before him",
        slug: "sss7-yazdezerd-i-athil-and-3-kings-before-him",
      },
      {
        title: "SSS 7. Shahpur II, The Great - Part 2",
        slug: "sss6-shahpur-ii-the-great-part-2",
      },
      {
        title: "SSS 6. Shahpur II, The Great - Part 1",
        slug: "sss6-shahpur-ii-the-great-1",
      },
      {
        title: "SSS 5. Shahpur I",
        slug: "sss5-shahpur-i",
      },
      {
        title: "SSS 4. Ardeshir Bābekān - Part 3",
        slug: "sss4-ardeshir-babekan-part-3-concluded",
      },
      {
        title: "SSS 3. Ardeshir Bābekān - Part 2",
        slug: "sss3-ardeshir-babekanpart-2",
      },
      {
        title: "SSS 2. Ardeshir Bābekān - Part 1",
        slug: "sss2-ardeshir-babekan-papakan-226-240-ce",
      },
      {
        title: "SSS 1. Sasanian Dynasty (224-651 CE)",
        slug: "sss1-sasanian-dynasty-224-651-ce",
      },
    ],
  },
];

export function findSectionForSlug(slug: string): Section | undefined {
  return sections.find((s) => s.items.some((i) => i.slug === slug));
}

export function breadcrumbsForSlug(slug: string): { label: string; href: string }[] {
  const crumbs: { label: string; href: string }[] = [
    { label: "Home", href: "/" },
  ];
  const section = findSectionForSlug(slug);
  if (section) {
    crumbs.push({ label: section.title, href: `/section/${section.id}` });
    const item = section.items.find((i) => i.slug === slug);
    if (item) crumbs.push({ label: item.title, href: `/article/${slug}` });
  } else if (slug === "about") {
    crumbs.push({ label: "About", href: "/article/about" });
  }
  return crumbs;
}

export const homeFeatured = [
  "lets-understand-zoroastrianism-mar-sep-2016",
  "prophet-zarathushtra",
  "navjot-ritual",
  "how-to-do-the-kasti-ritual",
  "festivals-of-zoroastrians",
  "tell-me-why",
  "history-of-iran-highlights",
  "stories-from-the-shahnameh",
] as const;

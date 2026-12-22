/**
 * The How-to section's own words (/how-to/ and the lines that lead to it), in
 * every language.
 *
 * The guides themselves are content, written in English like the lessons, and not translated yet
 * (src/content/guides/); only the hub and the links into it are copy. A module
 * of its own for the same reason as `learn.ts`: one file holds the section's
 * words in every language, and each language's catalog spreads its slice in.
 *
 * English first: every other language's object is typed as the English one.
 */

export const howToEn = {
  howTo: {
    /** The section's name: breadcrumbs, search result labels. */
    name: 'How-to',
    meta: {
      title: 'How-to: Short Answers to Everyday Money Questions | nidhi',
      description: 'Short guides that answer one money question each, in plain words: what the answer is, what to check, and where to read more. Free, no sign-up.',
    },
    crumbHome: 'Home',
    h1: 'What do you need help with?',
    lede: 'Each guide answers one money question in a few minutes. You’ll see what to check and, when there’s a longer lesson, a link to it.',
    scope: 'What you do next depends on your country, income and contracts.',
    /** Hub groups, in the reader's words. Ids match `group` in src/content.config.ts. */
    groups: {
      month: 'Getting through the month',
      owe: 'I owe money',
      stock: 'Taking stock',
      borders: 'Money across borders',
      safe: 'Is this safe?',
    } as Record<string, string>,
    /** `{n}` is a whole number of minutes. */
    readTime: '{n} min read',
    /** On a guide card outside English: the guide itself is in English. */
    inEnglish: 'Guide in English',
    empty: 'The first guides are on their way.',
    emptyLink: 'Browse the lessons in the meantime',
    schemaListName: 'How-to guides',
    /** /blog/: the How-to guides collection's line, and its link to the hub. `{count}` is the number of live guides. */
    blogBody: 'A short guide gives a plain answer first, then a few steps or a worked example.',
    blogAll: 'All {count} how-to guides',
    allInEnglish: 'How-to guides are in English.',
    /** Home page: the How-to guides' line among the routes in the Lessons section, and the FAQ item (also in FAQPage data). */
    homeBody: 'Short how-to guides give a plain answer first, then a few steps or a worked example.',
    faqQ: 'Can I get help with just one money question?',
    faqA: 'Yes. Each short how-to guide answers one question: the answer first, then a few steps or a worked example. You can stop when you have your answer.',
    faqLink: 'Browse how-to guides',
    /** The hub's search (guides only; what is typed stays in the browser), the topic links, and the layers built switched off (src/utils/guideLayers.ts). */
    searchLabel: 'Search the guides',
    searchPlaceholder: 'For example: credit card bill',
    searchClear: 'Clear',
    resultsHeading: 'Guides that match',
    noGuides: 'No guide matches that yet.',
    /** Said to a screen reader after a search. */
    countOne: '1 guide matches.',
    countOther: '{n} guides match.',
    lessonsFallback: 'Lessons that may help',
    groupAll: 'All {count} guides in this group',
    /** A group page's introduction, also its meta description. Ids match `group`. */
    groupIntros: {
      month: 'Short guides for the weeks before payday: what your month costs, what is left, and what has to be paid when.',
      owe: 'Short guides for debts and borrowing: listing what you owe, understanding a card’s minimum payment, and comparing the total cost of loans and instalment plans.',
      stock: 'Short guides for seeing where you stand: what you own and owe, and every account and payment in one place.',
      borders: 'Short guides for comparing money-transfer quotes by how much the recipient actually receives.',
      safe: 'Short guides for checking suspicious money messages and whether a money website is genuine.',
    } as Record<string, string>,
    situationsHeading: 'What\'s happening?',
    filtersLabel: 'Show guides about',
    filtersAll: 'Everything',
    inEnglishLessons: 'Lesson in English',
    /** Under the "no lessons match" line of a search on /blog/ that matched nothing. */
    searchEmpty: 'Or a short how-to guide might answer it:',
    /** The label on a search result that is a guide rather than a lesson. */
    searchGuide: 'How-to',
    /** On the volunteer page, for a visitor who came for help, not to help. */
    volunteerLine: 'Looking for help with your own money?',
    volunteerLink: 'Short how-to guides',
  },
};

export const howToHi: typeof howToEn = {
  howTo: {
    name: 'कैसे करें',
    meta: {
      title: 'कैसे करें: पैसों के रोज़ के सवालों के छोटे जवाब | nidhi',
      description: 'छोटी गाइडें, जिनमें से हर एक पैसों से जुड़े एक सवाल का जवाब आसान शब्दों में देती है: जवाब क्या है, क्या जाँचना है, और आगे कहाँ पढ़ें। मुफ़्त, बिना साइन-अप।',
    },
    crumbHome: 'होम',
    h1: 'आपको किस बात में मदद चाहिए?',
    lede: 'हर गाइड में कुछ मिनटों में पैसों से जुड़े एक सवाल का जवाब मिलता है। आप देख सकेंगे कि क्या जाँचना है। अगर इस विषय पर कोई लंबा पाठ है, तो उसका लिंक भी मिलेगा।',
    scope: 'आगे क्या करना है, यह आपके देश, आपकी आय और आपके अनुबंधों पर निर्भर करता है।',
    groups: {
      month: 'महीना कैसे निकले',
      owe: 'मुझ पर कर्ज़ है',
      stock: 'अपनी स्थिति का हिसाब',
      borders: 'देशों के बीच पैसा',
      safe: 'क्या यह सुरक्षित है?',
    },
    readTime: '{n} मिनट में पढ़ें',
    inEnglish: 'गाइड अंग्रेज़ी में',
    empty: 'पहली गाइडें जल्द आ रही हैं।',
    emptyLink: 'तब तक पाठ देखें',
    schemaListName: 'कैसे करें: गाइडें',
    blogBody: 'छोटी गाइड पहले सीधा जवाब देती है, फिर कुछ कदम या हल किया हुआ उदाहरण।',
    blogAll: 'सभी {count} गाइडें',
    allInEnglish: 'गाइडें अंग्रेज़ी में हैं।',
    homeBody: 'छोटी गाइडें पहले सीधा जवाब देती हैं, फिर कुछ कदम या हल किया हुआ उदाहरण।',
    faqQ: 'क्या मुझे पैसों से जुड़े सिर्फ़ एक सवाल का जवाब मिल सकता है?',
    faqA: 'हाँ। हर छोटी गाइड एक सवाल का जवाब देती है: पहले जवाब, फिर कुछ कदम या हल किया हुआ उदाहरण। जवाब मिल जाए तो आप वहीं रुक सकते हैं।',
    faqLink: 'गाइडें देखें',
    searchLabel: 'गाइडों में खोजें',
    searchPlaceholder: 'जैसे: क्रेडिट कार्ड का बिल',
    searchClear: 'साफ़ करें',
    resultsHeading: 'मिलती-जुलती गाइडें',
    noGuides: 'अभी कोई गाइड इससे मेल नहीं खाती।',
    /** Said to a screen reader after a search. */
    countOne: '{n} गाइड मिली।',
    countOther: '{n} गाइडें मिलीं।',
    lessonsFallback: 'ये पाठ मदद कर सकते हैं',
    groupAll: 'इस समूह की सभी {count} गाइडें',
    groupIntros: {
      month: 'तनख़्वाह से पहले के हफ़्तों के लिए छोटी गाइडें: महीने का खर्च कितना है, कितना बचता है, और क्या कब चुकाना है।',
      owe: 'कर्ज़ और उधार के लिए छोटी गाइडें: अपने कर्ज़ों की सूची बनाना, क्रेडिट कार्ड का न्यूनतम भुगतान समझना, और लोन व किस्तों वाली योजनाओं की कुल लागत की तुलना करना।',
      stock: 'अपनी स्थिति देखने के लिए छोटी गाइडें: आपके पास क्या है और आप पर क्या बकाया है, और सारे खाते व भुगतान एक जगह।',
      borders: 'पैसे भेजने के अलग-अलग प्रस्तावों की तुलना के लिए छोटी गाइडें: पाने वाले को असल में कितनी रकम मिलती है।',
      safe: 'पैसों से जुड़े संदिग्ध मैसेज और वेबसाइट के असली होने की जाँच के लिए छोटी गाइडें।',
    },
    situationsHeading: 'क्या हो रहा है?',
    filtersLabel: 'इन विषयों की गाइडें दिखाएँ',
    filtersAll: 'सब',
    inEnglishLessons: 'पाठ अंग्रेज़ी में',
    searchEmpty: 'या हो सकता है कोई छोटी गाइड इसका जवाब दे:',
    searchGuide: 'कैसे करें',
    volunteerLine: 'अपने पैसों से जुड़ी मदद चाहिए?',
    volunteerLink: 'कैसे करें: छोटी गाइडें',
  },
};

export const howToEs: typeof howToEn = {
  howTo: {
    name: 'Cómo hacerlo',
    meta: {
      title: 'Cómo hacerlo: respuestas breves a dudas de dinero cotidianas | nidhi',
      description: 'Guías breves que responden a una pregunta de dinero cada una, con palabras sencillas: cuál es la respuesta, qué comprobar y dónde leer más. Gratis y sin registro.',
    },
    crumbHome: 'Inicio',
    h1: '¿Con qué necesitas ayuda?',
    lede: 'Cada guía responde a una pregunta de dinero en pocos minutos. Verás qué comprobar y, cuando haya una lección más larga, un enlace a ella.',
    scope: 'Lo que hagas después depende de tu país, tus ingresos y tus contratos.',
    groups: {
      month: 'Llegar a fin de mes',
      owe: 'Tengo deudas',
      stock: 'Hacer balance',
      borders: 'Dinero entre países',
      safe: '¿Es seguro?',
    },
    readTime: '{n} min de lectura',
    inEnglish: 'Guía en inglés',
    empty: 'Las primeras guías están en camino.',
    emptyLink: 'Mientras tanto, explora las lecciones',
    schemaListName: 'Guías Cómo hacerlo',
    blogBody: 'Una guía breve da primero una respuesta clara y después unos pasos o un ejemplo resuelto.',
    blogAll: 'Ver las {count} guías',
    allInEnglish: 'Las guías están en inglés.',
    homeBody: 'Las guías breves dan primero una respuesta clara y después unos pasos o un ejemplo resuelto.',
    faqQ: '¿Puedo encontrar ayuda con una sola pregunta sobre dinero?',
    faqA: 'Sí. Cada guía breve responde una pregunta: primero la respuesta y después unos pasos o un ejemplo resuelto. Puedes parar en cuanto tengas tu respuesta.',
    faqLink: 'Ver las guías',
    searchLabel: 'Buscar en las guías',
    searchPlaceholder: 'Por ejemplo: pago de la tarjeta',
    searchClear: 'Borrar',
    resultsHeading: 'Guías que coinciden',
    noGuides: 'Todavía ninguna guía coincide con eso.',
    /** Said to a screen reader after a search. */
    countOne: '1 guía coincide.',
    countOther: '{n} guías coinciden.',
    lessonsFallback: 'Lecciones que pueden ayudar',
    groupAll: 'Las {count} guías de este grupo',
    groupIntros: {
      month: 'Guías breves para las semanas antes de cobrar: cuánto gastas al mes, cuánto queda y qué hay que pagar y cuándo.',
      owe: 'Guías breves sobre deudas y préstamos: hacer una lista de lo que debes, entender el pago mínimo de la tarjeta y comparar el costo total de préstamos y compras a plazos.',
      stock: 'Guías breves para ver dónde estás: lo que tienes y lo que debes, y todas tus cuentas y pagos en un solo lugar.',
      borders: 'Guías breves para comparar ofertas de envío de dinero según cuánto recibe realmente la otra persona.',
      safe: 'Guías breves para comprobar mensajes sospechosos sobre dinero y si una web sobre dinero es auténtica.',
    },
    situationsHeading: '¿Qué está pasando?',
    filtersLabel: 'Mostrar guías sobre',
    filtersAll: 'Todo',
    inEnglishLessons: 'Lección en inglés',
    searchEmpty: 'O quizá una guía breve lo responda:',
    searchGuide: 'Cómo hacerlo',
    volunteerLine: '¿Buscas ayuda con tu propio dinero?',
    volunteerLink: 'Guías breves Cómo hacerlo',
  },
};

export const howToCs: typeof howToEn = {
  howTo: {
    name: 'Jak na to',
    meta: {
      title: 'Jak na to: krátké odpovědi na běžné otázky o penězích | nidhi',
      description: 'Krátké návody, z nichž každý odpovídá na jednu otázku o penězích jednoduchými slovy: jaká je odpověď, co si ověřit a kde číst dál. Zdarma a bez registrace.',
    },
    crumbHome: 'Úvod',
    h1: 'S čím potřebujete pomoct?',
    lede: 'Každý návod odpoví za pár minut na jednu otázku o\u00A0penězích. Uvidíte, co si ověřit, a\u00A0pokud existuje delší lekce, najdete i\u00A0odkaz na ni.',
    scope: 'Další postup závisí na vaší zemi, příjmech a\u00A0smlouvách.',
    groups: {
      month: 'Jak vyjít do výplaty',
      owe: 'Mám dluhy',
      stock: 'Přehled o penězích',
      borders: 'Peníze přes hranice',
      safe: 'Je to bezpečné?',
    },
    readTime: '{n} min čtení',
    inEnglish: 'Návod v angličtině',
    empty: 'První návody se připravují.',
    emptyLink: 'Mezitím si projděte lekce',
    schemaListName: 'Návody Jak na to',
    blogBody: 'Krátký návod nejdřív jasně odpoví a pak ukáže pár kroků nebo vyřešený příklad.',
    blogAll: 'Všechny návody ({count})',
    allInEnglish: 'Návody jsou v angličtině.',
    homeBody: 'Krátké návody nejdřív jasně odpoví a pak ukážou pár kroků nebo vyřešený příklad.',
    faqQ: 'Najdu tu pomoc i s jedinou otázkou o penězích?',
    faqA: 'Ano. Každý krátký návod odpovídá na jednu otázku: nejdřív odpověď, pak pár kroků nebo vyřešený příklad. Jakmile máte odpověď, můžete skončit.',
    faqLink: 'Projít návody',
    searchLabel: 'Hledat v návodech',
    searchPlaceholder: 'Například: splátka kreditní karty',
    searchClear: 'Vymazat',
    resultsHeading: 'Návody, které odpovídají',
    noGuides: 'Tomu zatím žádný návod neodpovídá.',
    /** Said to a screen reader after a search. */
    countOne: 'Počet nalezených návodů: 1.',
    countOther: 'Počet nalezených návodů: {n}.',
    lessonsFallback: 'Lekce, které mohou pomoct',
    groupAll: 'Všechny návody v této skupině ({count})',
    groupIntros: {
      month: 'Krátké návody na týdny před výplatou: jaké jsou vaše měsíční výdaje, kolik zbývá a co je třeba kdy zaplatit.',
      owe: 'Krátké návody k dluhům a půjčkám: jak sepsat, co dlužíte, porozumět minimální splátce kreditní karty a porovnat celkové náklady půjček a nákupů na splátky.',
      stock: 'Krátké návody pro přehled o vašich financích: co vlastníte, co dlužíte a jak mít všechny účty a pravidelné platby na jednom místě.',
      borders: 'Krátké návody, jak porovnat nabídky převodu peněz podle toho, kolik příjemce skutečně dostane.',
      safe: 'Krátké návody, jak prověřit podezřelé zprávy o penězích a pravost finančních webů.',
    },
    situationsHeading: 'Co se děje?',
    filtersLabel: 'Zobrazit návody podle tématu',
    filtersAll: 'Vše',
    inEnglishLessons: 'Lekce v angličtině',
    searchEmpty: 'Nebo možná odpoví krátký návod:',
    searchGuide: 'Jak na to',
    volunteerLine: 'Hledáte pomoc s vlastními penězi?',
    volunteerLink: 'Krátké návody Jak na to',
  },
};

export const howToMr: typeof howToEn = {
  howTo: {
    name: 'कसे करायचे',
    meta: {
      title: 'कसे करायचे: पैशांच्या रोजच्या प्रश्नांची छोटी उत्तरे | nidhi',
      description: 'छोट्या मार्गदर्शिका: प्रत्येक मार्गदर्शिका पैशांच्या एका प्रश्नाचे उत्तर सोप्या शब्दांत देते आणि काय तपासायचे, पुढे कुठे वाचायचे तेही सांगते. मोफत, नोंदणीशिवाय.',
    },
    crumbHome: 'मुख्यपृष्ठ',
    h1: 'तुम्हाला कशात मदत हवी आहे?',
    lede: 'प्रत्येक मार्गदर्शिका पैशांच्या एका प्रश्नाचे उत्तर काही मिनिटांत देते. काय तपासायचे ते तुम्हाला दिसेल. या विषयावर मोठा धडा असल्यास त्याची लिंकही मिळेल.',
    scope: 'तुम्ही पुढे काय करता हे तुमच्या देशावर, उत्पन्नावर आणि करारांवर अवलंबून असते.',
    groups: {
      month: 'महिना कसा निभवायचा',
      owe: 'माझ्यावर कर्ज आहे',
      stock: 'तुमच्या पैशांचा आढावा',
      borders: 'देशांदरम्यान पैसे',
      safe: 'हे सुरक्षित आहे का?',
    },
    readTime: '{n} मिनिटांचे वाचन',
    inEnglish: 'मार्गदर्शिका इंग्रजीत',
    empty: 'पहिल्या मार्गदर्शिका लवकरच येत आहेत.',
    emptyLink: 'तोपर्यंत धडे पाहा',
    schemaListName: 'कसे करायचे: मार्गदर्शिका',
    blogBody: 'छोटी मार्गदर्शिका आधी सरळ उत्तर देते, मग काही पायऱ्या किंवा सोडवलेले उदाहरण दाखवते.',
    blogAll: 'सर्व {count} मार्गदर्शिका',
    allInEnglish: 'मार्गदर्शिका इंग्रजीत आहेत.',
    homeBody: 'छोट्या मार्गदर्शिका आधी सरळ उत्तर देतात, मग काही पायऱ्या किंवा सोडवलेले उदाहरण दाखवतात.',
    faqQ: 'पैशांबद्दलच्या फक्त एका प्रश्नासाठी मदत मिळू शकते का?',
    faqA: 'हो. प्रत्येक छोटी मार्गदर्शिका एका प्रश्नाचे उत्तर देते: आधी उत्तर, मग काही पायऱ्या किंवा सोडवलेले उदाहरण. उत्तर मिळाले की तुम्ही तिथेच थांबू शकता.',
    faqLink: 'मार्गदर्शिका पाहा',
    searchLabel: 'मार्गदर्शिकांमध्ये शोधा',
    searchPlaceholder: 'उदा.: क्रेडिट कार्डचे बिल',
    searchClear: 'पुसा',
    resultsHeading: 'जुळणाऱ्या मार्गदर्शिका',
    noGuides: 'अजून कोणतीही मार्गदर्शिका याच्याशी जुळत नाही.',
    /** Said to a screen reader after a search. */
    countOne: '1 मार्गदर्शिका जुळते.',
    countOther: '{n} मार्गदर्शिका जुळतात.',
    lessonsFallback: 'हे धडे मदत करू शकतात',
    groupAll: 'या गटातील सर्व {count} मार्गदर्शिका',
    groupIntros: {
      month: 'पगाराआधीच्या आठवड्यांसाठी छोट्या मार्गदर्शिका: महिन्याचा खर्च किती आहे, किती उरते, आणि काय कधी भरायचे.',
      owe: 'कर्ज आणि उधारीसाठी छोट्या मार्गदर्शिका: तुमच्या कर्जांची यादी करणे, क्रेडिट कार्डची किमान देय रक्कम समजून घेणे, आणि कर्जे व हप्त्यांच्या योजनांच्या एकूण खर्चाची तुलना करणे.',
      stock: 'तुमची स्थिती पाहण्यासाठी छोट्या मार्गदर्शिका: तुमच्याकडे काय आहे आणि काय देणे आहे, आणि सगळी खाती व देयके एका ठिकाणी.',
      borders: 'पैसे पाठवण्याच्या वेगवेगळ्या ऑफरची तुलना करण्यासाठी छोट्या मार्गदर्शिका: पैसे घेणाऱ्या व्यक्तीला प्रत्यक्षात किती रक्कम मिळते.',
      safe: 'पैशांशी संबंधित संशयास्पद संदेश आणि वेबसाइट खरी आहे का हे तपासण्यासाठी छोट्या मार्गदर्शिका.',
    },
    situationsHeading: 'काय घडत आहे?',
    filtersLabel: 'या विषयांच्या मार्गदर्शिका दाखवा',
    filtersAll: 'सगळे',
    inEnglishLessons: 'धडा इंग्रजीत',
    searchEmpty: 'किंवा कदाचित एखादी छोटी मार्गदर्शिका याचे उत्तर देईल:',
    searchGuide: 'कसे करायचे',
    volunteerLine: 'स्वतःच्या पैशांबाबत मदत हवी आहे?',
    volunteerLink: 'कसे करायचे: छोट्या मार्गदर्शिका',
  },
};

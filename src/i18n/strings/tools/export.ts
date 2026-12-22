/**
 * What every free tool says about keeping a copy of its results, in every
 * language: the "Save or share" block, the parts of the spreadsheet every tool
 * shares, and the frame of the printed report.
 *
 * Each tool's own sheet and column names live in that tool's module, under
 * `island.export`; this module holds only what the four have in common, so the
 * buttons read the same on every tool.
 *
 * The spreadsheet's sheet names are kept short (a sheet name holds at most 31
 * characters, and `xlsx.ts` cuts anything longer), and they are names, not
 * sentences.
 *
 * What is not here: the file name, which is `nidhi-<tool>-<date>.xlsx` in every
 * language because it names the file and not the reader's words; the
 * extensions `.xlsx` and `PDF`, which are the same everywhere and sit inside the
 * button labels; and the analytics labels on the buttons.
 */

export const exportEn = {
  /** In front of a field's error message, so it is told apart from help text by more than colour. */
  fieldError: 'Error: {message}',
  damagedHeading: 'This link cannot be opened',
  damagedLink: 'This link is incomplete or has changed. Ask the sender for the full link, or start again.',
  startAgain: 'Start again',
  fieldUnreadable: 'This value could not be read. Enter it again.',
  /** The button that brings back what was just removed or reset, and what is said once a Reset is undone. */
  undo: 'Undo',
  undone: 'Your figures are back.',
  heading: 'Save or share these results',
  /** Shown above a tool when the browser runs no JavaScript: the page does not calculate. */
  noScript: 'This tool needs JavaScript, which is off or blocked in this browser. The figures below are an example and will not change when you type.',
  spreadsheet: 'Download as a spreadsheet (Excel, Google Sheets)',
  print: 'Make a PDF report',
  note: 'Made on your device. Nothing is uploaded.',
  /** Shown only in Instagram's or Facebook's in-app browser, which may not save files or print. */
  inApp: 'Inside an app? Open this page in your phone’s browser first (••• menu), then save.',
  /** Announced after a spreadsheet download, since some phones save without a sign. */
  downloaded: 'Spreadsheet made. Check your downloads.',
  /** Why the two buttons do nothing yet. */
  notReady: 'These work once the results are showing.',
  /** The printed report (ToolReport.tsx). `{date}` is YYYY-MM-DD. */
  report: {
    heading: 'Your results',
    made: 'Made on {date}',
    answer: 'Your answer',
    meaning: 'What this means',
    entered: 'What you entered',
    assumptions: 'Assumptions and limits',
    sampled: 'Every fifth year is shown, and the last. The spreadsheet has every year.',
    footer: 'Made with nidhi.today on {date}. An educational estimate, not financial advice. This report holds the values you typed. It was made on your device, and nothing was uploaded.',
    beta: "The nidhi planner is in development. Its free beta is planned to open in the first quarter of 2027: nidhi.today/beta/",
  },
  sheets: {
    about: 'About',
    inputs: 'Inputs',
  },
  columns: {
    item: 'Item',
    value: 'Value',
  },
  about: {
    tool: 'Tool',
    made: 'Made on',
    currency: 'Currency',
    page: 'Page',
    privacy: 'Privacy',
    privacyText: 'Made in your browser. nidhi never received these figures, and cannot see or delete this file.',
    note: 'Note',
    noteText:
      'An educational estimate from a free tool, not financial advice. The page explains how it is worked out and what it leaves out.',
    beta: "Planner beta",
    betaText: "The nidhi planner is in development. Its free beta is planned to open in the first quarter of 2027: nidhi.today/beta/",
  },
  /**
   * How a chart writes amounts (`chartAmounts.ts`). The heading above a chart
   * names the currency and the scale once, and the gridlines carry bare
   * numbers. `short` is what follows the number on a label that stands alone
   * and so carries its own unit: "€547K", "₹18.7L".
   */
  chart: {
    amountsIn: 'Amounts in {currency}',
    amountsInScale: 'Amounts in {scale} of {currency}',
    scales: { thousand: 'thousands', lakh: 'lakhs', crore: 'crores', million: 'millions', billion: 'billions' },
    short: { thousand: '{n}K', lakh: '{n}L', crore: '{n}Cr', million: '{n}M', billion: '{n}B' },
  },
  yes: 'Yes',
  no: 'No',
};

/**
 * Hindi. The register is the tools': आप, plain verbs, the glossary's
 * ब्राउज़र. "Spreadsheet" stays स्प्रेडशीट, as Indian office software calls it.
 */
export const exportHi: typeof exportEn = {
  fieldError: 'त्रुटि: {message}',
  damagedHeading: 'यह लिंक खोला नहीं जा सकता',
  damagedLink: 'यह लिंक अधूरा है या बदल गया है। भेजने वाले से पूरा लिंक माँगें, या फिर से शुरू करें।',
  startAgain: 'फिर से शुरू करें',
  fieldUnreadable: 'यह मान पढ़ा नहीं जा सका। इसे दोबारा लिखें।',
  undo: 'वापस लाएँ',
  undone: 'आपके आँकड़े वापस आ गए हैं।',
  heading: 'इन नतीजों को सेव या शेयर करें',
  /** Shown above a tool when the browser runs no JavaScript: the page does not calculate. */
  noScript: 'इस टूल के लिए JavaScript ज़रूरी है, जो इस ब्राउज़र में बंद या ब्लॉक है। नीचे के आँकड़े एक उदाहरण हैं और आपके कुछ भरने पर नहीं बदलेंगे।',
  spreadsheet: 'स्प्रेडशीट के रूप में डाउनलोड करें (Excel, Google Sheets)',
  print: 'PDF रिपोर्ट बनाएँ',
  note: 'आपके डिवाइस पर बनता है। कुछ भी अपलोड नहीं होता।',
  inApp: 'किसी ऐप के अंदर हैं? पहले यह पेज अपने फ़ोन के ब्राउज़र में खोलें (••• मेन्यू), फिर सेव करें।',
  downloaded: 'स्प्रेडशीट बन गई। अपने डाउनलोड देखें।',
  notReady: 'नतीजे दिखने के बाद ये बटन काम करते हैं।',
  report: {
    heading: 'आपके नतीजे',
    made: '{date} को बनाई गई',
    answer: 'आपका जवाब',
    meaning: 'इसका मतलब',
    entered: 'आपने क्या भरा',
    assumptions: 'मान्यताएँ और सीमाएँ',
    sampled: 'हर पाँचवाँ साल और आख़िरी साल दिखाया गया है। स्प्रेडशीट में हर साल की जानकारी है।',
    footer: 'nidhi.today पर {date} को बनाई गई। यह शैक्षिक अनुमान है, वित्तीय सलाह नहीं। इस रिपोर्ट में आपके भरे आँकड़े हैं। यह आपके डिवाइस पर बनी, और कुछ भी अपलोड नहीं हुआ।',
    beta: "nidhi का प्लानर बन रहा है। इसके मुफ़्त बीटा को 2027 की पहली तिमाही में खोलने की योजना है: nidhi.today/hi/beta/",
  },
  sheets: {
    about: 'जानकारी',
    inputs: 'आपकी भरी जानकारी',
  },
  columns: {
    item: 'विवरण',
    value: 'मान',
  },
  about: {
    tool: 'टूल',
    made: 'बनाने की तारीख़',
    currency: 'मुद्रा',
    page: 'पेज',
    privacy: 'प्राइवेसी',
    privacyText: 'आपके ब्राउज़र में बनी। ये आँकड़े nidhi तक कभी नहीं पहुँचे, और nidhi के पास यह फ़ाइल देखने या मिटाने का कोई तरीक़ा नहीं है।',
    note: 'ध्यान दें',
    noteText:
      'यह एक मुफ़्त टूल का शैक्षिक अनुमान है, वित्तीय सलाह नहीं। पेज बताता है कि इसकी गणना कैसे होती है और यह किन बातों को शामिल नहीं करता।',
    beta: "प्लानर बीटा",
    betaText: "nidhi का प्लानर बन रहा है। इसके मुफ़्त बीटा को 2027 की पहली तिमाही में खोलने की योजना है: nidhi.today/hi/beta/",
  },
  /**
   * Every currency is counted in हज़ार, लाख and करोड़, in a heading and on a
   * label alike: "€18.7 लाख" (owner, 19 November 2026, #678). The million and
   * thousand million words are not reached.
   */
  chart: {
    amountsIn: 'राशियाँ ({currency}\u00a0में)',
    amountsInScale: 'राशियाँ ({scale} {currency}\u00a0में)',
    scales: { thousand: 'हज़ार', lakh: 'लाख', crore: 'करोड़', million: 'दस लाख', billion: 'सौ करोड़' },
    short: { thousand: '{n}\u00a0हज़ार', lakh: '{n}\u00a0लाख', crore: '{n}\u00a0करोड़', million: '{n}M', billion: '{n}B' },
  },
  yes: 'हाँ',
  no: 'नहीं',
};

/** Spanish: tú, as the tools address the reader. */
export const exportEs: typeof exportEn = {
  fieldError: 'Error: {message}',
  damagedHeading: 'No se puede abrir este enlace',
  damagedLink: 'Este enlace está incompleto o ha cambiado. Pide el enlace completo a quien te lo envió o empieza de nuevo.',
  startAgain: 'Empezar de nuevo',
  fieldUnreadable: 'No se pudo leer este valor. Escríbelo de nuevo.',
  undo: 'Deshacer',
  undone: 'Se han recuperado tus cifras.',
  heading: 'Guarda o comparte estos resultados',
  /** Shown above a tool when the browser runs no JavaScript: the page does not calculate. */
  noScript: 'Esta herramienta necesita JavaScript, que en este navegador está desactivado o bloqueado. Las cifras de abajo son un ejemplo y no cambiarán cuando escribas.',
  spreadsheet: 'Descargar como hoja de cálculo (Excel, Google Sheets)',
  print: 'Crear un informe en PDF',
  note: 'Se crea en tu dispositivo. No se sube nada.',
  inApp: '¿Estás dentro de una app? Abre primero esta página en el navegador de tu teléfono (menú •••) y luego guarda.',
  downloaded: 'Hoja de cálculo creada. Mírala en tus descargas.',
  notReady: 'Funcionan cuando se muestran los resultados.',
  report: {
    heading: 'Tus resultados',
    made: 'Creado el {date}',
    answer: 'Tu respuesta',
    meaning: 'Qué significa',
    entered: 'Lo que escribiste',
    assumptions: 'Supuestos y límites',
    sampled: 'Se muestra un año de cada cinco, además del último. La hoja de cálculo contiene todos los años.',
    footer: 'Creado en nidhi.today el {date}. Una estimación con fines educativos, no asesoramiento financiero. Este informe contiene las cifras que escribiste. Se creó en tu dispositivo y no se subió nada.',
    beta: "El planificador de nidhi está en desarrollo. Está previsto que su beta gratuita se abra en el primer trimestre de 2027: nidhi.today/es/beta/",
  },
  sheets: {
    about: 'Información',
    inputs: 'Datos que escribiste',
  },
  columns: {
    item: 'Concepto',
    value: 'Valor',
  },
  about: {
    tool: 'Herramienta',
    made: 'Creado el',
    currency: 'Moneda',
    page: 'Página',
    privacy: 'Privacidad',
    privacyText: 'Creado en tu navegador. nidhi nunca recibió estas cifras y no puede ver ni borrar este archivo.',
    note: 'Nota',
    noteText:
      'Una estimación educativa de una herramienta gratuita, no asesoramiento financiero. La página explica cómo se calcula y qué deja fuera.',
    beta: "Beta del planificador",
    betaText: "El planificador de nidhi está en desarrollo. Está previsto que su beta gratuita se abra en el primer trimestre de 2027: nidhi.today/es/beta/",
  },
  /**
   * A Spanish page counts every currency in miles and millones, so the lakh
   * and crore words are not reached today. A thousand million on a label is
   * written in millions by the formatter ("2.500 M €"), never with a B.
   */
  chart: {
    amountsIn: 'Cantidades en {currency}',
    amountsInScale: 'Cantidades en {scale} de {currency}',
    scales: { thousand: 'miles', lakh: 'cientos de miles', crore: 'decenas de millones', million: 'millones', billion: 'miles de millones' },
    short: { thousand: '{n}\u00a0mil', lakh: '{n}\u00a0lakh', crore: '{n}\u00a0crore', million: '{n}\u00a0M', billion: '{n}\u00a0mil\u00a0M' },
  },
  yes: 'Sí',
  no: 'No',
};

/** Czech: vy, as the tools address the reader; imperatives in the plural. */
export const exportCs: typeof exportEn = {
  fieldError: 'Chyba: {message}',
  damagedHeading: 'Tento odkaz nelze otevřít',
  damagedLink: 'Tento odkaz je neúplný nebo byl změněn. Požádejte odesílatele o\u00A0celý odkaz, nebo začněte znovu.',
  startAgain: 'Začít znovu',
  fieldUnreadable: 'Tuto hodnotu se nepodařilo přečíst. Zadejte ji znovu.',
  undo: 'Vrátit zpět',
  undone: 'Vaše čísla jsou zpět.',
  heading: 'Uložte nebo sdílejte tyto výsledky',
  /** Shown above a tool when the browser runs no JavaScript: the page does not calculate. */
  noScript: 'Tento nástroj potřebuje JavaScript, který je v\u00a0tomto prohlížeči vypnutý nebo blokovaný. Čísla níže jsou ukázka a\u00a0při psaní se nezmění.',
  spreadsheet: 'Stáhnout jako tabulku (Excel, Google Sheets)',
  print: 'Vytvořit zprávu v PDF',
  note: 'Vzniká ve vašem zařízení. Nic se nenahrává.',
  inApp: 'Máte stránku otevřenou v aplikaci? Nejdřív ji otevřete v prohlížeči telefonu přes nabídku ••• a potom ji uložte.',
  downloaded: 'Tabulka je hotová. Najdete ji ve stažených souborech.',
  notReady: 'Fungují, jakmile se zobrazí výsledky.',
  report: {
    heading: 'Vaše výsledky',
    made: 'Vytvořeno {date}',
    answer: 'Vaše odpověď',
    meaning: 'Co to znamená',
    entered: 'Zadané údaje',
    assumptions: 'Předpoklady a omezení',
    sampled: 'Zobrazen je každý pátý rok a poslední rok. Tabulka obsahuje všechny roky.',
    footer: 'Vytvořeno na nidhi.today dne {date}. Vzdělávací odhad, ne finanční poradenství. Tato zpráva obsahuje zadaná čísla. Vznikla ve vašem zařízení a nic se nenahrálo.',
    beta: "Plánovač nidhi se připravuje. Jeho beta zdarma se má otevřít v\u00a0prvním čtvrtletí 2027: nidhi.today/cs/beta/",
  },
  sheets: {
    about: 'O souboru',
    inputs: 'Zadané údaje',
  },
  columns: {
    item: 'Položka',
    value: 'Hodnota',
  },
  about: {
    tool: 'Nástroj',
    made: 'Vytvořeno',
    currency: 'Měna',
    page: 'Stránka',
    privacy: 'Soukromí',
    privacyText: 'Vytvořeno ve vašem prohlížeči. nidhi tato čísla nikdy nedostalo a tento soubor nevidí ani nemůže smazat.',
    note: 'Poznámka',
    noteText:
      'Vzdělávací odhad z nástroje zdarma, ne finanční poradenství. Stránka vysvětluje, jak se počítá a co do výpočtu nezahrnuje.',
    beta: "Beta plánovače",
    betaText: "Plánovač nidhi se připravuje. Jeho beta zdarma se má otevřít v\u00a0prvním čtvrtletí 2027: nidhi.today/cs/beta/",
  },
  /**
   * A Czech page counts every currency in tisíce, miliony and miliardy, so the
   * lakh and crore words are not reached today. Never K, M or B.
   */
  chart: {
    amountsIn: 'Částky v\u00a0{currency}',
    amountsInScale: 'Částky v\u00a0{scale} {currency}',
    scales: { thousand: 'tisících', lakh: 'statisících', crore: 'desítkách milionů', million: 'milionech', billion: 'miliardách' },
    short: { thousand: '{n}\u00a0tis.', lakh: '{n}\u00a0lakh', crore: '{n}\u00a0crore', million: '{n}\u00a0mil.', billion: '{n}\u00a0mld.' },
  },
  yes: 'Ano',
  no: 'Ne',
};

/** Marathi: तुम्ही, as the tools address the reader. */
export const exportMr: typeof exportEn = {
  fieldError: 'त्रुटी: {message}',
  damagedHeading: 'ही लिंक उघडता येत नाही',
  damagedLink: 'ही लिंक अपूर्ण आहे किंवा बदलली गेली आहे. पाठवणाऱ्याकडे पूर्ण लिंक मागा किंवा पुन्हा सुरुवात करा.',
  startAgain: 'पुन्हा सुरुवात करा',
  fieldUnreadable: 'हे मूल्य वाचता आले नाही. ते पुन्हा भरा.',
  undo: 'पूर्ववत करा',
  undone: 'तुमचे आकडे परत आले आहेत.',
  heading: 'हे निकाल सेव्ह किंवा शेअर करा',
  /** Shown above a tool when the browser runs no JavaScript: the page does not calculate. */
  noScript: 'या साधनासाठी JavaScript आवश्यक आहे, जे या ब्राउझरमध्ये बंद किंवा ब्लॉक केलेले आहे. खालील आकडे उदाहरण आहेत आणि तुम्ही काही भरल्यावर बदलणार नाहीत.',
  spreadsheet: 'स्प्रेडशीट म्हणून डाउनलोड करा (Excel, Google Sheets)',
  print: 'PDF अहवाल तयार करा',
  note: 'तुमच्या डिव्हाइसवर तयार होते. काहीही अपलोड होत नाही.',
  inApp: 'एखाद्या ॲपच्या आत आहात? आधी हे पान तुमच्या फोनच्या ब्राउझरमध्ये उघडा (••• मेन्यू), मग सेव्ह करा.',
  downloaded: 'स्प्रेडशीट तयार झाली. तुमचे डाउनलोड पाहा.',
  notReady: 'निकाल दिसल्यावर ही बटणे काम करतात.',
  report: {
    heading: 'तुमचे निकाल',
    made: '{date} रोजी तयार केला',
    answer: 'तुमचे उत्तर',
    meaning: 'याचा अर्थ',
    entered: 'तुम्ही काय भरले',
    assumptions: 'गृहीतके आणि मर्यादा',
    sampled: 'दर पाचवे वर्ष आणि शेवटचे वर्ष दाखवले आहे. स्प्रेडशीटमध्ये प्रत्येक वर्षाचा समावेश आहे.',
    footer: 'nidhi.today वर {date} रोजी तयार केला. हा शैक्षणिक अंदाज आहे, आर्थिक सल्ला नाही. या अहवालात तुम्ही भरलेले आकडे आहेत. तो तुमच्या डिव्हाइसवर तयार झाला, आणि काहीही अपलोड झाले नाही.',
    beta: "nidhi\u00a0चा प्लॅनर तयार होत आहे. त्याचा मोफत बीटा 2027\u00a0च्या पहिल्या तिमाहीत सुरू करण्याची योजना आहे: nidhi.today/mr/beta/",
  },
  sheets: {
    about: 'माहिती',
    inputs: 'तुम्ही भरलेली माहिती',
  },
  columns: {
    item: 'तपशील',
    value: 'मूल्य',
  },
  about: {
    tool: 'साधन',
    made: 'तयार केल्याची तारीख',
    currency: 'चलन',
    page: 'पान',
    privacy: 'गोपनीयता',
    privacyText: 'तुमच्या ब्राउझरमध्ये तयार झाली. हे आकडे nidhi पर्यंत कधीच पोहोचले नाहीत, आणि nidhi ही फाइल पाहू किंवा हटवू शकत नाही.',
    note: 'टीप',
    noteText:
      'हा एका मोफत साधनाचा शैक्षणिक अंदाज आहे, आर्थिक सल्ला नाही. पानावर याची गणना कशी होते आणि यात कोणत्या गोष्टी धरलेल्या नाहीत हे सांगितले आहे.',
    beta: "प्लॅनर बीटा",
    betaText: "nidhi\u00a0चा प्लॅनर तयार होत आहे. त्याचा मोफत बीटा 2027\u00a0च्या पहिल्या तिमाहीत सुरू करण्याची योजना आहे: nidhi.today/mr/beta/",
  },
  /** As in Hindi: every currency in हजार, लाख and कोटी (#678). */
  chart: {
    amountsIn: 'रकमा ({currency}\u00a0मध्ये)',
    amountsInScale: 'रकमा ({scale} {currency}\u00a0मध्ये)',
    scales: { thousand: 'हजार', lakh: 'लाख', crore: 'कोटी', million: 'दहा लाख', billion: 'शंभर कोटी' },
    short: { thousand: '{n}\u00a0हजार', lakh: '{n}\u00a0लाख', crore: '{n}\u00a0कोटी', million: '{n}M', billion: '{n}B' },
  },
  yes: 'हो',
  no: 'नाही',
};

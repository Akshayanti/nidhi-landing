import type { ModuleId, ModuleCopy } from '../../utils/learningModules.ts';

export const modulesEn = {
  unit: 'Module {n}',
  browse: 'View curriculum',
  explore: 'Explore',
  readingProgress: 'Reading progress',
  previousLesson: 'Previous lesson',
  shareSave: 'Share or save',
  noticeShort: 'For education only. This lesson gives no personal investment advice.',
  noticeFull: 'Full notice',
  nextLesson: 'Next lesson',
  topicLinks: 'Topics',
  shortcuts: 'What would you like to find?',
  pay: 'My payslip',
  budget: 'Budgeting',
  loans: 'Compare loans',
  scams: 'Spot a scam',
  first: 'First lesson without a mark',
  progress: '{read} of {total} marked',
  marks: 'Marks stay in this browser. You can now mark lessons yourself. Earlier visits may have left marks you can undo.',
  skip: 'Already comfortable with this? You can start with any module.',
  position: 'Lesson {n} of {total} in this module',
  end: 'End of module {n}',
  endLevel: 'End of this level',
  optional: 'Optional reading',
  back: 'Back to the lesson',
  resume: 'Continue on the main path',
  practice: 'Optional practice',
  topics: {
    snapshot: {
      question: 'What’s my net worth?',
      outcome: 'Estimate what you own minus what you owe, even with rough figures.',
    },
    ownership: {
      question: 'What’s mine and what’s shared?',
      outcome: 'Recognize assets and debts and work out your share of jointly owned property.',
    },
    access: {
      question: 'What money could I use in an emergency?',
      outcome: 'See how debt, changes in value and access to cash affect a financial cushion.',
    },
    pay: {
      question: 'Where does my pay go?',
      outcome: 'Distinguish salary, take-home pay and benefits, then follow money in and out.',
    },
    prices: {
      question: 'What will my money buy?',
      outcome: 'Compare purchasing power across time and countries and distinguish saving from investing.',
    },
    month: {
      question: 'What if this month costs more than expected?',
      outcome: 'Read a budget with a surplus or a shortfall and explore the roles of credit and insurance.',
    },
    risk: {
      question: 'How do investments differ?',
      outcome: 'Compare risks across types of investments and see what diversification can and cannot do.',
    },
    portfolio: {
      question: 'How does a portfolio change over time?',
      outcome: 'Trace the effects of tax rules, account types and rebalancing on investments.',
    },
    independence: {
      question: 'What could support me beyond a salary?',
      outcome: 'Explore financial independence and how income, loans, property and currencies fit together.',
    },
    goals: {
      question: 'How can I tell if I’m getting closer to a goal?',
      outcome: 'Connect a goal to a measure you can follow on a financial dashboard.',
    },
    bias: {
      question: 'Why do money choices feel different?',
      outcome: 'Spot the effects of losses, mental labels and the pull of the present.',
    },
    influence: {
      question: 'What sways my judgement?',
      outcome: 'Recognize overconfidence, price cues and the pressure to follow a crowd.',
    },
    stories: {
      question: 'Which stories shape my habits?',
      outcome: 'Trace beliefs about money from markets to home and explore ways to question them.',
    },
    scenarios: {
      question: 'What if my plans change?',
      outcome: 'Compare forecasts when income, expenses or a life event changes the picture.',
    },
    accounts: {
      question: 'Where does my money sit and come from?',
      outcome: 'Map cash reserves, accounts and ways income can change.',
    },
    borrowing: {
      question: 'How does borrowing change my options?',
      outcome: 'Compare loan costs and explore what changes when extra money becomes available.',
    },
    returns: {
      question: 'How much of a return do I keep?',
      outcome: 'Separate the effects of fees, taxes, inflation and where you live.',
    },
    review: {
      question: 'What might I miss when reviewing a plan?',
      outcome: 'Check assumptions about future income, insurance and investments and spot warning signs of fraud.',
    },
  } satisfies Record<ModuleId, ModuleCopy>,
};

export const modulesHi: typeof modulesEn = {
  unit: 'मॉड्यूल {n}',
  browse: 'पाठ्यक्रम देखें',
  explore: 'और देखें',
  readingProgress: 'पढ़ने की प्रगति',
  previousLesson: 'पिछला पाठ',
  shareSave: 'साझा करें या सेव करें',
  noticeShort: 'यह पाठ समझाने के लिए है। इसमें निवेश की व्यक्तिगत सलाह नहीं दी गई है।',
  noticeFull: 'पूरी सूचना',
  nextLesson: 'अगला पाठ',
  topicLinks: 'विषय',
  shortcuts: 'क्या जानना है?',
  pay: 'वेतन पर्ची',
  budget: 'बजट',
  loans: 'लोन की तुलना',
  scams: 'धोखाधड़ी पहचानें',
  first: 'पहला बिना निशान वाला पाठ',
  progress: '{total} में से {read} पर निशान',
  marks: 'निशान इसी ब्राउज़र में रहते हैं। अब आप ख़ुद निशान लगा सकते हैं और पिछली बार के निशान हटा सकते हैं।',
  skip: 'यह पहले से आता है? किसी भी मॉड्यूल से शुरू कर सकते हैं।',
  position: 'इस मॉड्यूल के {total} पाठों में से पाठ {n}',
  end: 'मॉड्यूल {n} का अंत',
  endLevel: 'इस स्तर का अंत',
  optional: 'चाहें तो और पढ़ें',
  back: 'पाठ पर लौटें',
  resume: 'मुख्य रास्ते पर आगे बढ़ें',
  practice: 'चाहें तो आज़माएँ',
  topics: {
    snapshot: {
      question: 'मेरी शुद्ध संपत्ति (net worth) कितनी है?',
      outcome: 'मोटे आँकड़ों से भी अपनी संपत्तियों के मूल्य में से कर्ज़ घटाकर अंदाज़ा लगाएँ।',
    },
    ownership: {
      question: 'क्या मेरा है और क्या साझा है?',
      outcome: 'अपनी संपत्तियाँ और कर्ज़ पहचानें और साझा संपत्ति में अपना हिस्सा निकालें।',
    },
    access: {
      question: 'आपात स्थिति में कौन सा पैसा काम आ सकता है?',
      outcome: 'समझें कि कर्ज़, क़ीमत में बदलाव और नकदी तक पहुँच से आपातकालीन बचत पर क्या असर पड़ता है।',
    },
    pay: {
      question: 'मेरी तनख़्वाह कहाँ जाती है?',
      outcome: 'वेतन, हाथ में आने वाली रकम और नौकरी के दूसरे फ़ायदों में फ़र्क़ समझें और देखें कि पैसा कहाँ से आता है और कहाँ जाता है।',
    },
    prices: {
      question: 'मेरे पैसे से क्या खरीदा जा सकता है?',
      outcome: 'अलग-अलग समय और देशों में पैसे की खरीदने की ताक़त की तुलना करें और बचत व निवेश का फ़र्क़ समझें।',
    },
    month: {
      question: 'महीने का ख़र्च उम्मीद से ज़्यादा हो तो?',
      outcome: 'बजट में बचत या कमी पहचानें और समझें कि उधार और बीमा कहाँ काम आते हैं।',
    },
    risk: {
      question: 'निवेश के तरीक़ों में क्या फ़र्क़ है?',
      outcome: 'अलग-अलग निवेशों के जोखिम की तुलना करें और समझें कि पैसा अलग-अलग जगह लगाने से क्या हो सकता है और क्या नहीं।',
    },
    portfolio: {
      question: 'समय के साथ पोर्टफ़ोलियो कैसे बदलता है?',
      outcome: 'देखें कि कर के नियम, खाते का प्रकार और दोबारा संतुलन बनाने से निवेश पर क्या असर पड़ता है।',
    },
    independence: {
      question: 'वेतन के अलावा और किसका सहारा हो सकता है?',
      outcome: 'वित्तीय स्वतंत्रता (financial independence) और उसमें आय, लोन, ज़मीन-मकान और अलग-अलग मुद्राओं की भूमिका समझें।',
    },
    goals: {
      question: 'कैसे पता चले कि लक्ष्य कितना क़रीब है?',
      outcome: 'लक्ष्य को ऐसे पैमाने से जोड़ें जिसे वित्तीय डैशबोर्ड पर देख सकें।',
    },
    bias: {
      question: 'पैसे से जुड़े फ़ैसले अलग क्यों लगते हैं?',
      outcome: 'नुक़सान, मन में पैसों के अलग-अलग खाने बनाने और आज के आकर्षण का असर पहचानें।',
    },
    influence: {
      question: 'मेरे फ़ैसले पर किसका असर पड़ता है?',
      outcome: 'ज़रूरत से ज़्यादा भरोसा, क़ीमत के संकेत और भीड़ के साथ चलने का दबाव पहचानें।',
    },
    stories: {
      question: 'कौन सी कहानियाँ मेरी आदतें बनाती हैं?',
      outcome: 'बाज़ार से घर तक पैसे से जुड़ी धारणाओं को पहचानें और उन्हें परखने के तरीक़े समझें।',
    },
    scenarios: {
      question: 'योजना बदल गई तो?',
      outcome: 'आय, ख़र्च या जीवन की किसी घटना से हालात बदलने पर अलग-अलग अनुमानों की तुलना करें।',
    },
    accounts: {
      question: 'मेरा पैसा कहाँ है और कहाँ से आता है?',
      outcome: 'हाथ में रखी रकम, खातों और आय में बदलाव की संभावनाओं का जायज़ा लें।',
    },
    borrowing: {
      question: 'उधार लेने से मेरे विकल्प कैसे बदलते हैं?',
      outcome: 'लोन की लागत की तुलना करें और देखें कि अतिरिक्त पैसा आने पर क्या बदलता है।',
    },
    returns: {
      question: 'रिटर्न में से मेरे पास कितना बचता है?',
      outcome: 'फ़ीस, कर, महँगाई और रहने की जगह का असर अलग-अलग समझें।',
    },
    review: {
      question: 'योजना की समीक्षा में क्या छूट सकता है?',
      outcome: 'भविष्य की आय, बीमा और निवेश की धारणाएँ परखें और धोखाधड़ी के संकेत पहचानें।',
    },
  } satisfies Record<ModuleId, ModuleCopy>,
};

export const modulesEs: typeof modulesEn = {
  unit: 'Módulo {n}',
  browse: 'Ver temario',
  explore: 'Explorar',
  readingProgress: 'Progreso de lectura',
  previousLesson: 'Lección anterior',
  shareSave: 'Compartir o guardar',
  noticeShort: 'Esta lección es educativa. No ofrece asesoramiento personal de inversión.',
  noticeFull: 'Aviso completo',
  nextLesson: 'Siguiente lección',
  topicLinks: 'Temas',
  shortcuts: '¿Qué te interesa hoy?',
  pay: 'Mi recibo de sueldo',
  budget: 'Presupuesto',
  loans: 'Comparar préstamos',
  scams: 'Detectar fraudes',
  first: 'Primera lección sin marcar',
  progress: '{read} de {total} marcadas',
  marks: 'Las marcas se guardan en este navegador. Ahora tú eliges qué marcar. Puedes quitar las marcas de visitas anteriores.',
  skip: '¿Ya conoces el tema? Puedes empezar por cualquier módulo.',
  position: 'Lección {n} de {total} del módulo',
  end: 'Fin del módulo {n}',
  endLevel: 'Fin del nivel',
  optional: 'Lectura opcional',
  back: 'Volver a la lección',
  resume: 'Seguir la ruta principal',
  practice: 'Práctica opcional',
  topics: {
    snapshot: {
      question: '¿Cuál es mi patrimonio neto?',
      outcome: 'Calcula cuánto te queda al restar lo que debes de lo que tienes, incluso con cifras aproximadas.',
    },
    ownership: {
      question: '¿Qué es mío y qué comparto?',
      outcome: 'Identifica tus activos y deudas y calcula tu parte de los bienes compartidos.',
    },
    access: {
      question: '¿Con qué dinero cuento en una emergencia?',
      outcome: 'Descubre cómo afectan las deudas, los cambios de valor y el acceso al efectivo a tu reserva.',
    },
    pay: {
      question: '¿Adónde va mi sueldo?',
      outcome: 'Distingue el sueldo bruto, el neto y las prestaciones y sigue las entradas y salidas de dinero.',
    },
    prices: {
      question: '¿Qué puedo comprar con mi dinero?',
      outcome: 'Compara el poder adquisitivo en distintas épocas y países y distingue el ahorro de la inversión.',
    },
    month: {
      question: '¿Y si este mes gasto más de lo previsto?',
      outcome: 'Reconoce cuándo sobra o falta dinero en un presupuesto y qué papel tienen el crédito y los seguros.',
    },
    risk: {
      question: '¿En qué se diferencian las inversiones?',
      outcome: 'Compara riesgos entre tipos de inversión y descubre las ventajas y los límites de diversificar.',
    },
    portfolio: {
      question: '¿Cómo cambia una cartera con el tiempo?',
      outcome: 'Examina cómo influyen los impuestos, los tipos de cuenta y el reajuste de la cartera en tus inversiones.',
    },
    independence: {
      question: '¿Con qué puedo contar además del sueldo?',
      outcome: 'Explora la independencia financiera y la relación entre ingresos, préstamos, inmuebles y monedas.',
    },
    goals: {
      question: '¿Cómo sé si me acerco a mi objetivo?',
      outcome: 'Relaciona un objetivo con un indicador que puedas seguir en un panel financiero.',
    },
    bias: {
      question: '¿Por qué no todas las decisiones de dinero se sienten igual?',
      outcome: 'Reconoce el efecto de las pérdidas, las etiquetas mentales y la preferencia por el presente.',
    },
    influence: {
      question: '¿Qué influye en mi criterio?',
      outcome: 'Identifica el exceso de confianza, las señales de los precios y la presión del grupo.',
    },
    stories: {
      question: '¿Qué historias moldean mis hábitos?',
      outcome: 'Rastrea las creencias sobre el dinero en los mercados y en casa y explora cómo cuestionarlas.',
    },
    scenarios: {
      question: '¿Y si cambian mis planes?',
      outcome: 'Compara previsiones cuando cambian los ingresos, los gastos o las circunstancias personales.',
    },
    accounts: {
      question: '¿Dónde está mi dinero y de dónde viene?',
      outcome: 'Identifica tus reservas de efectivo, tus cuentas y las formas en que pueden cambiar tus ingresos.',
    },
    borrowing: {
      question: '¿Cómo cambia un préstamo mis opciones?',
      outcome: 'Compara costos de préstamos y observa qué cambia cuando dispones de dinero extra.',
    },
    returns: {
      question: '¿Cuánto me queda de la rentabilidad?',
      outcome: 'Distingue los efectos de las comisiones, los impuestos, la inflación y el lugar donde vives.',
    },
    review: {
      question: '¿Qué se me puede escapar al revisar un plan?',
      outcome: 'Examina los supuestos sobre ingresos futuros, seguros e inversiones y reconoce indicios de fraude.',
    },
  } satisfies Record<ModuleId, ModuleCopy>,
};

export const modulesCs: typeof modulesEn = {
  unit: 'Modul {n}',
  browse: 'Přehled učiva',
  explore: 'Procházet',
  readingProgress: 'Pokrok ve čtení',
  previousLesson: 'Předchozí lekce',
  shareSave: 'Sdílet nebo uložit',
  noticeShort: 'Lekce slouží ke vzdělávání. Neobsahuje osobní investiční doporučení.',
  noticeFull: 'Celé upozornění',
  nextLesson: 'Další lekce',
  topicLinks: 'Témata',
  shortcuts: 'Co vás zajímá?',
  pay: 'Výplatní páska',
  budget: 'Rozpočet',
  loans: 'Srovnání úvěrů',
  scams: 'Jak poznat podvod',
  first: 'První neoznačená lekce',
  progress: 'Označeno {read} z {total}',
  marks: 'Značky zůstávají v tomto prohlížeči. Lekce si teď označujete sami. Značky z dřívějších návštěv můžete odstranit.',
  skip: 'Už se v tématu vyznáte? Můžete začít kterýmkoli modulem.',
  position: 'Lekce {n} z {total} v tomto modulu',
  end: 'Konec modulu {n}',
  endLevel: 'Konec této úrovně',
  optional: 'Volitelné čtení',
  back: 'Zpět na lekci',
  resume: 'Pokračovat po hlavní cestě',
  practice: 'Volitelné procvičení',
  topics: {
    snapshot: {
      question: 'Jaké je moje čisté jmění?',
      outcome: 'Odhadnete, kolik vám zbude po odečtení dluhů od majetku, i s přibližnými údaji.',
    },
    ownership: {
      question: 'Co patří mně a co vlastníme společně?',
      outcome: 'Rozlišíte majetek a dluhy a určíte svůj podíl na společném majetku.',
    },
    access: {
      question: 'Jaké peníze mám v nouzi po ruce?',
      outcome: 'Zjistíte, jak rezervu ovlivňují dluhy, změny hodnoty a dostupnost peněz.',
    },
    pay: {
      question: 'Kam jde moje výplata?',
      outcome: 'Rozlišíte hrubou mzdu, čistou mzdu a zaměstnanecké výhody a porovnáte příjmy s výdaji.',
    },
    prices: {
      question: 'Co si za své peníze koupím?',
      outcome: 'Porovnáte kupní sílu v čase a mezi zeměmi a rozlišíte spoření a investování.',
    },
    month: {
      question: 'Co když tento měsíc utratím víc, než čekám?',
      outcome: 'V rozpočtu poznáte přebytek i schodek a zjistíte, jakou roli hrají úvěry a pojištění.',
    },
    risk: {
      question: 'Jak se liší jednotlivé investice?',
      outcome: 'Porovnáte rizika různých investic a poznáte možnosti i meze rozložení rizika.',
    },
    portfolio: {
      question: 'Jak se portfolio časem mění?',
      outcome: 'Zjistíte, jak investice ovlivňují daně, typ účtu a změny poměru jednotlivých investic.',
    },
    independence: {
      question: 'Co mě může živit kromě výplaty?',
      outcome: 'Poznáte základy finanční nezávislosti a souvislosti mezi příjmy, úvěry, nemovitostmi a měnami.',
    },
    goals: {
      question: 'Jak poznám, že se blížím k cíli?',
      outcome: 'Propojíte cíl s ukazatelem, který můžete sledovat ve finančním přehledu.',
    },
    bias: {
      question: 'Proč každé rozhodnutí o penězích prožívám jinak?',
      outcome: 'Rozpoznáte vliv ztrát, pomyslných přihrádek na peníze a lákadel přítomnosti.',
    },
    influence: {
      question: 'Co ovlivňuje můj úsudek?',
      outcome: 'Poznáte přehnanou sebedůvěru, vliv uvedených cen i tlak okolí.',
    },
    stories: {
      question: 'Které příběhy utvářejí moje návyky?',
      outcome: 'Odhalíte představy o penězích na trzích i doma a možnosti, jak je prověřit.',
    },
    scenarios: {
      question: 'Co když se mé plány změní?',
      outcome: 'Porovnáte odhady při změně příjmů, výdajů nebo životní situace.',
    },
    accounts: {
      question: 'Kde mám peníze a odkud přicházejí?',
      outcome: 'Uděláte si přehled o rezervách, účtech a možných změnách příjmů.',
    },
    borrowing: {
      question: 'Jak úvěr ovlivní moje možnosti?',
      outcome: 'Porovnáte náklady na úvěry a zjistíte, co se změní, když máte peníze navíc.',
    },
    returns: {
      question: 'Kolik mi z výnosu zbude?',
      outcome: 'Rozlišíte vliv poplatků, daní, inflace a místa bydliště.',
    },
    review: {
      question: 'Co mi může při kontrole plánu uniknout?',
      outcome: 'Prověříte předpoklady o budoucích příjmech, pojištění a investicích a poznáte varovné známky podvodu.',
    },
  } satisfies Record<ModuleId, ModuleCopy>,
};

export const modulesMr: typeof modulesEn = {
  unit: 'भाग {n}',
  browse: 'अभ्यासक्रम पाहा',
  explore: 'आणखी पाहा',
  readingProgress: 'वाचनाची प्रगती',
  previousLesson: 'मागचा धडा',
  shareSave: 'शेअर करा किंवा जतन करा',
  noticeShort: 'हा धडा शिकण्यासाठी आहे. यात गुंतवणुकीचा वैयक्तिक सल्ला दिलेला नाही.',
  noticeFull: 'संपूर्ण सूचना',
  nextLesson: 'पुढचा धडा',
  topicLinks: 'विषय',
  shortcuts: 'काय जाणून घ्यायचं आहे?',
  pay: 'पगाराची पावती',
  budget: 'बजेट',
  loans: 'कर्जांची तुलना',
  scams: 'फसवणूक ओळखा',
  first: 'खूण नसलेला पहिला धडा',
  progress: '{total} पैकी {read} धड्यांवर खूण',
  marks: 'खुणा याच ब्राउझरमध्ये राहतात. आता तुम्ही स्वतः खूण करू शकता आणि आधीच्या भेटींतल्या खुणा काढू शकता.',
  skip: 'हे आधीच माहीत आहे? कोणत्याही भागापासून सुरुवात करता येते.',
  position: 'या भागातील {total} धड्यांपैकी धडा {n}',
  end: 'भाग {n} इथे संपतो',
  endLevel: 'ही पातळी इथे संपते',
  optional: 'आणखी वाचायचं असल्यास',
  back: 'धड्याकडे परत जा',
  resume: 'मुख्य मार्गावर पुढे चला',
  practice: 'इच्छेनुसार सराव',
  topics: {
    snapshot: {
      question: 'माझी निव्वळ संपत्ती किती आहे?',
      outcome: 'ढोबळ आकडे वापरूनही मालमत्तेच्या मूल्यातून देणी वजा करून अंदाज काढा.',
    },
    ownership: {
      question: 'माझं काय आणि सामायिक काय?',
      outcome: 'मालमत्ता आणि कर्जे ओळखा आणि सामायिक मालमत्तेतील तुमचा वाटा काढा.',
    },
    access: {
      question: 'अडचणीच्या वेळी कोणते पैसे वापरता येतील?',
      outcome: 'कर्जे, किमतीतील बदल आणि रोख रक्कम कधी मिळू शकते यांचा राखीव पैशांवर काय परिणाम होतो ते समजून घ्या.',
    },
    pay: {
      question: 'माझा पगार कुठे जातो?',
      outcome: 'एकूण पगार, हातातला पगार आणि नोकरीतले इतर लाभ यांतील फरक समजून घ्या आणि पैशांची ये-जा पाहा.',
    },
    prices: {
      question: 'माझ्या पैशांत काय घेता येईल?',
      outcome: 'वेगवेगळ्या काळात आणि देशांत पैशांची क्रयशक्ती कशी बदलते आणि बचत व गुंतवणूक यांत काय फरक आहे ते पाहा.',
    },
    month: {
      question: 'या महिन्यात अपेक्षेपेक्षा जास्त खर्च झाला तर?',
      outcome: 'बजेटमध्ये पैसे उरतात की कमी पडतात ते पाहा आणि कर्ज व विम्याची भूमिका समजून घ्या.',
    },
    risk: {
      question: 'गुंतवणुकीच्या प्रकारांत काय फरक असतो?',
      outcome: 'वेगवेगळ्या गुंतवणुकींची जोखीम तुलना करून पाहा आणि विविधीकरणाचे फायदे व मर्यादा समजून घ्या.',
    },
    portfolio: {
      question: 'काळानुसार गुंतवणुकीचा संच कसा बदलतो?',
      outcome: 'कराचे नियम, खात्याचा प्रकार आणि गुंतवणुकीचे प्रमाण पुन्हा जुळवणे यांचा परिणाम पाहा.',
    },
    independence: {
      question: 'पगाराशिवाय आणखी कोणता आधार असू शकतो?',
      outcome: 'आर्थिक स्वातंत्र्य म्हणजे काय आणि त्यात उत्पन्न, कर्जे, स्थावर मालमत्ता व वेगवेगळी चलने यांचा काय संबंध आहे ते पाहा.',
    },
    goals: {
      question: 'ध्येय किती जवळ आलं हे कसं कळेल?',
      outcome: 'आर्थिक आढाव्यात लक्ष ठेवता येईल असा मापदंड ध्येयाशी जोडा.',
    },
    bias: {
      question: 'पैशांबद्दलचे निर्णय वेगवेगळे का वाटतात?',
      outcome: 'नुकसान, मनात पैशांचे केलेले कप्पे आणि आजच्या फायद्याची ओढ यांचा परिणाम ओळखा.',
    },
    influence: {
      question: 'माझ्या मतावर कशाचा प्रभाव पडतो?',
      outcome: 'अतिआत्मविश्वास, किमतीतून मिळणारे संकेत आणि इतरांचं अनुकरण करण्याचा दबाव ओळखा.',
    },
    stories: {
      question: 'कोणत्या गोष्टींमुळे माझ्या सवयी घडतात?',
      outcome: 'बाजारात आणि घरात पैशांबद्दल कोणत्या समजुती असतात आणि त्या कशा तपासता येतात ते पाहा.',
    },
    scenarios: {
      question: 'माझे बेत बदलले तर?',
      outcome: 'उत्पन्न, खर्च किंवा आयुष्यातील एखाद्या घटनेमुळे परिस्थिती बदलली तर अंदाजांची तुलना करा.',
    },
    accounts: {
      question: 'माझे पैसे कुठे आहेत आणि कुठून येतात?',
      outcome: 'राखीव पैसे, खाती आणि उत्पन्नातील संभाव्य बदल यांचा आढावा घ्या.',
    },
    borrowing: {
      question: 'कर्ज घेतल्याने माझे पर्याय कसे बदलतात?',
      outcome: 'कर्जांच्या खर्चाची तुलना करा आणि जास्तीचे पैसे मिळाल्यावर काय बदलते ते पाहा.',
    },
    returns: {
      question: 'परताव्यातून माझ्याकडे किती उरते?',
      outcome: 'शुल्क, कर, महागाई आणि राहण्याचे ठिकाण यांचा वेगवेगळा परिणाम समजून घ्या.',
    },
    review: {
      question: 'योजनेचा आढावा घेताना काय निसटू शकते?',
      outcome: 'पुढचे उत्पन्न, विमा आणि गुंतवणूक यांबद्दलची गृहीतके तपासा आणि फसवणुकीची चिन्हे ओळखा.',
    },
  } satisfies Record<ModuleId, ModuleCopy>,
};

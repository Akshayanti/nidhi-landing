import { toolsHi } from './tools/index.ts';
import { learnHi } from './learn.ts';
import { howToHi } from './howTo.ts';
import type { Dict } from './types.ts';

/**
 * Hindi strings. Typed as `Dict`, so a missing or an extra key is a type error
 * and `catalog.test.ts` re-checks the key sets at build time.
 *
 * Two things that come from CLAUDE.md and apply throughout:
 *   - No em dashes and no double dashes. Devanagari uses the danda `।` as a
 *     full stop; inside a sentence, use a colon or a comma.
 *   - Describe common practice, never instruct. Imperatives are fine for
 *     neutral actions (list your accounts, check your statement), not for
 *     allocation, product or tax decisions.
 *
 * The vocabulary here is fixed by docs/i18n/hi-glossary.md; change a term
 * there first, so the lessons and the chrome keep agreeing.
 */
export const hi: Dict = {
  skipToContent: 'मुख्य सामग्री पर जाएँ',
  fullStop: '।',
  a11y: {
    breadcrumb: 'आप यहाँ हैं',
  },

  /**
   * The brand line, "Money, understood", in its one approved Hindi rendering,
   * पैसे की समझ, एकदम सहज. It appears five times in this file (here,
   * `nav.tagline` in the header, and three keys under `home`) and must read
   * identically in all five, which is what `docs/i18n/hi-glossary.md` records
   * it for. The slogan and header keys carry no danda (the line has no verb);
   * in running text a danda ends it.
   */
  meta: {
    defaultImageAlt: 'nidhi: पैसे की समझ, एकदम सहज। मुफ़्त पर्सनल फाइनेंस टूल और वित्तीय साक्षरता।',
  },

  languagePicker: {
    label: 'भाषा',
    current: 'वर्तमान भाषा',
  },

  nav: {
    primaryLabel: 'मुख्य',
    menuLabel: 'मेन्यू',
    menuCloseLabel: 'मेन्यू बंद करें',
    homeLabel: 'होम पेज',
    tagline: 'पैसे की समझ, एकदम सहज',
    newTabHint: ' (नए टैब में खुलता है)',
    groups: { learn: 'सीखें', tools: 'मुफ़्त टूल', about: 'परिचय', language: 'भाषा' },
    buttons: { tools: 'मुफ़्त टूल', learn: 'सीखें' },
    items: {
      blog: 'पाठ',
      blogTopics: 'विषय देखें',
      glossary: 'शब्दावली',
      learnEditorial: 'पाठ कैसे लिखे जाते हैं',
      multiCurrencyNetWorth: 'शुद्ध संपत्ति कैलकुलेटर',
      loanComparison: 'लोन की तुलना',
      monteCarloSimulator: 'मोंटे कार्लो सिम्युलेटर',
      inflationCalculator: 'महँगाई कैलकुलेटर',
      investOrPayOff: 'निवेश या कर्ज़ चुकाना',
      allTools: 'सभी मुफ़्त टूल',
      about: 'nidhi के बारे में',
      beliefs: 'मेरे सिद्धांत',
      editorialPolicy: 'संपादकीय नीति',
      changes: 'क्या बदला',
      contact: 'संपर्क करें',
      email: 'ईमेल',
      instagram: 'Instagram',
      beta: "प्लानर बीटा",
    },
    // Devanagari has no upper or lower case, so the desktop dropdown and the
    // sheet word these the same. They are listed separately anyway, because
    // `Dict` requires the keys and because a future edit may want them apart.
    menu: {
      multiCurrencyNetWorth: 'शुद्ध संपत्ति कैलकुलेटर',
      loanComparison: 'लोन की तुलना',
      monteCarloSimulator: 'मोंटे कार्लो सिम्युलेटर',
      inflationCalculator: 'महँगाई कैलकुलेटर',
      investOrPayOff: 'निवेश या कर्ज़ चुकाना',
      allTools: 'सभी मुफ़्त टूल देखें',
    },
  },

  footer: {
    navLabel: 'फ़ुटर',
    columns: {
      learn: 'सीखें',
      tools: 'मुफ़्त टूल',
      about: 'परिचय',
      connect: 'जुड़ें',
    },
    links: {
      blog: 'पाठ',
      blogTopics: 'विषय देखें',
      glossary: 'शब्दावली',
      multiCurrencyNetWorth: 'शुद्ध संपत्ति कैलकुलेटर',
      loanComparison: 'लोन की तुलना',
      monteCarloSimulator: 'मोंटे कार्लो सिम्युलेटर',
      inflationCalculator: 'महँगाई कैलकुलेटर',
      investOrPayOff: 'निवेश या कर्ज़ चुकाना',
      allTools: 'सभी मुफ़्त टूल',
      about: 'nidhi के बारे में',
      beliefs: 'मेरे सिद्धांत',
      volunteers: 'स्वयंसेवक',
      beta: "प्लानर बीटा",
      editorialPolicy: 'पाठ कैसे लिखे जाते हैं',
      changes: 'क्या बदला',
      accessibility: 'सुगम्यता',
      privacy: 'प्राइवेसी',
      cookieSettings: 'कुकी सेटिंग',
      thirdParty: 'तृतीय-पक्ष लाइसेंस',
    },
    disclaimerShort:
      'nidhi आपके पैसों को समझने में मदद के लिए शैक्षिक जानकारी और टूल देता है। यह लाइसेंस प्राप्त वित्तीय सलाहकार नहीं है।',
    disclaimerLong:
      'सामग्री और टूल सीखने के लिए हैं, इन्हें पेशेवर वित्तीय, निवेश या कर सलाह नहीं माना जाना चाहिए। किसी भी निवेश का पिछला प्रदर्शन आगे के नतीजों का संकेत नहीं देता।',
    copyright: '© {year} nidhi. सर्वाधिकार सुरक्षित।',
  },

  cookie: {
    currentYes: 'आपने “हाँ” चुना है।',
    currentNo: 'आपने “नहीं” चुना है।',
    title: 'कुकी के विकल्प',
    // The space at the end of `textBefore` and the one at the start of
    // `textAfter` are part of the sentence, not formatting.
    textBefore:
      'आपका जवाब जो भी हो, हम गिनते हैं कि हर पेज कितनी बार देखा गया, ताकि पता चले कि क्या काम आ रहा है। क्या हम आपके ',
    textEmphasis: 'क्लिक',
    textAfter:
      ' भी दर्ज कर सकते हैं और आपके ब्राउज़र में एक विज़िटर ID रख सकते हैं जो आपकी अलग-अलग विज़िट को जोड़ती है? इससे हमें टूटे लिंक और उलझाने वाले लेआउट ढूँढ़ने में मदद मिलेगी। कोई विज्ञापन नहीं है और आपका डेटा बेचा नहीं जाता।',
    privacyLink: 'देखें कि साइट क्या जमा करती है →',
    decline: 'नहीं',
    accept: 'हाँ',
  },

  theme: {
    groupLabel: 'थीम',
    light: 'लाइट',
    lightTitle: 'लाइट थीम',
    system: 'सिस्टम',
    systemTitle: 'सिस्टम के अनुसार थीम',
    dark: 'डार्क',
    darkTitle: 'डार्क थीम',
  },

  /**
   * There is no Hindi feed: the lessons are English and so is the feed that
   * carries them, and `BaseHead` links every page to that one. These values are
   * still translated, and still here, because the catalog mirrors `en` key for
   * key; a Hindi string a page does not currently render is cheaper than a key
   * that exists in one catalog only.
   */
  rss: {
    linkTitle: 'nidhi | पर्सनल फाइनेंस के पाठ',
    feedTitle: 'nidhi: पर्सनल फाइनेंस के पाठ',
    feedDescription:
      'मुफ़्त पर्सनल फाइनेंस शिक्षा: शुद्ध संपत्ति, बजट, बचत, निवेश और कर्ज़ का प्रबंधन। कदम दर कदम अपनी वित्तीय साक्षरता बढ़ाएँ।',
    guidesLinkTitle: 'nidhi | कैसे करें गाइडें',
    guidesFeedTitle: 'nidhi: कैसे करें गाइडें',
    guidesFeedDescription:
      'छोटी गाइडें, जिनमें से हर एक पैसों से जुड़े रोज़ के एक सवाल का जवाब देती है: पहले जवाब, फिर यह कि क्या जाँचना है, और पूरे पाठ का लिंक।',
  },

  // Page copy, one namespace per page. The same split-before-the-link,
  // split-after-the-link shape as the English catalog, used differently where
  // Hindi wants a different word order.
  about: {
    meta: {
      title: 'nidhi के बारे में: पर्सनल फाइनेंस की सीधी समझ | nidhi',
      description:
        'nidhi पर बैंक के पहले फ़ैसले से लेकर एस्टेट योजना (वसीयत और उत्तराधिकार) तक पर्सनल फाइनेंस समझें। जानें कि पाठ कौन लिखता है और स्रोत कैसे चुने जाते हैं।',
    },
    schema: {
      name: 'nidhi के बारे में',
      description:
        'nidhi पर बैंक के पहले फ़ैसले से लेकर एस्टेट योजना (वसीयत और उत्तराधिकार) तक पर्सनल फाइनेंस समझें। जानें कि पाठ कौन लिखता है और स्रोत कैसे चुने जाते हैं।',
      organization:
        'nidhi.today पर पूरे कामकाजी जीवन में काम आने वाले पर्सनल फाइनेंस के पाठ उनके स्रोतों के साथ मिलते हैं। रोज़ के ख़र्च, बचत, कर्ज़, निवेश, जोखिम, कर और रिटायरमेंट पर छोटे गाइड और मुफ़्त कैलकुलेटर भी हैं।',
      knowsAbout: {
        personalFinance: 'पर्सनल फाइनेंस',
        financialLiteracy: 'वित्तीय साक्षरता',
        netWorthTracking: 'शुद्ध संपत्ति का हिसाब',
        multiCurrencyFinance: 'कई मुद्राओं में पैसा',
        financialIndependence: 'वित्तीय स्वतंत्रता',
        moneyManagement: 'पैसे का प्रबंधन',
        saving: 'बचत',
        debt: 'कर्ज़',
        investing: 'निवेश',
        retirementPlanning: 'रिटायरमेंट योजना',
      },
      breadcrumbHome: 'होम',
      breadcrumbAbout: 'nidhi के बारे में',
    },
    title: 'nidhi के बारे में',
    intro:
      'nidhi पर आप पर्सनल फाइनेंस समझ सकते हैं, बैंक के पहले ऑफ़र से लेकर रिटायरमेंट से पहले और बाद की एस्टेट योजना (वसीयत और उत्तराधिकार) तक।',
    sections: {
      whyIStarted: 'मैंने nidhi क्यों शुरू किया',
      howLessonIsMade: 'एक पाठ कैसे बनता है',
      checkMyWork: 'मेरा काम ख़ुद जाँचें',
      whereItStops: 'nidhi की सीमाएँ',
    },
    body: {
      sourcesCount:
        'प्रकाशित {lessons} पाठों में आगे पढ़ने की सूचियाँ {sources} अलग-अलग किताबों, शोध-पत्रों और संदर्भ पेजों की ओर ले जाती हैं। यह गिनती सिर्फ़ “Suggested reading” (आगे पढ़ने के लिए) के नीचे दिए गए स्रोतों की है।',
      correctionsCount: {
        one: 'मैंने एक पाठ में {count} सुधार भी प्रकाशित किया है, जो तीन महीने तक उसी पाठ में दिखता है और ',
        few: 'मैंने पाठों में {count} सुधार भी प्रकाशित किए हैं, हर सुधार तीन महीने तक अपने पाठ में दिखता है और ',
        other: 'मैंने पाठों में {count} सुधार भी प्रकाशित किए हैं, हर सुधार तीन महीने तक अपने पाठ में दिखता है और ',
        link: 'संपादकीय नीति',
        after: ' में भी दर्ज है।',
      },
      whyIStarted: {
        before:
          "मुझे ऐसा टूल चाहिए था जिससे मैं कई मुद्राओं में अपना पैसा सँभाल सकूँ और एक से ज़्यादा देशों में अपनी ज़िंदगी की योजना बना सकूँ। ऐसा कोई टूल नहीं मिला, तो मैंने nidhi शुरू किया। मेरे अपने सवालों से ही ये पाठ निकले। पढ़ें ",
        link: 'मेरे सिद्धांत',
        after: '।',
      },
      howLessonIsMade: {
        before:
          'हर पाठ एक साफ़ सवाल से शुरू होता है। असली आँकड़ों के साथ उसका जवाब समझाया जाता है और हर दावे को उसके स्रोत से मिलाया जाता है। रिसर्च, लिखने, संपादन और जाँच में AI टूल मदद करते हैं। साइट और उसके टूल बनाने में भी उनकी मदद मिलती है। AI से मिला जवाब सिर्फ़ एक मसौदा है, कभी स्रोत नहीं। हर चरण में मेरी भागीदारी रहती है और हर पाठ मेरी समीक्षा और मंज़ूरी के बाद ही छपता है। पूरी प्रक्रिया ',
        link: 'संपादकीय नीति',
        after: ' में पढ़ें।',
      },
      checkMyWork:
        'पाठों में जिन टूल का ज़िक्र है, उन्हें मैंने इसलिए बनाया है कि आप ख़ुद हिसाब लगाकर देख सकें। अगर किसी पाठ का आधार कोई अध्ययन है, तो पाठ में उसका नाम मिलेगा और “Suggested reading” (आगे पढ़ने के लिए) में उसके स्रोत।',
      whereItStops:
        'nidhi समझाता है कि पैसा कैसे काम करता है। यहाँ आपको कभी यह नहीं बताया जाएगा कि कौन-सा फंड ख़रीदें। यह किसी लाइसेंस प्राप्त वित्तीय सलाहकार की राय नहीं है। अगर आपका फ़ैसला आपके कर निवास (tax\u00A0residency), कानूनी स्थिति या जोखिम लेने की क्षमता पर निर्भर है, तो किसी योग्य पेशेवर से बात करें।',
    },
    cta: {
      text: 'सवाल, सुधार, या बस हैलो कहना हो?',
      email: 'ईमेल hello@nidhi.today',
      instagram: 'Instagram @nidhi.today',
    },
    introWho: 'nidhi के पीछे एक ही व्यक्ति है।',
  },

  /**
   * The beliefs page. This is the site's own manifesto rather than a lesson:
   * the English is first person plural, warm and blunt ("we're full of it",
   * "slide into our DMs"), and the Hindi keeps that register instead of
   * flattening it into the lessons' neutral voice. What it does not do is
   * invent a gender for the one person behind the site, so the second
   * sentences are ergative or passive where English says "you" and "we"
   * without saying which.
   */
  beliefs: {
    meta: {
      title: 'पर्सनल फाइनेंस पर मेरे सिद्धांत | nidhi',
      description:
        'nidhi के पीछे मेरे सिद्धांत हैं कि पर्सनल फाइनेंस सबकी समझ में आए, हर नियम की वजह साफ़ हो और पाठ मुफ़्त रहें। कोई विज्ञापन नहीं और डेटा की बिक्री नहीं।',
    },
    schema: {
      name: 'मेरे सिद्धांत',
      description:
        'nidhi के पीछे मेरे सिद्धांत हैं कि पर्सनल फाइनेंस सबकी समझ में आए, हर नियम की वजह साफ़ हो और पाठ मुफ़्त रहें। कोई विज्ञापन नहीं और डेटा की बिक्री नहीं।',
      organization: 'nidhi पर आप पर्सनल फाइनेंस समझ सकते हैं, बैंक के पहले ऑफ़र से लेकर रिटायरमेंट से पहले और बाद की एस्टेट योजना (वसीयत और उत्तराधिकार) तक।',
      foundingLocation: 'प्राग',
      knowsAbout: {
        personalFinance: 'पर्सनल फाइनेंस',
        financialLiteracy: 'वित्तीय साक्षरता',
        moneyManagement: 'पैसे का प्रबंधन',
        multiCurrencyFinance: 'कई मुद्राओं में पैसा',
        saving: 'बचत',
        debt: 'कर्ज़',
        investing: 'निवेश',
        retirementPlanning: 'रिटायरमेंट योजना',
        financialIndependence: 'वित्तीय स्वतंत्रता',
        netWorthTracking: 'शुद्ध संपत्ति पर नज़र',
      },
      breadcrumbHome: 'होम',
      breadcrumbAbout: 'मेरे सिद्धांत',
    },
    title: 'मेरे सिद्धांत',
    items: {
      frustration: {
        heading: 'पैसा सँभालना और आसान होना चाहिए',
        body: 'वित्त की पढ़ाई किए बिना भी आप जान सकें कि आपका पैसा कहाँ जाता है, अपने विकल्प समझ सकें और आगे की योजना बना सकें।',
      },
      noPlanner: {
        heading: 'वित्तीय योजनाकार की मदद लेना आपकी मर्ज़ी हो',
        body: 'पहली नौकरी हो या रिटायरमेंट क़रीब हो, आपको अपनी वित्तीय स्थिति समझने के लिए किसी से कुछ ख़रीदने का दबाव नहीं झेलना चाहिए।',
      },
      accessibility: {
        heading: 'हर कोई अपना पैसा खुद संभाल सके',
        body: 'मैं क्वीयर हूँ, न्यूरोडाइवर्जेंट हूँ और गैर-श्वेत हूँ। सुगम्यता मेरे लिए निजी तौर पर मायने रखती है। पैसे के टूल तब भी काम करने चाहिए जब आप रंग न पहचान पाते हों, स्क्रीन रीडर इस्तेमाल करते हों, या आपको ADHD या डिस्लेक्सिया हो।',
      },
      freeForever: {
        heading: 'पाठ हमेशा के लिए मुफ़्त हैं',
        body: 'अगर कोई पाठ आपको बेहतर वित्तीय फ़ैसला लेने में मदद करता है, तो उसने अपना काम कर दिया, चाहे आप प्लानर कभी इस्तेमाल न करें।',
      },
      rulesOfThumb: {
        heading: 'हर मोटे-मोटे नियम की वजह साफ़ होनी चाहिए',
        body: 'मोटा-मोटा नियम (rule\u00A0of\u00A0thumb) एक शुरुआत है, जवाब नहीं।',
      },
      noAds: {
        heading: 'न विज्ञापन, न डेटा की बिक्री',
      },
      madeInPrague: {
        heading: 'प्राग में बना, लोगों की ज़ुबानी आगे बढ़ा',
        body: 'प्राग में मैंने nidhi अपने दम पर बनाया है, बिना वेंचर कैपिटल या मार्केटिंग टीम के। अगर यह आपके काम आया, तो किसी ऐसे व्यक्ति को इसके बारे में बताएँ जिसे इससे मदद मिल सकती है।',
      },
    },
    /** Each supporting note links to where the reader can check the commitment. */
    inPractice: {
      noPlanner: {
        text: 'हर पाठ पर उसका स्तर लिखा होता है, ताकि आप वहीं से शुरू कर सकें जहाँ आप हैं, और शब्दावली उन शब्दों को समझाती है जो पाठों में आते हैं।',
        link: 'शब्दावली में कोई शब्द देखें',
      },
      accessibility: {
        text: 'साइट बनाते समय कीबोर्ड से इस्तेमाल, आपके ब्राउज़र में चुने गए टेक्स्ट के आकार, कम मोशन और दोनों थीम का ध्यान रखा जाता है। सुगम्यता बेहतर करने पर मेरा काम जारी है।',
        link: 'देखें क्या जाँचा गया है और रुकावट कैसे बताएँ',
      },
      freeForever: {
        text: 'हर पाठ बिना खाते और बिना भुगतान के उपलब्ध है। यह बदलेगा नहीं।',
        link: 'सीखने का रास्ता खोलें',
      },
      rulesOfThumb: {
        text: 'यहाँ बताया जाता है कि नियम क्यों है, किस प्रमाण पर टिका है, कहाँ कमज़ोर पड़ता है और आपकी परिस्थितियाँ कैसे मायने रखती हैं।',
        link: 'पढ़ें कि पाठ कैसे लिखे और सुधारे जाते हैं',
      },
      noAds: {
        text: 'आपकी विज़िट सिर्फ़ आपकी अनुमति से आपस में जोड़ी जाती हैं। कैलकुलेटर में आप जो संख्याएँ भरते हैं, वे आपके ब्राउज़र में ही रहती हैं।',
        link: 'प्राइवेसी नोटिस और उसके तारीख़वार बदलाव पढ़ें',
      },
    },
    cta: {
      text: 'आप सहमत हैं, या आपकी राय अलग है?',
      sub: 'किसी भी हाल में, आपकी बात सुनकर मुझे अच्छा लगेगा',
      email: 'ईमेल hello@nidhi.today',
      instagram: 'Instagram @nidhi.today',
    },
  },

  /**
   * The accessibility page: what works, how it was reviewed, the barriers that
   * are still open, and how to report one. The barrier list is a record, so an
   * item is deleted from every catalog when it is fixed and added when one is
   * found. The address in the report sentence is the same in every language and
   * lives in the component, between `before` and `after`.
   */
  accessibility: {
    meta: {
      title: 'सुगम्यता: रुकावट की सूचना कैसे दें | nidhi',
      description:
        'जानें कि nidhi कीबोर्ड नेविगेशन, बड़े टेक्स्ट और स्क्रीन रीडर के लिए क्या करता है, क्या जाँचा गया है और रुकावट कैसे बताएँ।',
    },
    schema: {
      name: 'सुगम्यता',
      description:
        'जानें कि nidhi कीबोर्ड नेविगेशन, बड़े टेक्स्ट और स्क्रीन रीडर के लिए क्या करता है, क्या जाँचा गया है और रुकावट कैसे बताएँ।',
      breadcrumbHome: 'होम',
      breadcrumbThis: 'सुगम्यता',
    },
    title: 'सुगम्यता (accessibility)',
    intro:
      'आप पेज को जैसे भी पढ़ें या एक हिस्से से दूसरे तक जैसे भी जाएँ, मेरी कोशिश है कि आप आसानी से nidhi इस्तेमाल कर सकें। यहाँ देखें कि मैंने क्या जाँचा है, क्या छूट सकता है और किसी रुकावट के बारे में मुझे कैसे बताएँ।',
    sections: {
      works: 'आज क्या काम करता है',
      reviewed: 'सुगम्यता की जाँच कैसे होती है',
      barriers: 'वे रुकावटें जो मुझे पता हैं',
      report: 'मुझे रुकावट के बारे में बताएँ',
    },
    works: {
      textSize: 'टेक्स्ट आपके ब्राउज़र के टेक्स्ट आकार और ज़ूम के साथ बड़ा होता है।',
      keyboard: 'आप कीबोर्ड से एक लिंक, बटन या फ़ॉर्म के खाने से दूसरे तक जा सकते हैं। आप जहाँ हैं, उसके चारों ओर एक रेखा दिखती है। हर पेज की शुरुआत में सीधे मुख्य सामग्री पर जाने का लिंक है।',
      motion: 'अगर आपका डिवाइस कम मोशन माँगता है, तो ऐनिमेशन और धीरे-धीरे सरकने वाली स्क्रॉलिंग बंद रहती है।',
      theme: 'लाइट और डार्क, दो थीम हैं; इन्हें पन्ने के ऊपर के स्विच से चुना जा सकता है या आपके डिवाइस से लिया जाता है।',
      charts: 'मुफ़्त टूल में चार्ट की रेखाएँ रंग के साथ-साथ अपने पैटर्न से भी अलग दिखती हैं, और चार्ट कीबोर्ड से पढ़े जा सकते हैं। लोन तुलना टूल के बकाए वाले चार्ट के नीचे एक स्लाइडर और बटन भी हैं, जिनसे चार्ट को छुए बिना साल-दर-साल आगे-पीछे जाया जा सकता है।',
      screenReader: 'मुफ़्त टूल इस तरह बनाए गए हैं कि टाइप करना रुकने पर स्क्रीन रीडर नतीजा एक छोटे वाक्य में सुनाए और किसी खाने पर पहुँचने पर मदद का टेक्स्ट पढ़े।',
      lessons: 'हर पाठ एक छोटे सार से शुरू होता है, बताता है कि उसे पढ़ने में कितना समय लगेगा, और उस पर उसका स्तर लिखा होता है, ताकि आप शुरू करने से पहले तय कर सकें कि क्या पढ़ना है।',
      languages: 'साइट के अपने पन्ने पाँच भाषाओं में हैं। पाठ सिर्फ़ अंग्रेज़ी में हैं।',
    },
    reviewed: {
      scope: 'बदलाव प्रकाशित करने से पहले स्वचालित जाँचें देखती हैं कि टेक्स्ट बहुत छोटा तो नहीं, छूने में मुश्किल कंट्रोल तो नहीं और सामग्री स्क्रीन से बाहर तो नहीं निकल रही। हर पेज फ़ोन की चौड़ाई पर जाँचा जाता है। मुफ़्त टूल की सुगम्यता जाँच हर भाषा में, लाइट और डार्क दोनों थीम में भी होती है।',
      limits: 'इन जाँचों में कुछ दिक्कतें छूट सकती हैं। आपकी राय और स्क्रीन रीडर, असली फ़ोन या Windows High Contrast के साथ की गई जाँच की जगह ये नहीं ले सकतीं। इस बात की गारंटी नहीं है कि साइट हर किसी के लिए काम करेगी।',
    },
    barriers: {
      intro: 'मैंने यह सूची आख़िरी बार 23 दिसंबर 2026 को जाँची थी। किसी रुकावट का पता चलने पर उसे सूची में जोड़ा जाता है और ठीक होने पर हटा दिया जाता है।',
      none: 'मेरी जानकारी में इस संस्करण में अब कोई रुकावट बाक़ी नहीं है। हो सकता है कि मुझसे कुछ छूट गया हो।',
    },
    report: {
      before: 'पन्ने का नाम और आप क्या करने की कोशिश कर रहे थे, यह ',
      between: ' पर लिख भेजें, Instagram पर ',
      afterInstagram: ' को संदेश भेजें, या ',
      githubLink: 'GitHub पर रिपोर्ट दर्ज करें',
      after: '।',
      diagnosis: 'आपको अपना कोई निदान बताने की ज़रूरत नहीं है।',
      setting: 'अगर पन्ने पर कोई सेटिंग आपकी मदद करती, तो मुझे बताएँ कि कौन-सी।',
    },
  },

  /**
   * The editorial policy. The English keeps the same five step names in its
   * list that the lessons themselves use, so the list is translated with the
   * lessons' vocabulary rather than freshly: पहले आइडिया, फिर तर्क, फिर सबूत,
   * फिर वे जगहें जहाँ बात टूटती है, और आख़िर में वह जो आप पर निर्भर करता है। The
   * closing sentence of the first section points at the Corrections section
   * below it, so the Hindi names that section in its own words rather than
   * repeating the English heading.
   */
  editorialPolicy: {
    meta: {
      title: 'संपादकीय नीति: पाठ कैसे लिखे जाते हैं | nidhi',
      description:
        'nidhi पर पर्सनल फाइनेंस के पाठ कैसे लिखे, जाँचे और सुधारे जाते हैं, स्रोत कैसे चुने जाते हैं, AI की क्या भूमिका है और शिक्षा व सलाह में क्या अंतर है।',
    },
    schema: {
      name: 'संपादकीय नीति',
      description:
        'nidhi पर पर्सनल फाइनेंस के पाठ कैसे लिखे, जाँचे और सुधारे जाते हैं, स्रोत कैसे चुने जाते हैं, AI की क्या भूमिका है और शिक्षा व सलाह में क्या अंतर है।',
      breadcrumbHome: 'होम',
      breadcrumbThis: 'संपादकीय नीति',
    },
    title: 'पाठ कैसे लिखे जाते हैं',
    intro:
      {
      before: 'पैसे के बारे में लिखी हर बात को जाँचना आसान होना चाहिए और उसकी सीमाएँ साफ़ होनी चाहिए। यहाँ पढ़ें कि हर पाठ कैसे बनता है, उसके स्रोत कैसे चुने जाते हैं और उसे कैसे जाँचा और सुधारा जाता है। साथ ही, ',
      aboutLink: 'nidhi के बारे में',
      middle: ' और ',
      beliefsLink: 'मेरे सिद्धांत',
      after: ' भी पढ़ें।',
    },
    sections: {
      howALessonIsBuilt: 'हर विचार को समझने के पाँच चरण',
      anyCountry: 'आप जहाँ रहते हैं, वहाँ क्या बदलता है',
      sourcesAndFigures: 'आँकड़े कहाँ से आते हैं',
      ai: 'AI का इस्तेमाल कैसे होता है',
      advice: 'शिक्षा कहाँ रुकती है',
      corrections: 'सुधार',
    },
    body: {
      // Devanagari has no capitals, so the English's sentence-initial "Every
      // idea" becomes "हर आइडिया" inside a longer opening sentence.
      builtIntro:
        'हर पाठ रोज़मर्रा के किसी सवाल से शुरू होता है। फिर असली आँकड़ों की मदद से उसका जवाब समझाया जाता है। हर विचार, मोटे-मोटे नियम (rule\u00A0of\u00A0thumb) या आम चलन को समझाने के पाँच चरण हैं।',
      builtSteps: {
        idea: {
          lead: 'विचार क्या है।',
          rest: ' बात आसान भाषा में कही जाती है। किसी तकनीकी शब्द का मतलब पहली बार आने पर ही समझाया जाता है।',
        },
        why: {
          lead: 'लोग इसे क्यों इस्तेमाल करते हैं।',
          rest: ' यह किस समस्या का हल है और क्यों चलन में आया।',
        },
        evidence: {
          lead: 'सबूत।',
          rest: ' स्रोत के साथ और सीमाओं सहित: किस देश के आँकड़े, कौन से साल, और क्या छूट जाता है।',
        },
        breaks: {
          lead: 'कहाँ टूटता है।',
          rest: ' वे हालात जिनके लिए यह बना ही नहीं था।',
        },
        depends: {
          lead: 'आप पर क्या निर्भर है।',
          rest: ' आपका देश, आपकी आय कितनी स्थिर है, आपके पास कितना समय है, कर्ज़ और कर।',
        },
      },
      builtOutro:
        'मोटा-मोटा नियम एक शुरुआत है, जवाब नहीं। पाठ बताते हैं कि बहुत लोग क्या करते हैं, बिना उसे करने को कहे, और “हमेशा” और “कभी नहीं” जैसे शब्दों से तब तक बचते हैं, जब तक सबूत उन्हें न सँभाल सके।',
      anyCountry:
        {
        rules: 'मूल बातें हर जगह एक जैसी हैं, पर नियम अलग हैं। कर, रिटायरमेंट खाते, सरकारी पेंशन और लाभ, क्रेडिट स्कोर, जमा की सुरक्षा और उपभोक्ता कानून देश के हिसाब से बदलते हैं। कभी-कभी एक ही देश के भीतर भी फ़र्क़ होता है।',
        note: 'जहाँ किसी पाठ का जवाब इन नियमों पर निर्भर है, वहाँ यह साफ़ लिखा होता है। पाठ के बाद “Where to check locally” में बताया जाता है कि अपने यहाँ के नियम कहाँ देख सकते हैं।',
        evidence: "उदाहरण अक्सर यूरो में होते हैं: यह मुद्रा का चुनाव है, इस बात का संकेत नहीं कि कोई नियम यूरोपीय है। किसी एक देश के आँकड़ों से मिला सबूत, जैसे अमेरिकी शेयर बाज़ार का इतिहास, उसी रूप में बताया जाता है, इस जानकारी के साथ कि वह दूसरे बाज़ारों के बारे में क्या नहीं बता सकता।",
      },
      advice:
        {
        not: 'nidhi लाइसेंस प्राप्त वित्तीय सलाहकार नहीं है, और साइट पर कुछ भी व्यक्तिगत वित्तीय, निवेश या कर सलाह नहीं है। पाठ किसी ख़ास प्रोडक्ट, फंड या सिक्योरिटी की सिफ़ारिश नहीं करते।',
        past: 'किसी भी निवेश का पिछला प्रदर्शन भविष्य के नतीजों का संकेत नहीं होता।',
        professional: 'जो फ़ैसला आपके कर निवास (tax\u00A0residency), कानूनी स्थिति या जोखिम लेने की क्षमता पर निर्भर हो, उसमें कोई योग्य पेशेवर इन आइडिया को आपके हालात पर लागू कर सकता है।',
      },
      // The link is an address, so it reads the same in both languages and
      // the component holds it; only the two halves of the sentence move.
      corrections: {
        before:
          'कोई ग़लती दिखी? कोई आँकड़ा पुराना है, उसका स्रोत या मतलब नहीं लिखा है, कोई दावा अब सही नहीं है या दो पाठों की बातें मेल नहीं खातीं? मुझे ',
        after:
          ' पर ईमेल करें।',
      },
      builtReadBack: 'पाठ प्रकाशित करने से पहले उसे दो बातों के लिए दोबारा पढ़ा जाता है: उसके दावों को आधार मिलता है या नहीं, और कोई नया पाठक बिना शब्दकोश के उसे समझ पाएगा या नहीं।',
      sources: {
        where: 'हर दावे का आधार मूल स्रोत और भरोसेमंद दूसरे स्रोत हैं, जैसे मान्य किताबें, संदर्भ सामग्री और सार्वजनिक आँकड़े। हर पाठ के स्रोत अंत में “Suggested reading” (आगे पढ़ने के लिए) में मिलेंगे।',
        figures: 'जिन आँकड़ों के आधार पर कोई कदम उठाया जा सकता है, वे अपने स्रोत और दायरे के साथ आते हैं, और एक ही चीज़ का मान हर पाठ में वही रहता है।',
        labels: 'उदाहरणों में ऐसे आँकड़े होते हैं जो असल ज़िंदगी के क़रीब हों। जहाँ किसी नियम का एक तय स्रोत नहीं है, उसे मोटा-मोटा नियम कहा जाता है। अगर कोई आँकड़ा सिर्फ़ समझाने के लिए है, तो यह साफ़ लिखा होता है ताकि उसे भविष्य का अनुमान न समझा जाए।',
        rates: 'मुफ़्त टूल में विनिमय दरें (exchange\u00A0rates) केंद्रीय बैंकों और अन्य आधिकारिक स्रोतों की संदर्भ दरें हैं, और स्क्रीन पर उनकी तारीख़ दिखती है।',
      },
      ai: {
        uses: "पाठों पर शोध करने, उनका मसौदा लिखने और संपादन करने, उन्हें इस पेज के मानकों पर जाँचने, और साइट व उसके मुफ़्त टूल बनाने के लिए Anthropic के Claude और दूसरे AI एजेंट का इस्तेमाल किया जाता है।",
        checks: "अलग-अलग AI एजेंट एक-दूसरे के काम की जाँच करते हैं और पाठों और टूल के वित्तीय तर्क पर सवाल उठाते हैं। ये जाँचें पेशेवर सलाह की जगह नहीं ले सकतीं।",
        person: 'मेरे लिए AI का जवाब सिर्फ़ एक मसौदा है। उसे कभी स्रोत के तौर पर इस्तेमाल नहीं किया जाता। हर चरण में मेरी भागीदारी रहती है और हर पाठ मेरी समीक्षा और मंज़ूरी के बाद ही छपता है।',
        privacy: {
          before: 'आप जो भी लिखें या करें, साइट उसमें से कुछ भी किसी AI सेवा को नहीं भेजती। ',
          link: 'प्राइवेसी नोटिस',
          after: ' में लिखा है कि साइट क्या इकट्ठा करती है।',
        },
      },
      correctionsHow: 'जो सुधार आपकी समझ या फ़ैसले को बदल सकता है, वह पाठ में ही किया जाता है और उसकी “Updated” (अपडेट किया गया) तारीख़ में दिखता है। तीन महीने तक पाठ में उसका ज़िक्र रखा जाता है, और उसे यहाँ सूचीबद्ध किया जाता है, जहाँ वह बना रहता है।',
      correctionsTypos: 'टाइपिंग की ग़लतियाँ “Updated” तारीख़ बदले बिना ठीक की जाती हैं।',
    },
  },
  /**
   * The volunteers page (/volunteers/), the call for translators. Language names
   * are not here: they are names, in their own script, from LOCALE_META and the
   * page's list of upcoming editions.
   */
  volunteers: {
    meta: {
      title: 'nidhi के अनुवाद में मदद करें: स्वयंसेवक चाहिए | nidhi',
      description:
        'स्पैनिश, चेक, मराठी या किसी आगामी भाषा पर मातृभाषा जैसी पकड़ है? nidhi के शब्दों को सही और साफ़ बनाने और पाठों के अनुवाद में मदद करें।',
    },
    title: 'nidhi के अनुवाद में मदद करें',
    lead:
      'nidhi के पेजों और टूल के अनुवाद के मसौदे AI से तैयार किए जाते हैं। स्पैनिश, चेक और मराठी को मातृभाषा की तरह या लगभग उतनी ही अच्छी तरह जानने वाले स्वयंसेवकों (volunteers) की तलाश है, जो इन्हें जाँचें और पाठों का अनुवाद करने में मदद करें। पाठ अभी सिर्फ़ अंग्रेज़ी में हैं। वित्त का अनुभव हो तो स्वागत है।',
    nowHeading: 'अभी मदद चाहिए',
    nowNote: 'हिन्दी के लिए मदद पहले से है।',
    cta: 'स्वयंसेवक फ़ॉर्म खोलें',
    note: { before: 'फ़ॉर्म अंग्रेज़ी में है और Google Forms में खुलता है। वह क्या लेता है और उसे कितने समय तक रखा जाता है: ', link: 'प्राइवेसी नोटिस', after: '।' },
    nextHeading: 'आगे आने वाली भाषाएँ',
    nextNote:
      'फ़ॉर्म में अपना संपर्क विवरण दें। आपकी भाषा पर काम शुरू होते ही आपको मेरा संदेश मिलेगा।',
    doHeading: 'आपका काम',
    do: {
      review: 'अपनी भाषा में साइट के पेज और टूल जाँचना।',
      words: 'ऐसे शब्द बताना जो अटपटे, अस्पष्ट या ग़लत लगें।',
      lessons: 'पाठों के अनुवाद में मदद करना, ताकि वे आपकी भाषा में आने लगें।',
    },
    getHeading: 'आपको क्या मिलेगा',
    get: {
      say: { lead: 'शब्दों में आपकी राय:', rest: ' आपकी भाषा में nidhi पैसे को कैसे समझाए, यह तय करने में मदद।' },
      credit: {
        lead: 'श्रेय, अगर आप चाहें:',
        rest: ' साइट पर दिखने वाला नाम आप चुनें। एक भाषा के लिए कई लोगों को श्रेय मिल सकता है, और आप कभी भी नाम हटाने को कह सकते हैं।',
      },
      beta: {
        lead: "प्लानर बीटा का निमंत्रण, अगर आप चाहें:",
        rest: " फ़ॉर्म पर एक अलग, वैकल्पिक चुनाव। बीटा खुला रहते हुए अकाउंट बनाएँ, तो हर बीटा टेस्टर की तरह आपको भी लॉन्च के बाद 12 महीने तक पेड फ़ीचर्स मुफ़्त मिलेंगे। ",
        link: "बीटा कैसे काम करता है",
        after: "।",
      },
    },
  },
  beta: {
    meta: {
      title: "पैसों की योजना के लिए मुफ़्त प्लानर बीटा | nidhi",
      description: "मुफ़्त, सिर्फ़ निमंत्रण पर खुलने वाले nidhi प्लानर बीटा की वेटलिस्ट से जुड़ें। बीटा टेस्टर्स को लॉन्च के बाद 12 महीने तक पेड फ़ीचर्स मुफ़्त मिलते हैं।",
    },
    title: "प्लानर बीटा",
    lead: "प्लानर में आपकी संपत्ति, आपका कर्ज़, आपकी कमाई और आगे का अनुमानित खर्च एक जगह दिखते हैं। आप देख सकते हैं कि समय के साथ आपकी शुद्ध संपत्ति (net\u00A0worth) कैसे बदल सकती है और प्लानर कौन-सी मान्यताएँ इस्तेमाल करता है।",
    opens: "बीटा मुफ़्त है। इसे 2027 की पहली तिमाही में खोलने की योजना है। पहुँच इससे पहले भी, चरणों में, खुल सकती है। प्लानर के लॉन्च की तारीख़ अभी तय नहीं है।",
    inHeading: "प्लानर में क्या है",
    in: {
      netWorth: "आज की आपकी शुद्ध संपत्ति (net worth), आपकी चुनी मुद्राओं में, और उसका कितना हिस्सा आपकी किस मुद्रा में है। फिर आगे के कई सालों का हिसाब, जिसकी मान्यताएँ स्क्रीन पर दिखती हैं।",
      stop: "वह साल जब आपकी बचत आपका खर्च उठा सकती है, आपकी दी हुई मान्यताओं के आधार पर।",
      whatIf: "अगर आप ज़्यादा बचाएँ, तनख़्वाह कम हो जाए, महँगाई बढ़ जाए या रिटर्न कम रहें, तो क्या होगा। और बड़ी योजनाएँ: पाँच साल में घर, पढ़ाई की फ़ीस या शादी बाकी सब पर क्या असर डालती है।",
      not: "यह क्या नहीं है: बजट ऐप या सलाहकार। आँकड़े आप ख़ुद भरते हैं; यह आपके बैंक से नहीं जुड़ता, आपका खर्च ट्रैक नहीं करता और निवेश नहीं चुनता।",
    },
    language: "बीटा पहले अंग्रेज़ी में खुलेगा। बाकी भाषाएँ एक-एक करके जुड़ेंगी।",
    getHeading: "बीटा टेस्टर्स को क्या मिलेगा",
    get: {
      during: { heading: "बीटा के दौरान", text: "पेड फ़ीचर्स मुफ़्त हैं।" },
      freeYear: { heading: "प्लानर के लॉन्च के बाद 12 महीने तक", text: "पेड फ़ीचर्स मुफ़्त रहेंगे। यही आपका मुफ़्त साल है।" },
      after: { heading: "आपके मुफ़्त साल के बाद", text: "चुनना आपको है: पेड फ़ीचर्स शुरुआती सदस्यों की दर पर रखें, या फ़्री प्लान पर जाएँ।" },
      noCard: "बीटा के दौरान या आपके मुफ़्त साल में कार्ड की ज़रूरत नहीं होगी। पैसे तभी कटेंगे जब आप ख़ुद सब्सक्रिप्शन लेना चुनेंगे।",
    },
    doesHeading: "प्लानर क्या करता है",
    currencies: "एक मुद्रा इस्तेमाल की जा सकती है या कई।",
    does: {
      today: { lead: "आज की आपकी शुद्ध संपत्ति (net\u00a0worth)।", text: "यानी आपकी संपत्ति में से आपका कर्ज़ घटाकर जो बचे, आपकी चुनी मुद्राओं में। यह भी दिखता है कि उसका कितना हिस्सा आपकी किस मुद्रा में है।" },
      years: { lead: "आगे के साल।", text: "आपकी शुद्ध संपत्ति का आगे के सालों का हिसाब, जिसकी मान्यताएँ स्क्रीन पर दिखती हैं।" },
      stop: { lead: "आपकी बचत कब आपका खर्च उठा सकती है।", text: "वह साल जब ऐसा हो सकता है, आपकी दी हुई मान्यताओं के आधार पर।" },
      whatIf: { lead: "क्या होगा अगर...", text: "आप ज़्यादा बचाएँ, तनख़्वाह कम हो जाए, महँगाई बढ़ जाए या रिटर्न कम रहें?" },
      plans: { lead: "बड़ी योजनाएँ।", text: "पाँच साल में घर, पढ़ाई की फ़ीस या शादी बाकी सब पर क्या असर डालती है।" },
    },
    notHeading: "यह क्या नहीं करता",
    not: "यह बजट ऐप या सलाहकार नहीं है। अपने आँकड़े ख़ुद भरने होते हैं। यह आपके बैंक से नहीं जुड़ता, आपका खर्च ट्रैक नहीं करता और निवेश नहीं चुनता।",
    endHeading: "जब आपका मुफ़्त साल ख़त्म हो",
    end: {
      remind: "अकाउंट बन जाने के बाद, मुफ़्त साल ख़त्म होने से 30 दिन, 14 दिन और 1 दिन पहले प्लानर में और ईमेल से याद दिलाया जाएगा। फिर आपके पास दो विकल्प हैं।",
      keepHeading: "पेड फ़ीचर्स रखें",
      keep: "मुफ़्त साल पूरा होने के बाद भी आप 30 दिन तक शुरुआती क़ीमत पर सदस्यता ले सकते हैं। भुगतान हर साल होगा। जब तक सदस्यता जारी है, क़ीमत वही रहेगी।",
      cancel: "अगर आप सब्सक्रिप्शन रद्द करके बाद में लौटते हैं, तो सामान्य क़ीमत देनी होगी।",
      freeHeading: "फ़्री प्लान पर जाएँ",
      free: "आपका डेटा बना रहेगा, और उसे कभी भी एक्सपोर्ट किया जा सकेगा।",
    },
    undecidedHeading: "अभी तय नहीं",
    undecided: "क़ीमतें और लॉन्च की तारीख़ अभी तय नहीं हैं। प्लानर के लॉन्च से पहले उनकी घोषणा की जाएगी।",
    whyHeading: "क्यों जुड़ें",
    why: {
      early: "सबके लिए खुलने से पहले ही आपको प्लानर देखने को मिलेगा।",
      shape: "प्लानर आगे कैसा बनेगा, इस पर आपकी बातों का असर पड़ेगा।",
      whole: "हर मुफ़्त टूल एक बार में एक सवाल का जवाब देता है। प्लानर का मक़सद है कि आप अपनी पूरी वित्तीय स्थिति एक जगह देख सकें और फ़ैसला लेने से पहले विकल्पों की तुलना कर सकें।",
    },
    howHeading: "बीटा टेस्टर कैसे बनें",
    invite: "बीटा सिर्फ़ निमंत्रण से मिलता है। निमंत्रण चरणों में भेजे जाते हैं, इसलिए हर कोई तुरंत अकाउंट नहीं बना पाएगा।",
    how: {
      join: "नीचे वेटलिस्ट में शामिल हों।",
      email: "वेटलिस्ट में रहते हुए, आपकी पहुँच खुलने पर आपको सिर्फ़ एक ईमेल मिलेगा। वही ईमेल आपका निमंत्रण है।",
      account: "बीटा खुला रहते हुए अपना अकाउंट बनाएँ। ऐसा करने वाला हर व्यक्ति बीटा टेस्टर है।",
      use: "प्लानर इस्तेमाल करें, और मुझे बताएँ कि इसमें क्या कमी है।",
    },
  },
  changes: {
    meta: {
      title: 'क्या बदला: nidhi में छोटे बदलाव | nidhi',
      description:
        'nidhi पर क्या बदला और कब: नए पेज, सुधार और छोटे बदलाव, सबसे नया सबसे ऊपर, हर भाषा में।',
    },
    title: 'क्या बदला',
    intro:
      'साइट के बदलाव, सबसे नया सबसे ऊपर। नए पाठ सीखने के रास्ते पर मिलते हैं।',
    feedTitle: 'nidhi पर क्या बदला',
    followRss: 'इन बदलावों को RSS से फ़ॉलो करें',
    countOne: '{count} बदलाव',
    countFew: '{count} बदलाव',
    countOther: '{count} बदलाव',
  },

  /**
   * The free tools hub at `/free/`. Shorter than the other prose namespaces
   * because the page is: a card per tool, one explainer block, one line of footer.
   *
   * The register is the home page's, not the notice's: this is a page selling
   * nothing, so it describes what the tools do and leaves the promise-making to
   * the notice. The two bullets a reader would check against that notice, on where
   * the network call goes and on what the address carries, are worded to match it.
   *
   * The tool names here are the ones the header's menu already uses, so a reader
   * meets the same words in both places.
   */
  freeHub: {
    cta: 'टूल खोलें',
    meta: {
      title: 'मुफ़्त पर्सनल फाइनेंस टूल और कैलकुलेटर | nidhi',
      description:
        'मुफ़्त कैलकुलेटर: एक या कई मुद्राओं में शुद्ध संपत्ति, लोन, महँगाई, रिटायरमेंट, निवेश या कर्ज़ चुकाना। कोई साइनअप नहीं; आप जो लिखते हैं, वह ब्राउज़र में ही रहता है।',
    },
    schema: {
      breadcrumbHome: 'होम',
      breadcrumbThis: 'मुफ़्त टूल',
      itemListName: 'nidhi के मुफ़्त पर्सनल फाइनेंस टूल',
      collectionName: 'मुफ़्त पर्सनल फाइनेंस टूल',
    },
    breadcrumb: {
      home: 'होम',
      this: 'मुफ़्त टूल',
    },
    title: 'मुफ़्त पर्सनल फाइनेंस टूल, जो आपके ब्राउज़र में ही चलते हैं',
    lead: 'न साइनअप चाहिए, न अकाउंट। नीचे का हर कैलकुलेटर पूरी तरह आपके ब्राउज़र में चलता है, इसलिए आप जो लिखते हैं वह आपके डिवाइस पर ही रहता है। जहाँ मुद्रा बदलनी होती है, वहाँ टूल ताज़ा आधिकारिक विनिमय दरें (exchange\u00A0rates) लेते हैं।',
    planner: { text: "हर टूल एक सवाल का जवाब देता है। प्लानर पूरी तस्वीर एक साथ रखने के लिए बनाया जा रहा है। बीटा टेस्टर्स को लॉन्च के बाद 12 महीने तक इसके पेड फ़ीचर्स मुफ़्त मिलेंगे।", link: "प्लानर बीटा कैसे काम करता है" },
    tools: {
      multiCurrencyNetWorth: {
        kicker: 'एक मुद्रा या कई',
        title: 'शुद्ध संपत्ति कैलकुलेटर',
        desc: 'जो आपके पास है और जो आप पर बकाया है, दोनों भरें और अपनी शुद्ध संपत्ति देखें। यह एक मुद्रा में भी चलता है और 38 मुद्राओं में भी, ताज़ा आधिकारिक दरों पर; और अगर आपके पास कई मुद्राएँ हैं, तो यह बताता है कि कितना पैसा उन मुद्राओं में पड़ा है जिनमें आप खर्च नहीं करते।',
      },
      loanComparison: {
        kicker: 'कर्ज़ लेने के फ़ैसले',
        title: 'लोन की तुलना',
        desc: 'दो से पाँच लोन ऑफ़र साथ-साथ रखकर तुलना करें। APR, कर्ज़ की कुल लागत, रीफ़ाइनेंस के अलग-अलग हालात, और हर लोन ऑफ़र की किस्तों का शेड्यूल, बिना स्प्रेडशीट।',
      },
      monteCarlo: {
        kicker: 'अनुमान और रिटायरमेंट',
        title: 'मोंटे कार्लो सिम्युलेटर',
        desc: 'दुनिया के बाज़ारों के ऐतिहासिक रिटर्न से अपनी बचत के हज़ारों संभावित नतीजों का सिम्युलेशन चलाएँ। कम, बीच का और ज़्यादा नतीजा देखें, और यह भी कि उस पैसे से गुज़ारा करने पर वह कितनी बार टिकता है।',
      },
      inflation: {
        kicker: 'समय के साथ क़ीमतें',
        title: 'महँगाई कैलकुलेटर',
        desc: 'क़ीमतें आम तौर पर हर साल थोड़ी-थोड़ी बढ़ती हैं, और यह बढ़त जुड़ती जाती है। देखें कि आपकी चुनी हुई दर पर आगे आपके पैसे से कितना ख़रीदा जा सकता है, चीज़ें कितने की हो सकती हैं, पुरानी कोई रकम आज कितने के बराबर है, और आपकी वेतन वृद्धि महँगाई के बराबर चल रही है या नहीं। बीते समय की रकम के लिए यह ज़्यादातर देशों में World Bank से आपके देश की असल सालाना महँगाई इस्तेमाल कर सकता है।',
      },
      investOrPayOff: {
        kicker: 'कर्ज़ या निवेश',
        title: 'निवेश या कर्ज़ चुकाना',
        desc:
          'कर्ज़ जल्दी चुकाने और उतनी ही रकम हर महीने निवेश करने की तुलना, एक ही तारीख़ पर और आपके देश की महँगाई के बाद। दुनिया के शेयर बाज़ारों के इतिहास से नतीजों का एक दायरा, कोई एक मान लिया गया रिटर्न नहीं।',
      },
    },
    how: {
      title: 'ये टूल कैसे काम करते हैं',
      browser: {
        strong: 'सारी गणना आपके ब्राउज़र में होती है।',
        rest: ' आपके टाइप किए आँकड़े, अपलोड किए गए आँकड़े और नतीजे, सब आपके ही डिवाइस पर रहते हैं। ये nidhi को या किसी तीसरे पक्ष को नहीं भेजे जाते।',
      },
      rates: {
        strong: 'जहाँ ज़रूरत हो, ताज़ा आधिकारिक विनिमय दरें।',
        before: ' किसी टूल को मुद्रा बदलनी हो, तो आपका ब्राउज़र ',
        after: ' API से संदर्भ दरें लेता है (एक मुफ़्त, खुली सेवा, जो केंद्रीय बैंकों और दूसरे आधिकारिक स्रोतों की प्रकाशित दरों को मिलाकर देती है)। इस अनुरोध में सिर्फ़ आपकी चुनी हुई खर्च की मुद्रा जाती है, आपके आँकड़े नहीं।',
      },
      noSignup: {
        strong: 'न साइनअप, न अकाउंट, न ईमेल की ज़रूरत।',
        rest: ' टूल सीधे पेज से ही चल जाते हैं। टूल इस्तेमाल करते समय पेज के पते में कुछ नहीं जाता। शेयर लिंक बनाना आपकी मर्ज़ी है: वह लिंक आपके आँकड़े # के बाद रखता है, पते का वह हिस्सा जो ब्राउज़र कभी सर्वर को नहीं भेजता, यानी शेयर करना है या नहीं, और किसके साथ, यह आपके हाथ में है।',
      },
    },
    footer: {
      before: 'इन टूल के पीछे की सोच जानना चाहते हैं? देखें ',
      blogLink: 'सीखने का रास्ता',
      middle: ', जिसके पाठों पर ये टूल आधारित हैं, या पढ़ें ',
      beliefsLink: 'पैसे और योजना के बारे में मेरे सिद्धांत',
      after: '।',
    },
  },
  /**
   * The home page. Same shape as the English one: the card beside the hero, the
   * three steps, the worked example and the FAQ. Sentences carrying a `{name}`
   * are templates, and the names are the ones the component passes, so a
   * sentence may put a number or a link somewhere else than the English does.
   *
   * The register is the lessons' own: it explains and lets the reader decide.
   * The FAQ answers that describe what the tools do are the same promises the
   * privacy notice makes, so they are worded to match it.
   */
  /**
   * The privacy notice. The English text is the one that governs, in this
   * edition as much as in the English one, and `englishIsAuthoritative` says so
   * on the page; the changelog below it is kept in English and never reaches
   * this file (see the English catalog's namespace comment).
   *
   * The register here is the plainest on the site, plainer than the lessons:
   * this is a promise about data, not a lesson, and a reader should be able to
   * check it without a glossary. Technical words that Indian writing keeps in
   * English (प्रोसेसर, रिटेंशन, एनालिटिक्स) stay as they are, and the parameter
   * names, storage keys and addresses are the component's, not this file's.
   *
   * `lead`/`rest` split at the punctuation, as on the editorial policy page, so
   * the colon and the space after it are the translation's to place.
   */
  privacy: {
    meta: {
      title: 'प्राइवेसी नोटिस: nidhi आपका डेटा कैसे संभालता है | nidhi',
      description:
        'nidhi.today की आसान भाषा में लिखी प्राइवेसी नोटिस: हम क्या जमा करते हैं, क्यों करते हैं, वह रहता कहाँ है, और उसे हटाने का तरीक़ा क्या है।',
    },
    schema: {
      name: 'प्राइवेसी नोटिस: nidhi आपका डेटा कैसे संभालता है',
      description:
        'nidhi.today की आसान भाषा में लिखी प्राइवेसी नोटिस: हम क्या जमा करते हैं, क्यों करते हैं, वह रहता कहाँ है, और उसे हटाने का तरीक़ा क्या है।',
      breadcrumbHome: 'होम',
      breadcrumbThis: 'प्राइवेसी',
    },
    title: 'प्राइवेसी नोटिस',
    intro:
      'संक्षेप में: हम जितना कम हो सके उतना ही जमा करते हैं, कुछ बेचते नहीं, और हमारे पास जो है उसे आप जब चाहें हटवा सकते हैं। प्लानर अभी चालू नहीं है। इस नोटिस में प्लानर में डेटा संभालने के बारे में जो कहा गया है, वह उसके चालू होने पर लागू होगा।',
    // The trailing space is the one before the date.
    updatedLabel: 'आख़िरी बार अपडेट: ',
    updatedLink: 'क्या बदला, देखें',
    englishIsAuthoritative:
      'यह नोटिस अंग्रेज़ी में लिखी गई है, और जो अंग्रेज़ी में है वही मान्य है। यह अनुवाद सिर्फ़ इसलिए है कि आप इसे अपनी भाषा में पढ़ सकें।',
    sections: {
      collect: 'हम क्या जमा करते हैं, और कब',
      why: 'हम इसे क्यों जमा करते हैं',
      whereItLives: 'यह रहता कहाँ है',
      whatWeDontDo: 'जो हम नहीं करते',
      retention: 'हम इसे कितने समय तक रखते हैं',
      rights: 'आपके अधिकार',
      children: 'बच्चे',
      whoWeAre: 'हम कौन हैं',
    },

    lead: {
      always: 'हमेशा, ताकि साइट चलती रहे और बेहतर होती रहे:',
      withConsent: 'सिर्फ़ तब, जब आप कुकी बैनर पर “हाँ” दबाएँ:',
      newsletter: 'अगर आप ब्लॉग का न्यूज़लेटर लेते हैं:',
      waitlist: 'अगर आप प्लानर की वेटलिस्ट में जुड़ते हैं:',
      volunteers: 'अगर आप साइट के अनुवाद में मदद के लिए स्वयंसेवक फ़ॉर्म भरें:',
      planner: 'app.nidhi.today पर प्लानर में:',
      consentChoice: 'कुकी बैनर पर आपका जवाब:',
      browserOnly: 'सिर्फ़ आपके ब्राउज़र में जमा, हमें कभी नहीं भेजा जाता:',
    },

    collect: {
      pageviews: {
        before: 'पेज-व्यू और पेज छोड़ने की घटनाएँ, ',
        link: 'PostHog Cloud EU',
        after:
          ' के ज़रिए। इनमें शामिल है: आपका विज़िट किया हुआ पता (URL), जहाँ से आप आए वह पता, आपका अनुमानित देश (आपके IP पते से निकाला जाता है, जिसे PostHog फिर हटा देता है), और आपका ब्राउज़र, ऑपरेटिंग सिस्टम तथा ब्राउज़र विंडो का आकार। कोई नाम नहीं, कोई ईमेल नहीं, कोई अकाउंट नहीं। एक रैंडम ID आपके मौजूदा पेज की घटनाओं को आपस में जोड़ती है; जब तक आप कुकी बैनर पर हाँ न कहें, यह सिर्फ़ उसी पेज तक रहती है और आपके ब्राउज़र में कभी जमा नहीं होती, इसलिए आपकी विज़िट आपस में नहीं जुड़तीं। नीचे दी गई टूल की घटनाओं पर भी यही लागू होता है। दो तरह के पेज ये घटनाएँ नहीं भेजते: छोटे लिंक, जो आपको किसी दूसरे पेज पर भेज देते हैं (पेज-व्यू वह पेज भेजता है जिस पर वे ले जाते हैं), और QR कोड बनाने का एक अंदरूनी पेज, जो कहीं सूचीबद्ध नहीं है; उसमें कोई एनालिटिक्स नहीं चलता और कोड उसी डिवाइस पर बनते हैं।',
      },
      freeTools: {
        before:
          'मुफ़्त टूल के पेजों पर इंटरैक्शन घटनाएँ। लोन की तुलना वाले टूल पर: आप कौन सी मुद्रा चुनते हैं; आप किसी लोन देने वाले के लिए अवधि और मासिक किस्त के हिसाब से हल करने के बीच, या स्थिर और बदलती दर के बीच बदलते हैं या नहीं; यह कि आपने कोई लोन देने वाला जोड़ा या हटाया (कुल कितने हैं और कौन सा स्लॉट, A से E, उसका नाम कभी नहीं); नतीजों का कौन सा टैब आप खोलते हैं, और वहाँ कौन सा लोन देने वाला चुनते हैं या किसका पूरा हिसाब खोलते हैं; यह कि आपने समय की अवधि या रीफ़ाइनेंस की कोई सेटिंग बदली (कौन सी सेटिंग, उसका मान कभी नहीं); यह कि कोई फ़ील्ड अमान्य रह गया (कितने लोन देने वालों में, कौन सा स्लॉट और किस तरह की गड़बड़ी); आप शेयर का डायलॉग खोलते हैं, शेयर करने वाला लिंक कॉपी करते हैं या शेयर किया हुआ व्यू खोलते हैं या नहीं (उसमें कितने लोन देने वाले हैं और उसका अभियान स्रोत); और आप फ़ॉर्म रीसेट करते हैं या नहीं। ',
        strong: 'आपके टाइप किए हुए वित्तीय आँकड़े कभी नहीं भेजे जाते',
        after:
          ': न लोन राशि, न ब्याज दर, न शुल्क, न लोन देने वाले का नाम। इस कैलकुलेटर का पूरा मतलब यही है कि गणित आपके ब्राउज़र में चलता है।',
      },
      toolAddresses:
        'हर मुफ़्त टूल पर आप जो भी टाइप करते हैं, वह कभी पेज के पते में नहीं जाता, इसलिए एनालिटिक्स में दर्ज होने वाले पते में भी वह नहीं आ सकता। जब तक आप टूल इस्तेमाल करते हैं, टूल आपके इनपुट को पते में नहीं लिखते। शेयर करने वाला लिंक इनपुट को # के बाद रखता है, यानी पते के उस हिस्से में जो ब्राउज़र कभी सर्वर तक नहीं भेजता, और पेज एनालिटिक्स शुरू होने से पहले उन्हें ऐड्रेस बार से हटा देता है। बैकस्टॉप के तौर पर, एनालिटिक्स स्क्रिप्ट किसी भी मुफ़्त टूल के पते से कैंपेन पैरामीटर (utm_source वगैरह) छोड़कर बाक़ी सब हटा देती है, इससे पहले कि कोई घटना भेजी जाए।',
      toolExports:
        'हर मुफ़्त टूल अपने नतीजों की स्प्रेडशीट डाउनलोड कर सकता है, या PDF रिपोर्ट बना सकता है: नतीजों का एक छोटा सार, जिसे आपके ब्राउज़र की प्रिंट विंडो प्रिंट करती है या PDF के रूप में सेव करती है। दोनों आपके ब्राउज़र में ही बनते हैं और कभी अपलोड नहीं होते। फ़ाइल या प्रिंट में वे आँकड़े होते हैं जो आपने भरे, और सेव होने के बाद वह हमारी पहुँच से बाहर होता है (आपका डाउनलोड फ़ोल्डर, सिंक होने वाले फ़ोल्डर, बैकअप, दूसरे ऐप), इसलिए हम उसे न देख सकते हैं, न मिटा सकते हैं। आपका ब्राउज़र प्रिंट के ऊपर या नीचे पेज का पता और तारीख़ जोड़ सकता है; प्रिंट विंडो में आप इसे बंद कर सकते हैं। इनमें से किसी का भी इस्तेमाल एक घटना भेजता है, जो सिर्फ़ यह बताती है कि दोनों में से कौन-सा इस्तेमाल हुआ, और कुछ नहीं।',
      netWorth: {
        before:
          'शुद्ध संपत्ति कैलकुलेटर पर इंटरैक्शन घटनाएँ: आप खर्च की कौन सी मुद्रा चुनते हैं; यह कि आपने कोई पंक्ति जोड़ी या हटाई, या CSV फ़ाइल अपलोड या डाउनलोड की (पंक्तियों की संख्या के साथ; जो फ़ाइल पूरी नहीं पढ़ी जा सकी, उसके लिए कितनी लाइनें नहीं पढ़ी गईं और पहली में किस तरह की गड़बड़ी थी); यह कि विनिमय दरें लोड नहीं हो पाईं (खर्च की मुद्रा और कुछ तय कारणों में से एक के साथ) और आप दोबारा कोशिश करते हैं या नहीं; आप शेयर का डायलॉग खोलते हैं या नहीं, किस तरह का लिंक कॉपी करते हैं (रकम के साथ या बिना) और शेयर किया हुआ व्यू खोलते हैं या नहीं (उसका प्रकार, उसमें कितनी मुद्राएँ हैं और उसका अभियान स्रोत); और आप फ़ॉर्म रीसेट करते हैं या नहीं। ',
        strong: 'आपके लिखे नाम, रकमें और जोड़ कभी नहीं भेजे जाते।',
      },
      monteCarlo: {
        before:
          'मोंटे कार्लो सिम्युलेटर पर इंटरैक्शन घटनाएँ: आप कौन सी मुद्रा चुनते हैं, कौन सी रिटर्न सेटिंग और कितने सिम्युलेटेड रास्ते चुनते हैं, आप निकासी चालू करते हैं या बंद, आप नतीजों की तालिका खोलते हैं या नहीं, आप शेयर करने वाला लिंक कॉपी करते हैं या नहीं, और आप फ़ॉर्म रीसेट करते हैं या नहीं। ',
        strong: 'आपकी डाली हुई राशियाँ, साल, शुल्क और पोर्टफ़ोलियो का मिश्रण कभी नहीं भेजे जाते।',
      },
      inflation: {
        before:
          'महँगाई कैलकुलेटर पर इंटरैक्शन घटनाएँ: आप कौन सा सवाल चुनते हैं (आगे कितना ख़रीदा जा सकता है, आगे कितने का हो सकता है, बीते साल से आज तक, क्या बराबरी हो रही है), कौन सी मुद्रा और किस देश का इतिहास चुनते हैं, आप किसी देश का औसत दर के रूप में अपनाते हैं या नहीं, आप शेयर करने वाला लिंक कॉपी करते हैं या नहीं, और आप फ़ॉर्म रीसेट करते हैं या नहीं। कोई देश चुनने पर उसका इतिहास nidhi.today से ही आता है, World Bank से कभी नहीं। ',
        strong: 'आपकी डाली हुई राशियाँ, दरें और साल कभी नहीं भेजे जाते।',
      },
      investOrPayOff: {
        before:
          'निवेश या कर्ज़ चुकाना कैलकुलेटर पर इंटरैक्शन घटनाएँ: कि तुलना दिखी, आप शेयर करने का लिंक कॉपी करते हैं या नहीं, स्प्रेडशीट या PDF एक्सपोर्ट करते हैं या नहीं, फ़ॉर्म रीसेट करते हैं या नहीं, और शेयर किया गया नज़ारा खोलते हैं या नहीं, उसके कैंपेन स्रोत के साथ। बाक़ी टूल से अलग, इनमें से कोई भी आपका कोई चुनाव नहीं ले जाती: न देश, न मुद्रा, न रिटर्न की सेटिंग, न तुलना की तारीख़। अगर आप कुकी बैनर स्वीकार करते हैं, तो कैलकुलेटर के फ़ॉर्म के अंदर के क्लिक दर्ज नहीं होते और उस पेज पर हीटमैप रुके रहते हैं। देश चुनने पर उसकी महँगाई का इतिहास nidhi.today से ही आता है, World Bank से कभी नहीं। ',
        strong: 'आपका डाला हुआ कर्ज़, किस्तें, दरें, रकम, शुल्क और कर कभी नहीं भेजे जाते।',
      },
      campaigns: {
        before: 'कैंपेन पैरामीटर (',
        middle: ', ',
        after:
          ' वगैरह) अगर आप किसी ऐसे लिंक से आए हैं जिसे हमने या किसी और ने टैग किया हो।',
      },
      lessonShare:
        'पाठ साझा करना या सेव करना: सिस्टम की शेयर शीट तभी खुलती है जब आप Share दबाते हैं, और लिंक व शीर्षक उसी ऐप को जाते हैं जिसे आप चुनते हैं। WhatsApp और ईमेल के लिंक इन जगहों से तभी संपर्क करते हैं जब आप उन्हें दबाते हैं। इन बटनों से साझा या कॉपी किए गए लिंक में कैंपेन पैरामीटर होते हैं, जो सिर्फ़ यह बताते हैं कि लिंक साझा किया गया और किस तरह, आपके बारे में कुछ नहीं, और जब कोई उसे खोलता है तो उसके पेज-व्यू में वे शामिल होते हैं। Save as PDF आपके डिवाइस पर आपके ब्राउज़र की प्रिंट विंडो का इस्तेमाल करता है और कुछ भी अपलोड नहीं करता। जिस ऐप का ब्राउज़र प्रिंट नहीं कर सकता, उसमें आगे क्या करें यह बताने के लिए पेज आपके डिवाइस पर ही आपके ब्राउज़र का नाम पढ़ता है और नतीजा कहीं नहीं भेजता।',
      consentClicks:
        'क्लिक हीटमैप और अपने आप दर्ज होने वाली घटनाएँ: यानी पेज पर किन चीज़ों पर क्लिक होता है, उन पर भी जो कोई काम नहीं करतीं (“डेड क्लिक”)। इससे हम टूटे लिंक और उलझाने वाले लेआउट पकड़ते हैं। पेज की रफ़्तार के नाप और ब्राउज़र में आने वाले एरर हम बिल्कुल दर्ज नहीं करते। किसी क्लिक का ब्योरा सिर्फ़ उस लेबल से होता है जो साइट उस चीज़ को देती है (उसका data-attr), चीज़ किस तरह की है, और पेज पर उसकी जगह: कभी उसका टेक्स्ट, उसका एक्सेसिबिलिटी लेबल या कोई और एट्रिब्यूट नहीं, जिनमें आपका टाइप किया हुआ हो सकता है।',
      consentVisitorId:
        'एक रैंडम विज़िटर ID, जिसे PostHog आपके ब्राउज़र (localStorage) में रखता है, ताकि आपकी विज़िट आपस में जुड़ें। इसमें कोई नाम या ईमेल नहीं होता, लेकिन क्योंकि यह समय के साथ आपकी विज़िट को जोड़ती है, यह आपके ब्राउज़र को बाक़ी ब्राउज़रों से अलग पहचान लेती है। इसलिए यह बिना नाम की पहचान नहीं, बल्कि छद्मनाम वाली पहचान है, और इसीलिए यह आपकी हाँ का इंतज़ार करती है। बाद में नहीं कहने पर यह हट जाती है; उसके बाद ID सिर्फ़ उसी पेज तक रहती है जिस पर आप हैं, ताकि बाद की घटनाएँ पहले वाली घटनाओं से न जुड़ें।',
      planner: {
        anonymous:
          'जब तक आप प्लानर के अपने कुकी सवाल पर हाँ न कहें: पेज-व्यू और इस्तेमाल की घटनाएँ, जैसे आपने कौन सी स्क्रीन खोली, या आपने कोई खाता जोड़ा, पूर्वानुमान चलाया या कोई परिदृश्य सेव किया। इन घटनाओं में रकम सिर्फ़ मोटे दायरों में दर्ज होती है। इनमें कोई नाम, ईमेल या अकाउंट ID नहीं होती, और कुछ भी भेजने से पहले पेज के पते में मौजूद हर खाते या आइटम की ID बदल दी जाती है। इनके लिए आपके ब्राउज़र में कुछ भी जमा नहीं होता।',
        consented:
          'सिर्फ़ तब, जब आप वहाँ हाँ कहें: यही घटनाएँ, आपके अकाउंट से बने एक कोड से जुड़ी हुई, ताकि हम देख सकें कि एक व्यक्ति अलग-अलग विज़िट में कहाँ अटकता है। इस कोड में आपका नाम, ईमेल या अकाउंट ID नहीं होती और इसे वापस उनमें बदला नहीं जा सकता, लेकिन जब आप हमसे अपनी घटनाएँ ढूँढने या मिटाने को कहें, तो हम इसे आपके अकाउंट से मिला सकते हैं। तब PostHog आपकी विज़िट जोड़ने के लिए आपके ब्राउज़र में एक रैंडम विज़िटर ID रखता है।',
      },
      consentChoice: {
        before: 'आपकी पसंद सिर्फ़ इस साइट के लिए आपके ब्राउज़र के localStorage में रखी जाती है। ',
        middle: ' में आपका जवाब रहता है और ',
        after:
          ' में वह तारीख़ जिससे तय होता है कि दोबारा कब पूछना है। इसमें सिर्फ़ “accepted” या “declined” और वह तारीख़ रहती है। यह जानकारी कहीं भेजी नहीं जाती। एक साल बाद बैनर फिर पूछता है। आप “कुकी सेटिंग” में कभी भी अपना जवाब बदल सकते हैं।',
        older:
          '6 नवंबर से 23 दिसंबर 2026 तक, जहाँ आपके ब्राउज़र ने कुकी की अनुमति दी, वहाँ जवाब nidhi.today और उसके सबडोमेन के लिए एक कुकी में रखा गया। अगली बार आपके आने पर यह साइट उस जवाब को localStorage में ले जाने और कुकी मिटाने की कोशिश करती है। अगर आपका ब्राउज़र साइट को जवाब सेव करने नहीं देता, तो बैनर हर विज़िट पर फिर पूछता है।',
        planner: 'यहाँ दिया गया जवाब प्लानर पर लागू नहीं होता। प्लानर शुरू होने पर आपसे अलग से पूछा जाएगा।',
      },
    },

    newsletter: {
      email: 'आपका ईमेल पता।',
      page: 'जिस पेज से आपने सब्सक्राइब किया (ताकि हमें पता चले कि पाठों की सूची से आप वहाँ पहुँचे या किसी एक पाठ या गाइड से)।',
      timestamps: 'आपने कब सब्सक्राइब किया, कब कन्फ़र्म किया, और (अगर किया हो) कब अनसब्सक्राइब किया, इनकी तारीख़ें और समय।',
      status: 'आपकी सदस्यता की स्थिति: लंबित, कन्फ़र्म, या अनसब्सक्राइब।',
      analytics:
        'न्यूज़लेटर की अपनी घटनाएँ (आपने सब्सक्राइब किया, कन्फ़र्म किया या छोड़ा) PostHog में आपके ईमेल पते से बने एक कोड (SHA-256 हैश) के तहत दर्ज होती हैं, ताकि हम देख सकें कि कितने लोग कन्फ़र्म करते हैं। सिर्फ़ कुकी बैनर पर हाँ कहने पर ही सब्सक्राइब करना इस ब्राउज़र के पेज-व्यू को भी उस कोड से जोड़ता है, ताकि हम देख सकें कि कौन से पेज लोगों को सब्सक्राइब करने तक ले जाते हैं।',
      total:
        'अगर काफ़ी लोग सदस्यता लेकर उसकी पुष्टि कर दें, तो साइट पुष्टि किए गए सदस्यों की कुल संख्या नीचे की ओर पूर्णांकित करके दिखा सकती है। इसमें कभी कोई ईमेल पता नहीं दिखता, और न यह कि किसी ख़ास व्यक्ति ने सदस्यता ली है या नहीं।',
      from: {
        before: 'न्यूज़लेटर के ईमेल ',
        after: ' से आते हैं। इसे अपने संपर्कों में जोड़ लें, ताकि नए पाठों और गाइडों की सूचनाएँ आपके इनबॉक्स तक पहुँचें।',
      },
    },
    waitlist: {
      email: 'आपका ईमेल पता।',
      page: 'जिस पेज से आपने साइन अप किया।',
      timestamp: 'आपने कब साइन अप किया, उसकी तारीख़ और समय।',
      singleOptIn: 'कन्फ़र्मेशन ईमेल ज़रूरी नहीं है। अगर हम आपको निमंत्रित करते हैं, तो प्लानर निमंत्रण की स्थिति नीचे बताए अनुसार दर्ज करता है।',
      invites:
        'प्लानर बीटा में किसे बुलाना है, यह तय करने के लिए nidhi के एडमिन द्वारा प्लानर के एडमिन टूल से यह सूची पढ़ी जाती है। ये टूल शीट तक एक सुरक्षित लिंक से पहुँचते हैं, एक गुप्त कुंजी के साथ जो प्लानर के सर्वर पर ही रहती है और एडमिन को कभी नहीं दिखाई जाती। इस तरह प्लानर को सिर्फ़ आपका ईमेल पता, साइनअप वाला पेज और साइनअप की तारीख़ और समय मिलता है। सूची में होने भर से किसी को निमंत्रण नहीं मिलता: हर निमंत्रण कोई व्यक्ति चुनता है। वेटलिस्ट से आपको सिर्फ़ एक ईमेल मिलेगा: आपका बीटा निमंत्रण।',
      total:
        'साइट यह दिखा सकती है कि कितने लोग बीटा निमंत्रण का इंतज़ार कर रहे हैं: इस वेटलिस्ट के लोग और वे स्वयंसेवक जिन्होंने प्लानर बीटा वाला बॉक्स चुना है, हर व्यक्ति एक ही बार गिना जाता है, भले ही वह दोनों सूचियों में हो। यह संख्या हमारे Google खाते के भीतर ही निकाली जाती है, और उससे बाहर सिर्फ़ संख्या जाती है। 20 से कम होने पर कोई संख्या नहीं दिखाई जाती। 20 से आगे संख्या नीचे की ओर पूर्णांकित होती है: 49 तक 5 के गुणज में, और 50 से 10 के गुणज में। कोई ईमेल पता नहीं दिखाया जाता। किसी ख़ास साइनअप या बीटा विकल्प के बारे में पहले से जानकारी रखने वाला व्यक्ति कुल संख्या में बदलाव से उसका अनुमान लगा सकता है।',
      from: {
        before: 'निमंत्रण वाला ईमेल ',
        after: ' से आएगा। इसे अपने संपर्कों में जोड़ लें, ताकि वह स्पैम में न पड़े।',
      },
    },
    volunteers: {
      form:
        'nidhi.today/volunteers/ पर स्वयंसेवक पेज इसी साइट का हिस्सा है। साइट के बाकी पेजों की तरह यह भी पेज देखे जाने और छोड़े जाने की एक घटना भेजता है। इसका बटन एक Google Form खोलता है, जिसे हमारा Google Workspace खाता चलाता है; अगर आप कुकी बैनर स्वीकार करें, तो उस बटन पर क्लिक उसके लेबल volunteers-form से दर्ज होता है। आपके जवाब Google तक तभी पहुँचते हैं, जब आप फ़ॉर्म भेजते हैं। साइन इन करने की ज़रूरत नहीं है, और हमें मिलने वाले जवाबों में आपका Google खाता शामिल नहीं होता।',
      answers:
        'आपका ईमेल पता, और वह जानकारी जो आप ख़ुद देना चुनें: श्रेय के लिए नाम, कौन सी भाषाएँ, क्या आपकी वित्तीय पृष्ठभूमि है (और अगर आप जोड़ें तो उसके बारे में एक नोट), मदद का तरीक़ा, साइट पर श्रेय चाहिए या नहीं, और हर भाषा में आपका स्तर।',
      consent:
        'अनुवाद के बारे में ईमेल से संपर्क किए जाने के लिए आपकी सहमति, प्लानर के बीटा का निमंत्रण भी चाहिए या नहीं (एक अलग, वैकल्पिक चुनाव), और फ़ॉर्म भेजने का समय।',
      credit:
        'अगर आप श्रेय माँगें, तो आपका दिया हुआ नाम साइट पर, उस भाषा में मदद करने वाले बाक़ी लोगों के साथ, दिख सकता है। उसे कभी भी बदलवाया या हटवाया जा सकता है।',
      agreement:
        'अगर आप आगे योगदान दें, तो हम ईमेल से आपके काम को प्रकाशित करने की अनुमति माँगते हैं। आपका जवाब ही उस अनुमति का रिकॉर्ड है: आपका क़ानूनी नाम, आपका ईमेल पता, जिस पाठ को आपने स्वीकार किया वह, और तारीख़। यह हमारे Google Workspace ईमेल में रहता है, इसे हम कभी प्रकाशित नहीं करते, और इसका उपयोग सिर्फ़ यह दिखाने के लिए होता है कि अनुमति दी गई थी।',
      review:
        'जब आप हमें वह अनुमति दे दें, तब हम आपको Google Sheets में एक समीक्षा शीट की आपकी अपनी कॉपी का लिंक भेजते हैं, जो हमारे Google Workspace खाते में रहती है। उसमें साइट के शब्द, या किसी शब्दावली के शब्द, और जो कुछ आप जोड़ें, वह रहता है: हर पंक्ति के लिए आपका आकलन, कोई सुझाव और उसका कारण, और यह कि आपने AI या अनुवाद टूल का इस्तेमाल किया या नहीं। आपकी कॉपी “लिंक वाला कोई भी व्यक्ति बदलाव कर सकता है” के रूप में शेयर होती है, इसलिए साइन इन करने की ज़रूरत नहीं होती, और उसका लिंक हम किसी और को नहीं देते। जिसे भी आप लिंक भेजें, वह उसे खोल, कॉपी, डाउनलोड और बदल सकता है, इसलिए कृपया लिंक अपने पास ही रखें।',
      reviewIdentity:
        'अगर आप किसी Google खाते में साइन इन रहते हुए शीट खोलें, तो Google उस खाते का नाम हमें और लिंक रखने वाले किसी भी दूसरे व्यक्ति को दिखा सकता है, जैसे शीट के वर्शन इतिहास में या किसी टिप्पणी पर। साइन आउट रहने पर आप इसकी जगह एक अनाम जानवर के रूप में दिख सकते हैं। हम आपसे साइन इन करने को नहीं कहते।',
      reviewSubmit:
        'जब आप ईमेल से बताएँ कि एक बैच पूरा हो गया, तो हम उसकी एक कॉपी, जैसी वह उस समय थी, उसकी अपनी एक निजी शीट में सहेज लेते हैं, साथ में हमारे नोट्स कि आपने क्या सुझाया और क्या आँका, और तारीख़ें। उसे सिर्फ़ nidhi खोल सकता है। आपकी समीक्षा कॉपी को आपसे एक छोटा कोड जोड़ता है, आपका नाम नहीं; कोड और आपके बीच का यह संबंध उस निजी शीट में रहता है जिसमें आपके फ़ॉर्म के जवाब हैं।',
      reviewShared:
        'अगर किसी भाषा पर एक से ज़्यादा स्वयंसेवक काम करें, तो हम हर एक को एक अलग शीट भेज सकते हैं जिसमें बाक़ी स्वयंसेवकों के सुझाव और कारण हों, नाम, ईमेल पते और पहचान बताने वाली हर दूसरी बात हटाकर, एक ऐसे लेबल के साथ जो हर दौर में बदल जाता है। छोटे समूह में फिर भी कोई अंदाज़ा लगा सकता है कि किसने क्या लिखा।',
      followUp:
        'आपके फ़ॉर्म के जवाबों वाली निजी शीट में हम फ़ॉलो अप की स्थिति, आपसे हुए आख़िरी संपर्क की तारीख़ और आपको भेजी गई किसी भी समीक्षा कॉपी का कोड भी लिखते हैं, ताकि जवाब देना और नीचे बताई गई रिटेंशन अवधि का पालन करना आसान रहे। नया जवाब आने पर हमें एक सूचना मिलती है, जिसमें आपका कोई जवाब नहीं होता। हर जवाब कोई व्यक्ति पढ़ता है, और जवाब भेजना, कोई फ़ैसला, श्रेय या बीटा में नाम जोड़ना, इनमें से कुछ भी अपने आप नहीं होता।',
      invites:
        'अगर आपने प्लानर बीटा वाला बॉक्स चुना है, तो nidhi के एडमिन द्वारा प्लानर के एडमिन टूल से, जो उसी तरह के सुरक्षित लिंक का इस्तेमाल करते हैं, आपका ईमेल पता और फ़ॉर्म भेजने का समय पढ़ा जा सकता है, ताकि तय हो सके कि किसे बुलाना है। प्लानर को सिर्फ़ ये दो चीज़ें मिलती हैं, और सिर्फ़ उन लोगों की जिन्होंने बॉक्स चुना; आपके बाक़ी जवाब शीट में ही रहते हैं। बॉक्स चुनने भर से किसी को निमंत्रण नहीं मिलता: हर निमंत्रण कोई व्यक्ति चुनता है, और निमंत्रण ही इससे आने वाला एकमात्र ईमेल है।',
      total:
        'अगर आपने प्लानर बीटा वाला बॉक्स चुना है, तो आप उस कुल संख्या में भी गिने जाते हैं जो साइट बीटा निमंत्रण का इंतज़ार कर रहे लोगों की दिखा सकती है (ऊपर वेटलिस्ट वाले हिस्से में बताई गई), और वेटलिस्ट में भी होने पर सिर्फ़ एक बार। सिर्फ़ संख्या दिखाई जाती है, आपका पता कभी नहीं। ऊपर बताई गई अनुमान लगाने की संभावना यहाँ भी लागू होती है।',
      google:
        'फ़ॉर्म वाला पेज ख़ुद Google का है, इसलिए उसे भरते समय Google की अपनी शर्तें और प्राइवेसी नीति लागू होती हैं।',
    },
    browserStorage: {
      theme: { before: 'आपकी लाइट/डार्क/सिस्टम थीम की पसंद (', after: ')।' },
      internal: {
        before: 'सिर्फ़ nidhi टीम के लिए: एक फ़्लैग (',
        after:
          ') जो किसी ख़ास लिंक से पेज खोलने पर लगता है, ताकि हमारी खुद की विज़िट न गिनी जाए। जब तक वह लगा है, उस ब्राउज़र में एनालिटिक्स बिल्कुल नहीं चलती।',
      },
      reading: {
        before: 'आपने कौन से पाठ पढ़े हैं (',
        after:
          '), ताकि अगली बार हम हल्का-सा “पढ़ा हुआ” निशान दिखा सकें और होम पेज तथा सीखने के रास्ते पर आपका अगला पाठ सुझा सकें, जिसमें “इनमें से कौन-सी बात आप पर लागू होती है?” के नीचे हर रास्ते का अगला कदम भी शामिल है।',
      },
      subscription: {
        before: 'आपने अपनी न्यूज़लेटर सदस्यता कन्फ़र्म की है या नहीं (',
        after:
          '), ताकि डबल-ऑप्ट-इन पूरा होते ही हम हर पेज पर सब्सक्राइब का फ़ॉर्म दिखाना बंद कर दें। यह सिर्फ़ तब लिखा जाता है जब आप अपने ईमेल में दिए कन्फ़र्मेशन लिंक पर क्लिक करते हैं; इसमें आपका ईमेल पता कभी नहीं होता।',
      },
      dismissed: {
        before: 'आपने न्यूज़लेटर सब्सक्राइब का प्रॉम्प्ट हटाया है या नहीं (',
        after:
          '), ताकि कुछ समय तक आप उसे दोबारा न देखें। इसमें सिर्फ़ हटाने का प्रकार और समय होता है, कोई ईमेल पता या निजी डेटा नहीं।',
      },
      waitlistSignedUp: {
        before: 'आप प्लानर की वेटलिस्ट में जुड़े हैं या नहीं (',
        after:
          '), ताकि आगे की विज़िट पर हम वेटलिस्ट का फ़ॉर्म दिखाना बंद कर दें। इसमें सिर्फ़ एक स्थिति फ़्लैग और समय होता है, आपका ईमेल पता कभी नहीं।',
      },
    },
    clearsEverything: 'अपने ब्राउज़र का साइट डेटा मिटाते ही इस सूची की हर चीज़ तुरंत चली जाती है। PostHog को पहले भेजी जा चुकी घटनाएँ इससे नहीं मिटतीं: प्लानर में, हमसे अपनी घटनाएँ ढूँढकर मिटाने को कहें; इस साइट पर हम उन्हें तभी अलग से पहचान सकते हैं, जब वे आपके न्यूज़लेटर कोड से जुड़ी हों।',

    why: {
      analytics: {
        lead: 'एनालिटिक्स:',
        rest: ' ताकि पता चले कि कौन से पाठ और गाइड असल में लोगों के काम आते हैं और कौन से उन्हें बीच में ही खो देते हैं। जो दिखता नहीं, उसे हम ठीक नहीं कर सकते।',
      },
      newsletter: {
        lead: 'न्यूज़लेटर:',
        rest:
          ' ताकि कोई नया पाठ या गाइड छपने पर हम आपको ईमेल भेज सकें, और अगर आप सब्सक्राइब करना शुरू करके 3 दिन में कन्फ़र्म नहीं करते, तो एक रिमाइंडर (प्राग के समय सुबह 9 से दोपहर 12 बजे के बीच)। इसके अलावा कोई ईमेल नहीं। कोई प्रोमो नहीं, “हमें आपकी याद आई” जैसी चिट्ठियाँ नहीं, दूसरे प्रोडक्ट का प्रचार नहीं।',
      },
      waitlist: {
        lead: 'वेटलिस्ट:',
        rest: ' ताकि nidhi प्लानर तक आपकी पहुँच खुलने पर हम आपको ठीक एक ईमेल भेज सकें: आपका बीटा निमंत्रण। और कुछ नहीं। न न्यूज़लेटर, न कोई सिलसिला, न किसी और चीज़ का प्रचार।',
      },
      volunteers: {
        lead: 'स्वयंसेवक:',
        rest: ' आपकी भाषाएँ, आपका स्तर और आपकी वित्तीय पृष्ठभूमि समझने, अनुवाद के बारे में आपसे संपर्क करने, आपके साथ मिलकर साइट के शब्दों की समीक्षा करने और उन्हें बेहतर बनाने, आपके माँगने पर साइट पर श्रेय देने, आपके माँगने पर प्लानर का बीटा खुलने पर निमंत्रण भेजने, और आपके योगदान देने पर आपकी अनुमति का रिकॉर्ड रखने के लिए। इसके अलावा कुछ नहीं।',
      },
      localPreferences: {
        lead: 'लोकल पसंद:',
        rest: ' ताकि सर्वर तक गए बिना साइट आपको एक जैसी लगे। यह सब आपके ही डिवाइस पर रहता है।',
      },
    },

    where: {
      processors: {
        posthog: {
          name: 'PostHog Cloud EU',
          rest: ' (फ़्रैंकफ़र्ट, जर्मनी): हमारा एनालिटिक्स प्रोसेसर। सेशन रिकॉर्डिंग बंद है। इस साइट पर हम उनका मानक प्रोडक्ट इस्तेमाल करते हैं, और ऐसी कोई कस्टम व्यक्ति-प्रॉपर्टी नहीं रखते जो आपकी पहचान बता सके, सिवाय इसके कि आप सब्सक्राइब करें, और तब आपकी सदस्यता की स्थिति फ़नल विश्लेषण के लिए उस व्यक्ति रिकॉर्ड पर एक प्रॉपर्टी बन जाती है। प्लानर में, आपकी हाँ के साथ, घटनाएँ ऊपर बताए गए अकाउंट कोड से जुड़ती हैं।',
        },
        google: {
          name: 'Google Workspace',
          before: ' (Google Cloud EU रीजन): हमारे ईमेल पते (',
          middle: ' आम संपर्क और सहायता के लिए, ',
          after:
            ' बीटा निमंत्रण और न्यूज़लेटर भेजने जैसे अपने आप जाने वाले प्रोडक्ट ईमेल के लिए) और वह Google Sheet जिसमें न्यूज़लेटर सब्सक्राइबर तथा वेटलिस्ट साइनअप (अलग-अलग टैब में) रखे जाते हैं, और अनुवाद के स्वयंसेवकों का Google Form और वह शीट जिसमें उसके जवाब जाते हैं। ये शीटें निजी हैं: nidhi के एडमिन द्वारा उन्हें सीधे पढ़ा जा सकता है, और प्लानर का सर्वर वेटलिस्ट और स्वयंसेवक फ़ॉर्म के हिस्सों में बताई गई जानकारी ही निकाल सकता है। वेटलिस्ट की स्क्रिप्ट बीटा निमंत्रण का इंतज़ार कर रहे लोगों की कुल संख्या निकालने के लिए हमारे Google खाते के भीतर ही स्वयंसेवक शीट भी खोलती है; उससे बाहर सिर्फ़ वह संख्या जाती है। स्वयंसेवकों की समीक्षा कॉपियाँ भी इसी खाते में रहती हैं, पर वे इस तरह निजी नहीं हैं: किसी कॉपी का लिंक रखने वाला कोई भी व्यक्ति उसे खोल और बदल सकता है, जैसा स्वयंसेवक फ़ॉर्म वाले हिस्से में बताया गया है। सहेजे गए बैच, उन पर हमारे नोट्स और प्रकाशित शब्दों का रिकॉर्ड निजी रहते हैं।',
        },
        planner: {
          name: 'DigitalOcean',
          rest:
            ' (फ़्रैंकफ़र्ट, जर्मनी; रीजन FRA1, EU में): प्लानर के चालू होने पर उसका डेटाबेस इसी पर होस्ट करने की योजना है। तब तक इस पर कुछ नहीं रखा जाता। उस डेटाबेस में सिर्फ़ वे ईमेल पते रहेंगे जिन्हें किसी एडमिन द्वारा निमंत्रित किया जाता है और निमंत्रण के वे रिकॉर्ड जो “हम इसे कितने समय तक रखते हैं” में बताए गए हैं। खाते का डेटा प्लानर की अपनी प्राइवेसी नोटिस में आएगा।',
        },
        github: {
          name: 'GitHub Pages',
          rest: ' (GitHub / Microsoft की सेवा): इस वेबसाइट की स्टैटिक फ़ाइलें यही होस्ट करता है। दुरुपयोग रोकने के लिए GitHub कुछ समय के सर्वर एक्सेस लॉग रखता है। हम उन्हें न पढ़ते हैं, न उनकी कॉपी पाते हैं।',
        },
        browser: {
          name: 'आपका ब्राउज़र',
          rest: ': ऊपर लिखी लोकल पसंदों के लिए।',
        },
      },
      thatIsAll:
        'इस नोटिस में बताई गई हर चीज़ के लिए डेटा संभालने वाली सेवाएँ यही हैं। कहीं फ़ुटनोट में छिपा कोई और प्रोसेसर नहीं है।',
      frankfurter: {
        lead: 'एक सेवा जिससे आपका ब्राउज़र सीधे संपर्क करता है: Frankfurter',
        rest: ', एक मुफ़्त, खुली सेवा जो केंद्रीय बैंकों और दूसरे आधिकारिक स्रोतों की प्रकाशित विनिमय दरों को मिलाकर देती है। जब आप शुद्ध संपत्ति कैलकुलेटर खोलते हैं (और वहाँ अपनी खर्च की मुद्रा बदलते हैं, तब दोबारा), तब आपका ब्राउज़र उससे ताज़ा दरें माँगता है। उस अनुरोध में सिर्फ़ मुद्रा कोड होते हैं, आपकी राशियाँ या आपका टाइप किया हुआ कुछ भी नहीं, और जवाब में बहुत सी मुद्राओं की दरों की एक तालिका आती है, जिसमें से कैलकुलेटर सिर्फ़ अपनी मुद्राओं की दरें रखता है। जैसे आपके ब्राउज़र का हर अनुरोध, वैसे ही यह भी Frankfurter को आपका IP पता और ब्राउज़र का प्रकार दिखा देता है। यह सीधे आपके ब्राउज़र से Frankfurter तक जाता है, इसलिए हम उसे कभी देखते ही नहीं, और Frankfurter हमसे स्वतंत्र है: वह क्या रखती है, यह उसका फ़ैसला है।',
      },
    },

    dontDo: {
      ads: 'हम विज्ञापन नहीं चलाते। इस साइट पर किसी तरह की ऐड टेक नहीं है।',
      sell: 'हम आपका डेटा किसी को न बेचते हैं, न किराए पर देते हैं, न लाइसेंस करते हैं, और न आगे बाँटने (सिंडिकेट करने) के लिए किसी को देते हैं।',
      crossSite:
        'हम दूसरी कंपनियों की वेबसाइटों पर आपको ट्रैक नहीं करते। न Facebook पिक्सल, न Google Ads टैग, न LinkedIn Insight, न TikTok पिक्सल, किसी तरह की रीटार्गेटिंग नहीं।',
      screen: 'हम सेशन रिकॉर्डिंग या एनालिटिक्स से आपकी स्क्रीन, कीस्ट्रोक, फ़ॉर्म में भरी चीज़ें या लगातार स्क्रॉल का बहाव दर्ज नहीं करते, न इस साइट पर, न प्लानर में।',
      replies: 'न्यूज़लेटर ईमेल के जवाब hello@nidhi.today पर एक इंसान तक पहुँचते हैं, जो उन्हें पढ़ता है। हम उन्हें कभी किसी एनालिटिक्स या ऐड सिस्टम में नहीं डालते।',
      imports: 'हम न्यूज़लेटर की सूची किसी और टूल या मेलिंग सिस्टम में नहीं ले जाते। जब किसी एडमिन द्वारा कहा जाता है, तब प्लानर ऊपर बताई गई सीमित वेटलिस्ट और स्वयंसेवक बीटा जानकारी पढ़ता है, ताकि तय हो सके कि किसे बुलाना है। प्लानर के डेटाबेस में सिर्फ़ वे पते सहेजे जाते हैं जिन्हें किसी एडमिन द्वारा निमंत्रित किया जाता है, निमंत्रण के रिकॉर्ड के साथ।',
    },

    retention: {
      analytics: {
        lead: 'एनालिटिक्स घटनाएँ:',
        rest: ' 12 महीने (PostHog की अपनी तय की हुई रिटेंशन अवधि; हमने इसे बढ़ाया नहीं है), फिर अपने आप मिट जाती हैं। प्लानर की घटनाओं पर भी यही लागू होता है।',
      },
      newsletter: {
        lead: 'न्यूज़लेटर सब्सक्राइबर:',
        rest: ' जब तक आप सब्सक्राइब हैं, और अनसब्सक्राइब करने के बाद ज़्यादा से ज़्यादा 30 दिन तक, ताकि ग़लती से एक और ईमेल न चला जाए। उसके बाद वह पंक्ति मिटा दी जाती है।',
      },
      waitlist: {
        lead: 'वेटलिस्ट साइनअप:',
        rest: ' जब तक हम निमंत्रण वाला ईमेल भेज न दें और आपको उस पर कार्रवाई कर सकने का समय मिल जाए, या जब तक आप हमें हटाने को न कहें। कभी भी ईमेल करें।',
      },
      volunteers: {
        lead: 'स्वयंसेवक फ़ॉर्म के जवाब:',
        rest: ' जब तक आप उन्हें हटाने को न कहें, या हमारे आख़िरी संपर्क के दो साल बाद तक, जो भी पहले हो। यही नियम आपकी समीक्षा कॉपियों, सहेजे गए बैचों और उन पर हमारे नोट्स, और उन अलग शीटों पर भी लागू होता है जिनमें आपके सुझाव बाक़ी स्वयंसेवकों को दिखाए गए: आपका भेजा बैच भी संपर्क गिना जाता है, दो साल से पुरानी चीज़ों की जाँच हम हर महीने करते हैं, और आपके कहने पर हम ये फ़ाइलें 30 दिन के भीतर हटा देते हैं। किसी दौर के बदलाव साइट पर आ जाने के बाद हम उस दौर की समीक्षा कॉपी भी हटा देते हैं। पूरी फ़ाइल हटाने पर उसका वर्शन इतिहास भी साथ में हट जाता है। Drive का ट्रैश खाली करने के बाद Google हमारे एडमिन को हटाई गई फ़ाइल 25 दिन तक वापस लाने देता है; उसके बाद वह हमेशा के लिए मिट जाती है। लिंक वाले किसी व्यक्ति ने ख़ुद जो कॉपी बना ली हो, उसे हम वापस नहीं ले सकते। साइट पर श्रेय तब तक रहता है, जब तक आप उसे हटाने को न कहें। आपकी अनुमति का रिकॉर्ड तब तक रहता है जब तक हम आपके काम का उपयोग करते हैं, और उसके बाद सिर्फ़ उतने समय तक, जितना क़ानूनी दावे करने, उन्हें लागू करने या उनसे बचाव के लिए उचित रूप से ज़रूरी हो। आपके जिन शब्दों को हमने प्रकाशित किया, उनके लिए इस रिकॉर्ड में यह भी रहता है कि वे कौन से शब्द थे, किस बैच से आए और आपने उन्हें कब भेजा, आपकी अनुमति वाले जवाब से जोड़कर; बैच का बाक़ी हिस्सा नहीं रखा जाता।',
      },
      invites: {
        lead: 'प्लानर बीटा के निमंत्रण:',
        rest:
          ' अगर किसी एडमिन द्वारा आपको किसी भी सूची से निमंत्रित किया जाता है, तो प्लानर आपका ईमेल पता, निमंत्रण कब बना, उसकी समाप्ति, वह वापस लिया गया या इस्तेमाल हुआ, और किस खाते ने इस्तेमाल किया, यह सब सहेजेगा। निमंत्रण पर किसी एडमिन द्वारा एक छोटी टिप्पणी भी जोड़ी जा सकती है, जैसे वह किसके लिए है; वह सिर्फ़ nidhi के एडमिन को दिखती है, और वह रिकॉर्ड के साथ हटा दी जाती है। न इस्तेमाल हुए निमंत्रण के रिकॉर्ड उसकी समाप्ति या वापसी के 30 दिन बाद हटा दिए जाते हैं। जिस निमंत्रण की कोई अंतिम तारीख़ नहीं है, वह तब तक रहता है जब तक उसे वापस न लिया जाए या इस्तेमाल न किया जाए। इस्तेमाल हुए निमंत्रण के रिकॉर्ड खाते के साथ हटा दिए जाते हैं। जल्दी हटवाने के लिए hello@nidhi.today पर ईमेल करें: इसमें शीट की प्रविष्टि और प्लानर का रिकॉर्ड, दोनों आते हैं।',
      },
      bounced: {
        lead: 'बाउंस हुए या ग़लत ईमेल:',
        rest: ' जैसे ही हमें दिखते हैं, हटा दिए जाते हैं, आम तौर पर एक हफ़्ते के भीतर।',
      },
      sendRetry: {
        lead: 'पाठ का ईमेल जो भेजा नहीं जा सका:',
        rest: ' अगर आपको जाने वाला पाठ का ईमेल नहीं भेजा जा पाता, तो न्यूज़लेटर स्क्रिप्ट आपके पते से बना एक छोटा कोड (SHA-256 हैश का एक हिस्सा, पता खुद कभी नहीं), कितनी बार कोशिश हुई और गड़बड़ी किस तरह की थी, यह रखती है। अज्ञात गड़बड़ी होने पर बाद में फिर कोशिश होती है, कुल तीन बार तक; मेल सेवा जिस पते को अस्वीकार करती है, उस पर फिर कोशिश नहीं होती। जब वह पाठ हर उस सब्सक्राइबर तक पहुँच जाता है जिस तक पहुँच सकता है, तब यह जानकारी हटा दी जाती है।',
      },
      visitorId: {
        lead: 'आपकी PostHog विज़िटर ID (सिर्फ़ आपकी हाँ के साथ):',
        rest: ' जब तक आप अपने ब्राउज़र का डेटा न मिटाएँ, या कुकी बैनर पर नहीं न कहें, जिससे यह हट जाती है।',
      },
      consentCookie: {
        lead: 'कुकी बैनर की कुकी:',
        rest: ' आपके चुनाव से एक साल तक, या जब तक आप अपने ब्राउज़र का डेटा न मिटाएँ। नया चुनाव करने पर साल फिर से शुरू होता है।',
      },
      localStorage: {
        lead: 'आपकी ब्राउज़र में रखी पसंद:',
        rest: ' जब तक आप अपने ब्राउज़र का डेटा न मिटाएँ। हम इन्हें कभी नहीं देखते।',
      },
    },

    rights: {
      intro:
        'GDPR (और ऐसे ही दूसरे कानूनों) के तहत आपको यह अधिकार है कि आप हमसे पूछें कि हमारे पास आपके बारे में क्या है, उसे ठीक करवाएँ, एक्सपोर्ट करवाएँ, उसके इस्तेमाल पर रोक लगवाएँ, उस पर आपत्ति जताएँ, या उसे मिटवाएँ।',
      unsubscribe:
        'न्यूज़लेटर के लिए, हम जो भी ईमेल भेजते हैं उनमें अनसब्सक्राइब का वन-क्लिक लिंक होता है, और वही ऊपर बताई गई मिटाने की प्रक्रिया भी शुरू कर देता है। वेटलिस्ट, स्वयंसेवक फ़ॉर्म और समीक्षा शीटों के लिए, हमें ईमेल करें और हम आपको, आपकी समीक्षा फ़ाइलों को, और साइट पर श्रेय हो तो उसे भी हटा देंगे। अगर आपने योगदान दिया है, तो हम सिर्फ़ आपकी अनुमति का रिकॉर्ड रखते हैं, जैसा ऊपर बताया गया है। इनमें से किसी के लिए भी हम यह काम हाथ से कर देंगे।',
      analytics: {
        before:
          'इस साइट पर एनालिटिक्स घटनाएँ आपके नाम या अकाउंट से नहीं जुड़तीं, इसलिए हम “आपकी” घटनाएँ नहीं निकाल सकते। अपवाद हैं न्यूज़लेटर की घटनाएँ और आपके न्यूज़लेटर कोड से जुड़े पेज-व्यू: आपके कहने पर हम इन्हें ढूँढकर मिटा सकते हैं। प्लानर में घटनाएँ आपसे तभी जुड़ती हैं, जब आपने कुकी बैनर पर हाँ कहा हो; तब आपके कहने पर हम उन्हें भी ढूँढकर मिटा सकते हैं। नहीं कहने से पहले भेजी जा चुकी घटनाएँ नहीं मिटतीं। “नहीं, धन्यवाद” चुनने या कंटेंट ब्लॉकर इस्तेमाल करने से दोनों में से किसी भी साइट पर कुछ नहीं टूटता। अपना जवाब आप कभी भी बदल सकते हैं, हर पेज के नीचे ',
        strong: 'कुकी सेटिंग',
        after: ' से; वहाँ “नहीं, धन्यवाद” चुनते ही क्लिक दर्ज होना और आपके ब्राउज़र में विज़िटर ID का जमा होना तुरंत बंद हो जाता है, और प्लानर में नई घटनाएँ आपसे जुड़ना बंद हो जाती हैं।',
      },
      // The address is the component's, and so is the word typed into the
      // subject line: one inbox reads every edition.
      contact: {
        before: 'और किसी भी बात के लिए, ',
        middle: ' पर ईमेल करें और विषय में ',
        after: ' लिखें। हम कुछ दिनों में जवाब देते हैं।',
      },
    },

    children:
      'यह साइट उन बड़ों के लिए लिखी गई है जो अपने पैसों को समझने की कोशिश कर रहे हैं। हम जानबूझकर 16 साल से छोटे बच्चों से कुछ नहीं जमा करते। अगर आपको लगे कि हमने कुछ जमा कर लिया है, तो हमें ईमेल करें, हम उसे मिटा देंगे।',

    whoWeAre: {
      intro:
        'nidhi एक छोटा, स्वतंत्र प्रोजेक्ट है। कोई निवेशक नहीं, कोई ग्रोथ टीम नहीं, विज्ञापन का कोई बजट नहीं। अभी इसे प्राग में एक व्यक्ति बनाता और चलाता है।',
      contact: {
        hello: ': किसी भी बात के लिए, प्राइवेसी हो या कुछ और',
        instagram: ': अगर आप DM पसंद करते हैं',
        beliefsLink: 'हमारे सिद्धांत',
        beliefsRest: ': अगर आपको “क्यों” जानना है',
      },
    },

    changelog: {
      eyebrow: 'बदलावों का रिकॉर्ड',
      title: 'इस नोटिस में हुए बदलाव',
      intro: {
        before:
          'हम इस पेज को यहीं बदलते रहते हैं। हर बदलाव, चाहे कितना भी छोटा हो, रिकॉर्ड में दर्ज होता है, सबसे नया सबसे ऊपर। सबसे नए तीन बदलाव नीचे दिखते हैं; पूरे रिकॉर्ड में हर बदलाव शब्द-ब-शब्द रखा जाता है, हर साल के अपने पेज पर। जिन बदलावों का असर इस पर पड़ता है कि हम निजी डेटा कैसे संभालते हैं (नया प्रोसेसर, डेटा की नई श्रेणी, रिटेंशन में बदलाव), उन पर ',
        after: ' का निशान लगाया जाता है।',
      },
      second:
        'हम “हमने अपनी प्राइवेसी नोटिस बदली है” वाले ईमेल नहीं भेजते। अगर आप इस पर नज़र रखना चाहें, तो यह पेज बुकमार्क कर लें, या जब मन करे तब नीचे दिया रिकॉर्ड पढ़ लें। अगर कोई बदलाव आपको ठीक न लगे, तो न्यूज़लेटर से हटना हर ईमेल में दिए वन-क्लिक लिंक से हो जाता है, और अपने ब्राउज़र का साइट डेटा मिटाने पर लोकल में जमा सब कुछ चला जाता है।',
      entryLink: 'स्थायी लिंक',
      entryLinkLabel: 'स्थायी लिंक: {date} का बदलाव',
      archiveLink: 'बदलावों का पूरा रिकॉर्ड देखें',
      archiveRange: '{count}, {from} से {to} तक',
      countOne: '{count} बदलाव',
      countOther: '{count} बदलाव',
      countFew: '{count} बदलाव',
      materialTag: 'महत्वपूर्ण',
      materialLabel: 'महत्वपूर्ण बदलाव',
      entriesInEnglish:
        'नीचे दिया रिकॉर्ड अंग्रेज़ी में ही रखा जाता है, उन्हीं शब्दों में जिनमें वह लिखा गया था, और उसका अनुवाद नहीं होता: यह इस बात का रिकॉर्ड है कि किसी दिन यह नोटिस क्या कहती थी।',
    },
    /** The changelog's own pages: the index at /privacy/changelog/ and a page per year (#722). */
    archive: {
      index: {
        meta: {
          title: 'प्राइवेसी नोटिस में बदलावों का रिकॉर्ड | nidhi',
          description: 'nidhi की प्राइवेसी नोटिस में पहली बार छपने से अब तक हुआ हर बदलाव, सबसे नया सबसे ऊपर, साल के हिसाब से, उन्हीं शब्दों में जिनमें वह लिखा गया था।',
        },
        title: 'प्राइवेसी नोटिस में बदलावों का रिकॉर्ड',
        intro: 'प्राइवेसी नोटिस में हुआ हर बदलाव यहाँ दर्ज है, सबसे नया सबसे ऊपर, उन्हीं शब्दों में जिनमें वह लिखा गया था, हर साल के अपने पेज पर। यह इस बात का रिकॉर्ड है कि क्या बदला और कब, नोटिस की पुरानी प्रतियाँ नहीं।',
        yearsLabel: 'साल',
      },
      year: {
        metaTitle: 'प्राइवेसी नोटिस में बदलावों का रिकॉर्ड, {year} | nidhi',
        metaDescription: '{year} में nidhi की प्राइवेसी नोटिस में हुआ हर बदलाव, सबसे नया सबसे ऊपर, शब्द-ब-शब्द: साइट क्या इकट्ठा करती, रखती और भेजती है, और यह कब बदला।',
        title: 'प्राइवेसी नोटिस में बदलावों का रिकॉर्ड: {year}',
        intro: '{year} में प्राइवेसी नोटिस में हुआ हर बदलाव, सबसे नया सबसे ऊपर, हर बदलाव उन्हीं शब्दों में जिनमें वह लिखा गया था। यह बदलावों का रिकॉर्ड है, नोटिस की पुरानी प्रतियाँ नहीं: आज क्या लागू है, यह मौजूदा नोटिस में है।',
        monthsLabel: '{year} के महीने',
        otherYears: 'दूसरे साल',
      },
      backToNotice: 'मौजूदा प्राइवेसी नोटिस पढ़ें',
      allYears: 'रिकॉर्ड के सभी साल',
      breadcrumb: 'बदलावों का रिकॉर्ड',
    },
  },

  /**
   * The 404. One file serves every missing path, in both languages, with the
   * path prefix deciding which block is shown, so the same two sets of strings
   * are on the page at once.
   */
  /** A long page's list of its own sections, and the fold of its older corrections. */
  longPage: {
    sections: 'इस पेज पर',
    olderCorrections: 'पहले के सुधार ({n})',
  },

  notFound: {
    meta: {
      title: 'पेज नहीं मिला (404) | nidhi',
      description:
        'nidhi पर यह पेज नहीं मिला। हो सकता है इसका पता बदल गया हो या टाइप करते समय कोई ग़लती हुई हो।',
    },
    heading: '404',
    body: 'यह पेज मौजूद नहीं है।',
    cta: 'होम पर जाएँ',
    lessons: 'पाठ',
    tools: 'फ़्री टूल्स',
  },

  /** The newsletter box. See the English catalog for what it promises. */
  subscribe: {
    region: 'न्यूज़लेटर सदस्यता',
    title: 'नए पाठ ईमेल से पाएँ',
    text: 'पुष्टि के बाद, जब भी कोई नया पाठ या “सबके लिए वित्त” का नया गाइड छपेगा, आपको ईमेल मिलेगा। आप कभी भी सदस्यता छोड़ सकते हैं।',
    inEnglish: 'पाठ और ईमेल अंग्रेज़ी में हैं।',
    readers: '{n}+ पाठक नए पाठ ईमेल से पाते हैं।',
    emailLabel: 'ईमेल पता',
    button: 'सदस्यता लें',
    privacyBefore: 'ईमेल से पुष्टि करें। ',
    privacyLink: 'प्राइवेसी नोटिस',
    privacyAfter: ' देखें।',
    alreadySubscribed: 'मैं पहले से सदस्य हूँ',
    notNow: 'अभी नहीं',
    successTitle: 'अपना इनबॉक्स देखें',
    successBefore: 'अगर ',
    successAfter: ' से पहले ही सदस्यता नहीं ली गई है, तो उस पते पर पुष्टि का लिंक भेजा जा रहा है। सदस्यता पूरी करने के लिए उस ईमेल में दिया गया बटन दबाएँ।',
    yourEmail: 'आपका ईमेल',
    hintBefore: 'एक मिनट बाद भी ईमेल नहीं आया? अगर यह पता पहले से सदस्य है, तो कुछ नहीं बदलता और नया ईमेल नहीं आता। वरना स्पैम देखें, या ',
    hintRetry: 'कोई दूसरा पता आज़माएँ',
    hintAfter: '।',
    confirmPrompt: 'क्या यह पता सही है?',
    confirmYes: 'हाँ, सदस्यता लें',
    confirmChange: 'बदलें',
    noScript: 'साइन अप के लिए JavaScript ज़रूरी है, जो इस ब्राउज़र में बंद या ब्लॉक है। आप hello@nidhi.today पर लिख भी सकते हैं।',
    undo: 'वापस लें',
    dismissedPermanent: 'सदस्यता के लिए धन्यवाद। इस डिवाइस पर यह बैनर फिर नहीं दिखेगा।',
    dismissedLater: 'यह बैनर बाद में फिर दिखेगा।',
    sending: 'भेजा जा रहा है…',
    notConfigured: 'सदस्यता अभी सेट नहीं है। थोड़ी देर बाद देखें, या RSS फ़ीड ले लें।',
    error: 'पता नहीं चल सका कि यह पहुँचा या नहीं। फिर कोशिश करें; दो बार कोशिश करना सुरक्षित है।',
    busy: 'आज के लिए सदस्यता रुकी हुई है। कल फिर कोशिश करें।',
    invalidEmail: 'यह पता सही नहीं लग रहा। इसे जाँचें और फिर कोशिश करें।',
  },

  /** The early-access waitlist box. See the English catalog for what it promises. */
  waitlist: {
    region: 'अर्ली-एक्सेस वेटलिस्ट',
    heading: 'प्लानर बीटा का निमंत्रण पाएँ',
    waitingAtLeast: '{n}+ लोग बीटा निमंत्रण का इंतज़ार कर रहे हैं।',
    beta: { before: "बीटा टेस्टर्स को लॉन्च के बाद 12 महीने तक पेड फ़ीचर्स मुफ़्त मिलेंगे। ", link: "बीटा कैसे काम करता है" },
    inEnglish: 'प्लानर बीटा और उसका निमंत्रण वाला ईमेल पहले अंग्रेज़ी में होंगे। बाकी भाषाएँ एक-एक करके जुड़ेंगी।',
    emailLabel: 'ईमेल पता',
    cta: 'वेटलिस्ट में जुड़ें',
    privacyBefore: 'एक्सेस खुलने पर सिर्फ़ एक ईमेल, जिसमें आपका निमंत्रण होगा। ',
    privacyLink: 'प्राइवेसी नोटिस',
    privacyAfter: ' देखें।',
    successTitle: 'आप वेटलिस्ट में हैं',
    successBody: 'एक्सेस खुलने पर आपका निमंत्रण ईमेल से आएगा। वेटलिस्ट से बस यही एक ईमेल आता है।',
    rememberedBody: 'इस ब्राउज़र से वेटलिस्ट में नाम जुड़ चुका है। एक्सेस खुलने पर आपका निमंत्रण ईमेल से आएगा, इसलिए किसी दूसरे डिवाइस पर दोबारा साइन अप करने की ज़रूरत नहीं।',
    confirmPrompt: 'क्या यह पता सही है?',
    confirmYes: 'हाँ, मुझे जोड़ें',
    confirmChange: 'बदलें',
    noScript: 'साइन अप के लिए JavaScript ज़रूरी है, जो इस ब्राउज़र में बंद या ब्लॉक है। आप hello@nidhi.today पर लिख भी सकते हैं।',
    sending: 'भेजा जा रहा है…',
    notConfigured: 'साइनअप अभी सेट नहीं हैं। थोड़ी देर बाद देखें।',
    error: 'पता नहीं चल सका कि यह पहुँचा या नहीं। फिर कोशिश करें; दो बार कोशिश करना सुरक्षित है।',
    busy: 'आज के लिए साइनअप रुके हुए हैं। कल फिर कोशिश करें।',
    invalidEmail: 'यह पता सही नहीं लग रहा। इसे जाँचें और फिर कोशिश करें।',
  },
  toolPage: {
    useCasesHeading: "आप इसका इस्तेमाल किसलिए कर सकते हैं",
    plannerHeading: "प्लानर बीटा में क्या जुड़ेगा",
    plannerNote: "प्लानर में आप अपने आँकड़े एक बार भरेंगे या कोई स्प्रेडशीट इम्पोर्ट करेंगे, और हर नज़रिए में वे सब काम आ सकेंगे। इस पेज पर लिखा कुछ भी वहाँ नहीं भेजा जाता।",
  },
  home: {
    meta: {
      title: 'nidhi | अपने पैसे को समझें और आगे की योजना बनाएँ',
      description:
        'अपने पैसे को समझने और अपने भविष्य की योजना बनाने के लिए मुफ़्त पर्सनल फाइनेंस पाठ और निजी टूल: बुनियादी बातों से लेकर उन हालात तक जहाँ पैसा कई मुद्राओं में फैला हो।',
      imageAlt:
        'nidhi: पैसे की समझ, एकदम सहज। अपने पैसे को समझने और अपने भविष्य की योजना बनाने के लिए मुफ़्त पर्सनल फाइनेंस पाठ और निजी टूल।',
    },
    /** Structured data, not visible text. It still reads in the page's language. */
    schema: {
      slogan: 'पैसे की समझ, एकदम सहज',
      organization:
        'nidhi आम लोगों को अपना पैसा समझने में मदद करता है: मुफ़्त और क्रमबद्ध पर्सनल फाइनेंस पाठ, ब्राउज़र में ही चलने वाले निजी टूल, और वित्तीय भविष्य के लिए एक प्लानर। शुरुआत बुनियादी बातों से होती है और वित्त के जटिल होते जाने पर भी यह काम आता है, तब भी जब पैसा कई मुद्राओं और देशों में बँटा हो।',
      knowsAbout: [
        'पर्सनल फाइनेंस',
        'वित्तीय साक्षरता',
        'शुद्ध संपत्ति',
        'आपातकालीन कोष',
        'निवेश',
        'वित्तीय स्वतंत्रता',
        'रिटायरमेंट की योजना',
        'व्यवहारगत वित्त',
        'कई मुद्राओं में पैसा',
      ],
      site: 'पैसे की समझ, एकदम सहज। पर्सनल फाइनेंस सीखें, अपने पैसे को समझें, और अपने भविष्य की योजना बनाएँ: बुनियादी बातों से लेकर उन हालात तक जहाँ पैसा कई मुद्राओं और देशों में फैला हो।',
    },
    /**
     * The bar under the header that points to /volunteers/ while the call
     * runs. The whole bar is one link; `link` is drawn as a pill after `text`,
     * and the page adds the arrow.
     */
    volunteers: { text: 'कोई और भाषा अच्छी तरह आती है?', link: 'nidhi के अनुवाद में मदद करें' },
    hero: {
      heading: 'अपने पैसे को समझें, कदम दर कदम',
      lead: 'एक छोटा पाठ पढ़ें। किसी मुफ़्त टूल में उसे अपने आँकड़ों पर आज़माएँ। जल्द ही, प्लानर में पूरी तस्वीर देखें।',
      /** Jumps to the planner section; the page adds the arrow. */
      plannerLink: 'प्लानर देखें',
    },
    /** "Which sounds like you?": see the English catalog. */
    situations: {
      heading: 'इनमें से कौन-सी बात आप पर लागू होती है?',
      read: 'पढ़ें',
      try: 'आज़माएँ',
      plan: 'योजना बनाएँ',
      soon: 'प्लानर में, जल्द',
      more: 'ऐसे और भी कई सवाल, {lessons} पाठों और {tools} टूल में।',
      moreLink: 'अपना सवाल खोजें',
      items: {
        basics: { who: '“पैसों की बातें मेरे लिए नई हैं। शुरुआत कहाँ से करूँ?”', lesson: 'शुद्ध संपत्ति क्या है?', plan: 'आपकी संपत्ति, कर्ज़, कमाई और खर्च, एक साथ' },
        currencies: { who: '“मेरा पैसा एक से ज़्यादा देशों में है।”', lesson: 'कई मुद्राओं में पैसा संभालना' },
        loans: { who: '“मुझे लोन के कई प्रस्तावों की तुलना करनी है।”', lesson: 'लोन की शर्तों की तुलना कैसे करें' },
      },
    },
    /** The lessons section: the ways in, one line each. */
    lessons: {
      heading: 'मुफ़्त पाठों से बात समझें',
      body: 'छोटे पाठ, किसी भी देश के लिए। रास्ता 1 के लिए पहले से कुछ जानना ज़रूरी नहीं।',
      finderLink: 'तय नहीं? अपनी ज़रूरत के पाठ खोजें',
      routeN: 'रास्ता {n}: ',
      foot: 'सभी पाठ देखें',
      /** A route whose lessons are still scheduled: shown, not linked. */
      comingSoon: '{level} · पाठ जल्द आ रहे हैं',
      comingSoonNoLevel: 'और पाठ',
      levelCount: '{level} · {count} पाठ',
      severalLevels: 'कई स्तरों के पाठ',
      start: 'शुरू करें',
      /** Replaces `start` for a route the reader has already begun. */
      doorContinue: 'आगे बढ़ें: ',
      /** Replaces it once every lesson on the route is read. */
      doorRead: 'इस रास्ते के सब पाठ पढ़ लिए। ',
      doorPath: 'सीखने के रास्ते पर आगे बढ़ते रहें',
      inclusiveGo: 'देखें',
    },
    tools: {
      heading: 'मुफ़्त टूल में अपने आँकड़ों पर आज़माएँ',
      body: 'किसी अकाउंट की ज़रूरत नहीं। टूल आपके ब्राउज़र में चलते हैं: आपकी दी हुई जानकारी आपके ही डिवाइस पर रहती है।',
      privacyLink: 'टूल आपके आँकड़ों के साथ क्या करते हैं',
    },
    planner: {
      badge: 'बीटा 2027\u00a0की पहली तिमाही',
      heading: 'प्लानर में सब कुछ एक साथ देखें',
      body: "हर टूल एक सवाल का जवाब देता है। प्लानर पूरी तस्वीर एक साथ रखता है: आपकी संपत्ति, आपका कर्ज़, आपकी कमाई और आपका खर्च, साफ़ दिखती मान्यताओं के साथ।",
      questions: {
        loan: '“नया लोन लेने से मेरी बचत पर क्या असर पड़ेगा?”',
        currencies: '“अलग-अलग मुद्राओं में मेरे खातों की कुल रकम कितनी है?”',
      },
    },
    /** The founder's note: its heading, the founder's words, and the links under it. */
    note: {
      label: 'nidhi क्यों? इसकी शुरुआत से जुड़ी एक बात',
      quote: '“पैसों से जुड़ी बहुत-सी सलाह का अंत किसी निवेश को ख़रीदने पर होता है। nidhi पर ऐसा नहीं होता। मेरा मानना है कि वित्तीय साक्षरता (financial literacy) हर किसी का हक़ है। ये पाठ हमेशा मुफ़्त रहेंगे। इनमें सरल शब्दों में समझाया गया है कि हर अवधारणा कैसे काम करती है और कहाँ काम नहीं करती, ताकि आप फ़ैसले जानकारी के आधार पर ले सकें, न कि अंदाज़े से।”',
      signOff: 'प्यार के साथ, प्राग से',
      trustLine: 'कोई विज्ञापन नहीं। डेटा की बिक्री नहीं। स्रोत दिए गए हैं।',
    },
    helpCard: {
      heading: 'nidhi के अनुवाद में मदद करें',
      body: 'इंटरफ़ेस पाँच भाषाओं में है, जिसका अनुवाद AI की मदद से हुआ है। किसी अनुवाद को जाँचें, या उन पाठों के अनुवाद में हाथ बँटाएँ जो अभी सिर्फ़ अंग्रेज़ी में हैं।',
      link: 'और जानें',
    },
    faq: {
      heading: 'आम सवाल',
      items: [
        {
          q: 'nidhi इस्तेमाल करने में कितना खर्च आता है?',
          a: 'पाठ और मुफ़्त टूल बिल्कुल मुफ़्त हैं और इनके लिए किसी अकाउंट की ज़रूरत नहीं। पाठ आगे भी मुफ़्त रहेंगे, कोई पेवॉल नहीं। प्लानर का बीटा भी मुफ़्त है। लॉन्च के बाद प्लानर में एक फ़्री प्लान और पेड फ़ीचर्स होंगे, और बीटा टेस्टर्स को पेड फ़ीचर्स 12 महीने तक मुफ़्त मिलेंगे।',
        },
        {
          q: 'क्या यह वित्तीय सलाह है?',
          a: 'नहीं। nidhi शिक्षा के लिए है: यह समझाता है कि पैसा कैसे काम करता है और आपको अपनी स्थिति का हिसाब लगाने देता है। यह लाइसेंस प्राप्त वित्तीय सलाहकार नहीं है। जो फ़ैसले मायने रखते हैं, उनके लिए किसी योग्य पेशेवर से बात करना सही रहता है।',
        },
      ],
    },
    /** The level names, as a level is named on a card. */
    levels: {
      discovery: 'शुरुआत',
      building: 'निर्माण',
      psychology: 'मनोविज्ञान',
      optimizing: 'निखार',
      mastery: 'निपुणता',
    },
    /**
     * The ways in, keyed by the `id` in `STARTING_POINTS`. Only `situation` is
     * on the page today: `audience` and `detail` are carried rather than shown,
     * because they are somebody's copy and dropping them belongs in its own
     * change, not in a translation.
     */
    startingPoints: {
      basics: {
        audience: 'नए हैं',
        situation: 'मेरी बिल्कुल शुरुआत है।',
        detail: 'आप जानते हैं कि अपने पैसे को बेहतर समझना चाहिए, पर यह नहीं कि कहाँ से शुरू करें। पहले वे विचार लें जिन पर बाक़ी सब टिका है।',
      },
      'no-plan': {
        audience: 'कुछ अनुभव है',
        situation: 'कुछ बचत है, पर कोई योजना नहीं।',
        detail: 'पैसा जमा हो रहा है और तय नहीं कि उसे क्या करना चाहिए। समझें कि बचत, निवेश और लक्ष्य, इनमें से हर एक किस काम का है।',
      },
      habits: {
        audience: 'सिद्धांत पता है',
        situation: 'पता है कि क्या करना है, पर हमेशा हो नहीं पाता।',
        detail: 'पैसे की ज़्यादातर ग़लतियाँ जानकारी की कमी से नहीं होतीं। देखें कि ध्यान, आदत और भावना आपके फ़ैसलों को कैसे ढालते हैं।',
      },
      complex: {
        audience: 'तजुर्बा है',
        situation: 'मेरा पैसों का हिसाब-किताब उलझ गया है।',
        detail: 'अनुमान, क्या-अगर के परिदृश्य, कैश फ़्लो, शुल्क और कर: वही विचार, बस ज़्यादा पेचीदगियों के साथ।',
      },
    },
    /** The tool cards, keyed by `TOOLS` in src/utils/home/startingPoints.ts. */
    toolCards: {
      netWorth: { question: '“सब मुद्राएँ मिलाकर मेरी स्थिति क्या है?”', name: 'शुद्ध संपत्ति कैलकुलेटर', desc: 'एक मुद्रा में या कई में।' },
      loanComparison: { question: '“कौन-सा लोन मुझे सस्ता पड़ेगा?”', name: 'लोन की तुलना', desc: 'उधार के प्रस्ताव, आमने-सामने।' },
      monteCarlo: { question: '“मेरी योजना के नतीजे किस दायरे में आ सकते हैं?”', name: 'मोंटे कार्लो सिम्युलेटर', desc: 'एक रेखा नहीं, नतीजों का एक पूरा दायरा।' },
      inflation: { question: '“क्या मेरा पैसा महँगाई के साथ चल पा रहा है?”', name: 'महँगाई कैलकुलेटर', desc: 'बीता समय, आने वाला समय और आपकी वेतन वृद्धि, महँगाई के हिसाब से।' },
      investOrPayOff: { question: '“पहले निवेश करूँ या कर्ज़ चुकाऊँ?”', name: 'निवेश या कर्ज़ चुकाना', desc: 'दो रास्ते, एक ही तारीख़, महँगाई के बाद।' },
    },
  },

  /**
   * The learning path's copy. Assembled from `./learn.ts` for the same reason
   * as the tools below.
   */
  ...learnHi,
  ...howToHi,

  /**
   * The free tools' copy. Assembled from one module per tool: see
   * `src/i18n/strings/tools/index.ts` for why they are not in this file.
   */
  tools: toolsHi,
};

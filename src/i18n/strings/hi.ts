import { toolsHi } from './tools/index.ts';
import { learnHi } from './learn.ts';
import { howToHi } from './howTo.ts';
import type { Dict } from './types.ts';

const plannerInvite = {
  heading: 'प्लानर बीटा की वेटलिस्ट से जुड़ें',
  privacyBefore: 'आपको सिर्फ़ एक ईमेल मिलेगा, जिसमें निमंत्रण होगा। ',
  successBody: 'आपकी बारी आने पर आपको सिर्फ़ एक ईमेल मिलेगा, जिसमें निमंत्रण होगा।',
};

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
   * पैसे की समझ, एकदम सहज. Keep the header, shared social image
   * and structured data in sync with docs/i18n/hi-glossary.md. The slogan and header keys carry no danda (the line has no verb);
   * in running text a danda ends it.
   */
  meta: {
    defaultImageAlt: 'nidhi: पैसे की समझ, एकदम सहज।',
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
      beliefs: 'सिद्धांत',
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
      beliefs: 'सिद्धांत',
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
        'जानें कि nidhi की शुरुआत किसने की, मुफ़्त पाठों और टूल के पीछे क्या सिद्धांत हैं और पाठों के लिए शोध, जाँच और सुधार कैसे होते हैं।',
    },
    schema: {
      name: 'nidhi के बारे में',
      description:
        'जानें कि nidhi की शुरुआत किसने की, मुफ़्त पाठों और टूल के पीछे क्या सिद्धांत हैं और पाठों के लिए शोध, जाँच और सुधार कैसे होते हैं।',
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
      checkMyWork: 'स्रोत और सुधार',
      whereItStops: 'nidhi की सीमाएँ',
    },
    body: {
      sourcesCount:
        'प्रकाशित {lessons} पाठों में आगे पढ़ने की सूचियाँ {sources} अलग-अलग किताबों, शोध-पत्रों और संदर्भ पेजों की ओर ले जाती हैं। यह गिनती सिर्फ़ “Suggested reading” (आगे पढ़ने के लिए) के नीचे दिए गए स्रोतों की है।',
      correctionsCount: {
        one: 'एक पाठ में {count} सुधार हुआ है। यह तीन महीने तक उसी पाठ में दिखता है और ',
        few: 'पाठों में {count} सुधार हुए हैं। हर सुधार तीन महीने तक उसी पाठ में दिखता है और ',
        other: 'पाठों में {count} सुधार हुए हैं। हर सुधार तीन महीने तक उसी पाठ में दिखता है और ',
        link: 'संपादकीय नीति',
        after: ' में भी दर्ज है।',
      },
      whyIStarted: {
        before:
          "मुझे ऐसा टूल चाहिए था जिससे मैं कई मुद्राओं में अपना पैसा सँभाल सकूँ और एक से ज़्यादा देशों में अपनी ज़िंदगी की योजना बना सकूँ। ऐसा कोई टूल नहीं मिला, तो मैंने nidhi शुरू किया। मेरे अपने सवालों से ही ये पाठ निकले। पढ़ें ",
        link: 'nidhi के सिद्धांत',
        after: '।',
      },
      howLessonIsMade: {
        before:
          'हर पाठ एक साफ़ सवाल से शुरू होता है। असली आँकड़ों के साथ उसका जवाब समझाया जाता है और हर दावे को उसके स्रोत से मिलाया जाता है। रिसर्च, लिखने, संपादन और जाँच में AI टूल मदद करते हैं। साइट और उसके टूल बनाने में भी उनकी मदद मिलती है। AI से मिला जवाब सिर्फ़ एक मसौदा है, कभी स्रोत नहीं। हर चरण में मेरी भागीदारी रहती है और हर पाठ मेरी समीक्षा और मंज़ूरी के बाद ही छपता है। पूरी प्रक्रिया ',
        link: 'संपादकीय नीति',
        after: ' में पढ़ें।',
      },
      checkMyWork:
        'मुफ़्त टूल में आप पाठों का हिसाब ख़ुद लगाकर देख सकते हैं। अगर किसी पाठ का आधार कोई अध्ययन है, तो पाठ में उसका नाम मिलेगा और “Suggested reading” (आगे पढ़ने के लिए) में उसके स्रोत।',
      whereItStops:
        'nidhi समझाता है कि पैसा कैसे काम करता है। यहाँ आपको कभी यह नहीं बताया जाएगा कि कौन-सा फंड ख़रीदें। यह किसी लाइसेंस प्राप्त वित्तीय सलाहकार की राय नहीं है। अगर आपका फ़ैसला आपके कर निवास (tax\u00A0residency), कानूनी स्थिति या जोखिम लेने की क्षमता पर निर्भर है, तो किसी योग्य पेशेवर से बात करें।',
    },
    cta: {
      text: 'सवाल, सुधार, या बस हैलो कहना हो?',
      email: 'ईमेल hello@nidhi.today',
      instagram: 'Instagram @nidhi.today',
    },
    introWho: 'मैंने nidhi की शुरुआत की। प्राग से इस पूरी साइट की ज़िम्मेदारी मेरी है।',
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
    schema: { foundingLocation: 'प्राग' },
    title: 'nidhi के सिद्धांत',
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
        body: 'मैंने nidhi की शुरुआत की और सुगम्यता मेरे लिए निजी तौर पर मायने रखती है। मैं क्वीयर हूँ, न्यूरोडाइवर्जेंट हूँ और गैर-श्वेत हूँ। पैसे के टूल तब भी काम करने चाहिए जब आप रंग न पहचान पाते हों, स्क्रीन रीडर इस्तेमाल करते हों, या आपको ADHD या डिस्लेक्सिया हो।',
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
        body: 'मैंने प्राग में nidhi की शुरुआत की। इसके पीछे न वेंचर कैपिटल है, न मार्केटिंग टीम। अगर यह आपके काम आए तो किसी और को भी बताएँ जिसे इससे मदद मिल सकती है।',
      },
    },
    /** Each supporting note links to where the reader can check the commitment. */
    inPractice: {
      noPlanner: {
        text: 'हर पाठ पर उसका स्तर लिखा होता है, ताकि आप वहीं से शुरू कर सकें जहाँ आप हैं, और शब्दावली उन शब्दों को समझाती है जो पाठों में आते हैं।',
        link: 'शब्दावली में कोई शब्द देखें',
      },
      accessibility: {
        text: 'nidhi पर आप कीबोर्ड, ब्राउज़र में चुने टेक्स्ट साइज़, कम ऐनिमेशन और हल्की या गहरी थीम का इस्तेमाल कर सकते हैं। सुगम्यता पर काम जारी है।',
        link: 'सुगम्यता की जाँच देखें और समस्या बताएँ',
      },
      freeForever: {
        text: 'हर पाठ बिना खाते और बिना भुगतान के उपलब्ध है। यह बदलेगा नहीं।',
        link: 'सीखने का रास्ता खोलें',
      },
      rulesOfThumb: {
        text: 'पाठ बताते हैं कि कोई नियम क्यों बना, उसके पीछे क्या सबूत हैं, वह कहाँ काम नहीं करता और आपकी स्थिति से क्या फ़र्क़ पड़ता है।',
        link: 'पढ़ें कि पाठ कैसे लिखे और सुधारे जाते हैं',
      },
      noAds: {
        text: 'आपकी विज़िट सिर्फ़ आपकी अनुमति से आपस में जोड़ी जाती हैं। कैलकुलेटर में आप जो संख्याएँ भरते हैं, वे आपके ब्राउज़र में ही रहती हैं।',
        link: 'प्राइवेसी नोटिस और उसके तारीख़वार बदलाव पढ़ें',
      },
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
        'जानें कि nidhi पर कीबोर्ड, बड़े अक्षर और स्क्रीन रीडर कैसे इस्तेमाल करें, सुगम्यता की जाँच में क्या शामिल है और बाधा कैसे बताएँ।',
    },
    schema: {
      name: 'सुगम्यता',
      description:
        'जानें कि nidhi पर कीबोर्ड, बड़े अक्षर और स्क्रीन रीडर कैसे इस्तेमाल करें, सुगम्यता की जाँच में क्या शामिल है और बाधा कैसे बताएँ।',
      breadcrumbHome: 'होम',
      breadcrumbThis: 'सुगम्यता',
    },
    title: 'सुगम्यता (accessibility)',
    intro:
      'यहाँ जानें कि nidhi पर कीबोर्ड, बड़े अक्षर या स्क्रीन रीडर कैसे इस्तेमाल करें, क्या जाँचा जाता है और कोई रुकावट हो तो कैसे बताएँ।',
    sections: {
      works: 'आज क्या काम करता है',
      reviewed: 'सुगम्यता की जाँच',
      barriers: 'ज्ञात बाधाएँ',
      report: 'बाधा बताएँ',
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
      scope: 'बदलाव प्रकाशित होने से पहले अपने आप होने वाली जाँच में बहुत छोटे अक्षर, टैप करने में मुश्किल बटन और स्क्रीन से बाहर जाती सामग्री खोजी जाती है। हर पन्ना फ़ोन की चौड़ाई पर जाँचा जाता है। मुफ़्त टूल की सुगम्यता की जाँच हर भाषा में हल्की और गहरी दोनों थीम में होती है।',
      limits: 'जाँच में दिक्कतें छूट सकती हैं। यह आपकी राय या स्क्रीन रीडर, असली फ़ोन या Windows के हाई कॉन्ट्रास्ट में जाँच की जगह नहीं लेती। जाँच पास होने पर भी यह ज़रूरी नहीं कि साइट सभी के लिए काम करेगी।',
    },
    barriers: {
      intro: 'इस सूची की पिछली जाँच 23 दिसंबर 2026 को हुई। नई बाधाएँ पता चलते ही जोड़ी जाती हैं और दूर होने पर हटा दी जाती हैं।',
      none: 'इस संस्करण में अभी कोई ज्ञात बाधा नहीं है। कुछ नज़र से छूट सकती हैं।',
    },
    report: {
      before: 'nidhi की शुरुआत करने वाले व्यक्ति को पन्ने का नाम और आप क्या करना चाह रहे थे, यह लिखकर भेजें। ईमेल पता है ',
      between: ' पर लिख भेजें, Instagram पर ',
      afterInstagram: ' को संदेश भेजें, या ',
      githubLink: 'GitHub पर रिपोर्ट दर्ज करें',
      after: '।',
      diagnosis: 'आपको अपना कोई निदान बताने की ज़रूरत नहीं है।',
      setting: 'अगर पन्ने की कोई सेटिंग मदद कर सकती है, तो उसका नाम भी बताएँ।',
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
      before: 'मैंने nidhi की शुरुआत की और यहाँ प्रकाशित हर पाठ की ज़िम्मेदारी मेरी है। यहाँ जानें कि पाठों के लिए शोध कैसे होता है और वे कैसे लिखे, जाँचे और सुधारे जाते हैं। साथ ही, ',
      aboutLink: 'nidhi के बारे में',
      middle: ' और ',
      beliefsLink: 'nidhi के सिद्धांत',
      after: ' भी पढ़ें।',
    },
    sections: {
      howALessonIsBuilt: 'हर विचार को समझने के पाँच चरण',
      anyCountry: 'आप जहाँ रहते हैं, वहाँ क्या बदलता है',
      sourcesAndFigures: 'आँकड़े कहाँ से आते हैं',
      ai: 'एआई का इस्तेमाल',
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
      correctionsHow: 'किसी सुधार से आपकी समझ या फ़ैसला बदल सकता हो तो पाठ की अपडेट की तारीख़ बदलती है। तीन महीने तक पाठ में एक नोट दिखता है और सुधार यहाँ दर्ज रहता है।',
      correctionsTypos: 'टाइपिंग की ग़लतियाँ सुधारने से अपडेट की तारीख़ नहीं बदलती।',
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
      'nidhi पर अनुवाद का पहला मसौदा एआई से बनता है। स्वयंसेवक भाषा को स्वाभाविक बनाने में मदद करते हैं। अगर आप स्पैनिश, चेक या मराठी अपनी मातृभाषा की तरह या लगभग उतनी ही अच्छी तरह बोलते हैं, तो पन्ने और टूल जाँच सकते हैं या पाठों के अनुवाद में मदद कर सकते हैं। पाठ अभी सिर्फ़ अंग्रेज़ी में हैं। वित्त का अनुभव हो तो अच्छा है।',
    nowHeading: 'अभी मदद चाहिए',
    nowNote: 'हिन्दी के लिए मदद पहले से है।',
    cta: 'स्वयंसेवक फ़ॉर्म खोलें',
    note: { before: 'फ़ॉर्म अंग्रेज़ी में है और Google Forms में खुलता है। वह क्या लेता है और उसे कितने समय तक रखा जाता है: ', link: 'प्राइवेसी नोटिस', after: '।' },
    nextHeading: 'आगे आने वाली भाषाएँ',
    nextNote:
      'फ़ॉर्म में अपने संपर्क की जानकारी छोड़ें। आपकी भाषा पर काम शुरू होने पर nidhi की शुरुआत करने वाले व्यक्ति का संदेश आएगा।',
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
    opens: 'बीटा मुफ़्त है। इसे 2027 की पहली तिमाही में खोलने की योजना है।',
    language: "बीटा पहले अंग्रेज़ी में खुलेगा। बाकी भाषाएँ एक-एक करके जुड़ेंगी।",
    getHeading: "बीटा टेस्टर्स को क्या मिलेगा",
    get: {
      during: { heading: "बीटा के दौरान", text: "पेड फ़ीचर्स मुफ़्त हैं।" },
      freeYear: { heading: "प्लानर के लॉन्च के बाद 12 महीने तक", text: "पेड फ़ीचर्स मुफ़्त रहेंगे। यही आपका मुफ़्त साल है।" },
      after: { heading: "आपके मुफ़्त साल के बाद", text: 'आप छूट वाली क़ीमत पर पेड फ़ीचर्स रख सकते हैं या मुफ़्त प्लान पर जा सकते हैं।' },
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
      remind: 'खाता बनने के बाद मुफ़्त साल ख़त्म होने से 30 दिन, 14 दिन और 1 दिन पहले आपको प्लानर में और ईमेल से याद दिलाया जाएगा। फिर दो विकल्प होंगे।',
      keepHeading: "पेड फ़ीचर्स रखें",
      keep: 'मुफ़्त साल ख़त्म होने के 30 दिन बाद तक आप छूट वाली क़ीमत पर सदस्यता ले सकते हैं। भुगतान हर साल होगा और सदस्यता जारी रहने तक क़ीमत वही रहेगी।',
      cancel: "अगर आप सब्सक्रिप्शन रद्द करके बाद में लौटते हैं, तो सामान्य क़ीमत देनी होगी।",
      freeHeading: "फ़्री प्लान पर जाएँ",
      free: "आपका डेटा बना रहेगा, और उसे कभी भी एक्सपोर्ट किया जा सकेगा।",
    },
    undecidedHeading: "अभी तय नहीं",
    undecided: 'क़ीमतें और लॉन्च की तारीख़ अभी तय नहीं हैं। दोनों की घोषणा प्लानर लॉन्च होने से पहले होगी।',
    whyHeading: "क्यों जुड़ें",
    why: {
      early: "सबके लिए खुलने से पहले ही आपको प्लानर देखने को मिलेगा।",
      shape: 'आपकी राय से प्लानर को बेहतर बनाने में मदद मिलती है।',
      whole: 'हर मुफ़्त टूल एक सवाल का जवाब देता है। आने वाला प्लानर इन्हें जोड़ेगा ताकि आप फ़ैसले से पहले विकल्पों की तुलना कर सकें।',
    },
    howHeading: "बीटा टेस्टर कैसे बनें",
    invite: 'वेटलिस्ट में शामिल हर व्यक्ति को प्लानर बीटा का ऐक्सेस मिलेगा। निमंत्रण चरणों में भेजे जाएँगे।',
    how: {
      join: 'वेटलिस्ट से जुड़ें।',
      email: 'अपनी बारी आने पर निमंत्रण वाला एक ईमेल देखें।',
      account: "बीटा खुला रहते हुए अपना अकाउंट बनाएँ। ऐसा करने वाला हर व्यक्ति बीटा टेस्टर है।",
      use: 'प्लानर आज़माएँ और बताएँ कि क्या कमी है।',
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
    planner: { text: 'हर टूल एक सवाल का जवाब देता है। आने वाला प्लानर इन्हें जोड़ेगा। बीटा में निमंत्रण से प्रवेश मिलेगा। बीटा टेस्टर्स को लॉन्च के बाद 12 महीने तक पेड फ़ीचर्स मुफ़्त मिलेंगे।', link: "प्लानर बीटा कैसे काम करता है" },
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
      beliefsLink: 'nidhi के सिद्धांत',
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
      'यह नोटिस nidhi.today के लिए है। प्लानर अभी लॉन्च नहीं हुआ है। उससे जुड़े हिस्से लॉन्च के बाद लागू होंगे।',
    quick: {
      title: 'एक नज़र में',
      tools: {
        question: 'क्या nidhi को मेरे दर्ज किए हुए आँकड़े दिखते हैं?',
        before: 'नहीं। ',
        link: 'मुफ़्त टूल',
        after: ' आपके ब्राउज़र में हिसाब लगाते हैं। आप जिसे लिंक, स्प्रेडशीट या PDF भेजते हैं, उसे आपके आँकड़े दिख सकते हैं।',
      },
      consent: {
        question: 'कुकी बैनर पर “नहीं” चुनने से क्या होता है?',
        answer: 'PostHog EU को विज़िट की बुनियादी जानकारी और टूल में आपके कुछ चुनाव, जैसे मुद्रा, फिर भी मिलते हैं। “हाँ” चुनने पर क्लिक भी दर्ज होते हैं और एक ब्राउज़र आईडी आपकी विज़िट को जोड़ती है। पन्ने के नीचे कुकी सेटिंग में “नहीं” चुनने पर यह आईडी हट जाती है और क्लिक दर्ज होने बंद हो जाते हैं। पुरानी घटनाएँ नहीं मिटतीं।',
      },
      sale: {
        question: 'क्या nidhi मेरा डेटा बेचता है या मेरी स्क्रीन रिकॉर्ड करता है?',
        answer: 'नहीं। यहाँ कोई विज्ञापन नहीं है। nidhi आपका डेटा नहीं बेचता और आपकी स्क्रीन रिकॉर्ड नहीं करता।',
      },
      signup: {
        question: 'साइन अप करने पर मेरे ईमेल पते का क्या होता है?',
        before: 'न्यूज़लेटर या प्लानर की वेटलिस्ट के लिए साइन अप करने पर nidhi ',
        link: 'आपका ईमेल पता, साइन अप का पन्ना और समय Google Workspace में सेव करता है',
        after: '। कुकी बैनर पर आप कुछ भी चुनें, nidhi न्यूज़लेटर के लिए साइन अप करने, सदस्यता कन्फ़र्म करने और अनसब्सक्राइब करने की घटनाएँ आपके ईमेल पते से बने कोड के तहत दर्ज करता है। सिर्फ़ “हाँ” चुनने पर आपके देखे पन्ने इस कोड से जुड़ते हैं।',
      },
      rights: {
        question: 'अपना डेटा कैसे देखूँ या मिटवाऊँ?',
        email: 'nidhi को ईमेल भेजकर',
        before: ' अपने डेटा की ',
        request: 'कॉपी माँगें या उसे मिटाने को कहें',
        middle: '। विश्लेषण की घटनाएँ ',
        retention: '12 महीने बाद मिट जाती हैं',
        after: '। इस साइट पर सिर्फ़ आपके न्यूज़लेटर कोड से जुड़ी घटनाओं को ही आपसे जोड़ा जा सकता है।',
      },
    },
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
          'निवेश या कर्ज़ चुकाना कैलकुलेटर पर इंटरैक्शन घटनाएँ: कि तुलना दिखी, आप शेयर करने का लिंक कॉपी करते हैं या नहीं, स्प्रेडशीट या PDF एक्सपोर्ट करते हैं या नहीं, फ़ॉर्म रीसेट करते हैं या नहीं, और शेयर किया गया नज़ारा खोलते हैं या नहीं, उसके कैंपेन स्रोत के साथ। बाक़ी टूल से अलग, इनमें से कोई भी आपका कोई चुनाव नहीं ले जाती: न देश, न मुद्रा, न रिटर्न की सेटिंग, न तुलना की तारीख़। “हाँ” चुनने पर भी कैलकुलेटर के फ़ॉर्म के अंदर के क्लिक दर्ज नहीं होते। देश चुनने पर उसकी महँगाई का इतिहास nidhi.today से ही आता है, World Bank से कभी नहीं। ',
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
        'आपकी सहमति से PostHog पेज पर होने वाले क्लिक दर्ज करता है, उन चीज़ों पर भी जिन पर क्लिक करने से कुछ नहीं होता (“डेड क्लिक”)। “हाँ” और “नहीं” बटनों पर क्लिक दर्ज नहीं होते। इससे हम टूटे लिंक और उलझाने वाले लेआउट पकड़ते हैं। पेज की रफ़्तार के नाप और ब्राउज़र में आने वाले एरर हम बिल्कुल दर्ज नहीं करते। किसी क्लिक का ब्योरा सिर्फ़ उस लेबल से होता है जो साइट उस चीज़ को देती है (उसका data-attr), चीज़ किस तरह की है, और आसपास की चीज़ों के बीच उसका क्रम, कभी उसका टेक्स्ट, उसका एक्सेसिबिलिटी लेबल या कोई और एट्रिब्यूट नहीं, जिनमें आपका टाइप किया हुआ हो सकता है।',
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
      singleOptIn: 'ईमेल से पुष्टि ज़रूरी नहीं है। निमंत्रण भेजने पर प्लानर उसकी स्थिति दर्ज करता है, जैसा नीचे बताया गया है।',
      invites:
        'बीटा के निमंत्रण चरणों में भेजने के लिए nidhi एडमिन द्वारा प्लानर के एडमिन टूल से यह सूची पढ़ी जाती है। ये टूल सुरक्षित लिंक से शीट खोलते हैं। उसकी गुप्त कुंजी प्लानर के सर्वर पर रहती है और एडमिन को कभी नहीं दिखाई जाती। प्लानर को सिर्फ़ आपका ईमेल पता, साइन अप का पन्ना और समय मिलता है। वेटलिस्ट में सभी को ऐक्सेस मिलेगा। एडमिन द्वारा निमंत्रण चरणों में भेजे जाते हैं। वेटलिस्ट से सिर्फ़ एक ईमेल आता है, जिसमें आपका निमंत्रण होता है।',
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
        'अगर आपने प्लानर बीटा का बॉक्स चुना है तो निमंत्रण भेजने के लिए nidhi एडमिन को प्लानर के एडमिन टूल में उसी तरह के सुरक्षित लिंक से आपका ईमेल पता और फ़ॉर्म भेजने का समय दिख सकता है। प्लानर को सिर्फ़ ये दो जानकारियाँ मिलती हैं और सिर्फ़ उन्हीं लोगों की जिन्होंने बॉक्स चुना है। बाक़ी जवाब शीट में रहते हैं। एडमिन द्वारा निमंत्रण चरणों में भेजे जाते हैं। बॉक्स चुनने पर सिर्फ़ निमंत्रण वाला ईमेल आएगा।',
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
          '), ताकि साइट पढ़े हुए पाठों पर निशान लगा सके और सीखने के रास्ते पर अगला पाठ सुझा सके।',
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
          rest: ' (फ़्रैंकफ़र्ट, जर्मनी): हमारा एनालिटिक्स प्रोसेसर। सेशन रिकॉर्डिंग बंद है। कुकी बैनर पर आपका जवाब जो भी हो, PostHog आपके ईमेल पते से बने कोड के तहत न्यूज़लेटर के लिए साइन अप करने, सदस्यता कन्फ़र्म करने और अनसब्सक्राइब करने की घटनाएँ दर्ज करता है। इनसे हम गिनते हैं कि कितने लोग सदस्यता कन्फ़र्म करते हैं। प्लानर में, आपकी हाँ के साथ, घटनाएँ ऊपर बताए गए अकाउंट कोड से जुड़ती हैं।',
        },
        google: {
          name: 'Google Workspace',
          before: ' (Google Cloud EU रीजन): हमारे ईमेल पते (',
          middle: ' आम संपर्क और सहायता के लिए, ',
          after:
            ' बीटा निमंत्रण और न्यूज़लेटर भेजने जैसे अपने आप जाने वाले प्रोडक्ट ईमेल के लिए) और वह Google Sheet जिसमें न्यूज़लेटर सब्सक्राइबर तथा वेटलिस्ट साइनअप (अलग-अलग टैब में) रखे जाते हैं, और अनुवाद के स्वयंसेवकों का Google Form और वह शीट जिसमें उसके जवाब जाते हैं। ये शीटें निजी हैं: nidhi एडमिन द्वारा उन्हें सीधे पढ़ा जा सकता है, और प्लानर का सर्वर वेटलिस्ट और स्वयंसेवक फ़ॉर्म के हिस्सों में बताई गई जानकारी ही निकाल सकता है। स्वयंसेवकों की समीक्षा कॉपियाँ भी इसी खाते में रहती हैं, पर वे इस तरह निजी नहीं हैं: किसी कॉपी का लिंक रखने वाला कोई भी व्यक्ति उसे खोल और बदल सकता है, जैसा स्वयंसेवक फ़ॉर्म वाले हिस्से में बताया गया है। सहेजे गए बैच, उन पर हमारे नोट्स और प्रकाशित शब्दों का रिकॉर्ड निजी रहते हैं।',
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
      imports: 'हम न्यूज़लेटर की सूची किसी और टूल या मेलिंग सिस्टम में नहीं ले जाते। जब किसी एडमिन द्वारा कहा जाता है, तब प्लानर ऊपर बताई गई सीमित वेटलिस्ट और स्वयंसेवक बीटा जानकारी पढ़ता है, ताकि निमंत्रण सँभाले जा सकें। प्लानर के डेटाबेस में सिर्फ़ वे पते सहेजे जाते हैं जिन्हें किसी एडमिन द्वारा निमंत्रित किया जाता है, निमंत्रण के रिकॉर्ड के साथ।',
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
          ' जब किसी एडमिन द्वारा आपको किसी भी सूची से निमंत्रित किया जाता है, तो प्लानर आपका ईमेल पता, निमंत्रण कब बना, उसकी समाप्ति, वह वापस लिया गया या इस्तेमाल हुआ, और किस खाते ने इस्तेमाल किया, यह सब सहेजेगा। निमंत्रण पर किसी एडमिन द्वारा एक छोटी टिप्पणी भी जोड़ी जा सकती है, जैसे वह किसके लिए है; वह सिर्फ़ nidhi के एडमिन को दिखती है, और वह रिकॉर्ड के साथ हटा दी जाती है। न इस्तेमाल हुए निमंत्रण के रिकॉर्ड उसकी समाप्ति या वापसी के 30 दिन बाद हटा दिए जाते हैं। जिस निमंत्रण की कोई अंतिम तारीख़ नहीं है, वह तब तक रहता है जब तक उसे वापस न लिया जाए या इस्तेमाल न किया जाए। इस्तेमाल हुए निमंत्रण के रिकॉर्ड खाते के साथ हटा दिए जाते हैं। जल्दी हटवाने के लिए hello@nidhi.today पर ईमेल करें: इसमें शीट की प्रविष्टि और प्लानर का रिकॉर्ड, दोनों आते हैं।',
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
        lead: 'कुकी बैनर पर आपका जवाब:',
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
        beliefsLink: 'nidhi के सिद्धांत',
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
    ...plannerInvite,
    beta: { before: "बीटा टेस्टर्स को लॉन्च के बाद 12 महीने तक पेड फ़ीचर्स मुफ़्त मिलेंगे। ", link: "बीटा कैसे काम करता है" },
    inEnglish: 'प्लानर बीटा और उसका निमंत्रण वाला ईमेल पहले अंग्रेज़ी में होंगे। बाकी भाषाएँ एक-एक करके जुड़ेंगी।',
    emailLabel: 'ईमेल पता',
    cta: 'वेटलिस्ट में जुड़ें',
    privacyLink: 'प्राइवेसी नोटिस',
    privacyAfter: ' देखें।',
    successTitle: 'आप वेटलिस्ट में हैं',
    rememberedBody: 'आप इस ब्राउज़र से पहले ही जुड़ चुके हैं। फिर से साइन अप करने की ज़रूरत नहीं है। निमंत्रण ईमेल से मिलेगा।',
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
      title: 'मुफ़्त वित्त पाठ, कैलकुलेटर और प्लानर बीटा | nidhi',
      description:
        'कई मुद्राओं में मुफ़्त कैलकुलेटर आज़माएँ, अंग्रेज़ी में पैसों के बारे में पाठ पढ़ें या nidhi प्लानर बीटा की वेटलिस्ट से जुड़ें।',
    },
    /** Structured data, not visible text. It still reads in the page's language. */
    schema: {
      slogan: 'पैसे की समझ, एकदम सहज',
      organization:
        'nidhi पर पर्सनल फाइनेंस के मुफ़्त पाठ और गाइड अंग्रेज़ी में हैं। कैलकुलेटर आपके ब्राउज़र में चलते हैं। कई मुद्राओं में काम करने वाला प्लानर बन रहा है।',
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
      site:
        'कई मुद्राओं में मुफ़्त कैलकुलेटर आज़माएँ, अंग्रेज़ी में पैसों के बारे में पाठ पढ़ें या nidhi प्लानर बीटा की वेटलिस्ट से जुड़ें।',
    },
    waitlist: plannerInvite,
    hero: {
      join: 'प्लानर की वेटलिस्ट से जुड़ें',
      calculators: 'मुफ़्त कैलकुलेटर आज़माएँ',
      lessons: 'मुफ़्त पाठ पढ़ें',
      currencies: 'अलग-अलग मुद्राओं में',
      savings: 'यूरो में बचत',
      investments: 'अमेरिकी डॉलर में निवेश',
      debts: 'रुपयों में कर्ज़',
      plan: 'एक योजना',
      stories: [
        {
          heading: 'आपके सारे पैसे मिलाकर कितने होते हैं?',
          text: 'nidhi का आने वाला प्लानर दिखाएगा कि {highlight} आपकी संपत्ति से कर्ज़ घटाने पर कितना बचता है। देखें कि ज़्यादा बचत से आपकी योजनाएँ कैसे बदल सकती हैं।',
          caption: 'समय के साथ आपकी बचत',
          upper: 'हर महीने ज़्यादा बचत',
          lower: 'पहले जितनी बचत',
          effect: 'हर महीने ज़्यादा बचाने से आपकी जमा रकम तेज़ी से बढ़ सकती है।',
        },
        {
          heading: 'पैसों के बारे में आप कहाँ सीख सकते हैं?',
          text: 'nidhi पर आपको {highlight} और काम की गाइड एक ही जगह मिलती हैं।',
          highlight: 'मुफ़्त पाठ',
          caption: 'पाठों का क्रम',
          learning: ['कैश फ़्लो', 'बजट बनाना', 'बचत या निवेश'],
          effect: 'आपने कौन से पाठ पढ़े हैं, यह इसी ब्राउज़र में सेव होता है।',
        },
        {
          heading: 'अगर आपकी कमाई घट जाए तो?',
          text: 'वेतन घटने पर आप कितना बचा सकते हैं, यह nidhi का आने वाला प्लानर दिखाएगा, भले ही आप {highlight} कमाते और ख़र्च करते हों।',
          caption: 'ख़र्च के बाद बची रकम',
          upper: 'मौजूदा वेतन',
          lower: 'कम वेतन',
          effect: 'ख़र्च उतना ही रहे और वेतन घट जाए, तो बचत के लिए कम पैसे बचते हैं।',
        },
        {
          heading: 'क्या आप बिना साइन अप किए कैलकुलेटर इस्तेमाल कर सकते हैं?',
          text: 'हाँ। बिना खाता बनाए nidhi के {highlight} में से कोई भी आज़माएँ। हिसाब आपके ब्राउज़र में होता है।',
          highlight: 'पाँच मुफ़्त कैलकुलेटर',
          caption: 'मिसाल के तौर पर {rate} सालाना ब्याज पर {amount} का लोन',
          loan: {
            assumptions: 'ब्याज दर तय है, कोई फ़ीस नहीं। रकम निकटतम पूरे यूरो में है।',
            monthly: 'मासिक किस्त',
            interest: 'कुल ब्याज',
            short: '3 साल',
            long: '5 साल',
          },
          effect: 'तीन के बजाय पाँच साल में चुकाने पर आप हर महीने {less} कम देते हैं, लेकिन कुल ब्याज {more} ज़्यादा देते हैं।',
        },
        {
          heading: 'अगर क़ीमतें और तेज़ी से बढ़ें तो?',
          text: 'महँगाई बढ़ने पर {highlight} आपकी बचत आपके ख़र्च पूरे कर पाएगी या नहीं और कब से, यह आप nidhi के आने वाले प्लानर में देख पाएँगे।',
          caption: 'आपकी बचत से क्या ख़रीदा जा सकता है',
          upper: 'क़ीमतें उम्मीद के मुताबिक बढ़ती हैं',
          lower: 'क़ीमतें तेज़ी से बढ़ती हैं',
          effect: 'क़ीमतें तेज़ी से बढ़ें तो उतनी ही बचत से कम चीज़ें ख़रीद पाते हैं।',
        },
      ],
      example: 'समझने के लिए एक उदाहरण',
      previous: 'पिछला उदाहरण',
      next: 'अगला उदाहरण',
      count: '{total} में से {n}',
      position: 'उदाहरण {n}, कुल {total}।',
      controlsHint: 'उदाहरण बदलने के लिए बाएँ और दाएँ तीर वाली कुंजियाँ दबाएँ। उदाहरण चुनते ही अपने आप बदलना बंद हो जाएगा।',
    },
    tools: {
      privacyLink: 'टूल आपके आँकड़ों के साथ क्या करते हैं',
    },
    planner: {
      badge: '2027 की पहली तिमाही में मुफ़्त बीटा खोलने की योजना है',
      timing: 'वेटलिस्ट में शामिल सभी लोगों को ऐक्सेस मिलेगा। बीटा पहले अंग्रेज़ी में खुलेगा और निमंत्रण अलग-अलग चरणों में भेजे जाएँगे।',
      /** A link to /beta/; the page adds the arrow. */
      heading: 'प्लानर बीटा',
    },
    /** The founder's note: its heading, the founder's words, and the links under it. */
    note: {
      label: 'nidhi की शुरुआत करने वाले व्यक्ति की ओर से',
      question: 'अलग-अलग देशों में बसी ज़िंदगी की योजना कैसे बनाएँ?',
      /** The founder's own words. The founder is never given a gender in any language. */
      quote: 'मुझे अपने सारे पैसे एक जगह देखने थे, भले ही वे अलग-अलग मुद्राओं में हों। ऐसा कोई टूल नहीं मिला, इसलिए मैंने nidhi की शुरुआत की। मेरे अपने सवालों से ही यहाँ के पाठ बने हैं। ये हमेशा मुफ़्त रहेंगे।',
      signOff: 'प्यार के साथ, प्राग से',
      trustLine: 'पाठों में स्रोत दिए जाते हैं। nidhi पर कोई विज्ञापन नहीं है और आपका डेटा बेचा नहीं जाता।',
    },
    faq: {
      heading: 'बीटा और आम सवाल',
      currencies: {
        q: 'मेरे पैसे अलग-अलग मुद्राओं में हैं। क्या मेरे लिए nidhi काम करेगा?',
        a: 'हाँ। nidhi का प्लानर और मुफ़्त टूल, दोनों कई मुद्राओं में काम करने के लिए बनाए जा रहे हैं। मुफ़्त शुद्ध संपत्ति कैलकुलेटर में आप अभी से बचत और कर्ज़ उनकी मूल मुद्रा में दर्ज कर सकते हैं और शुद्ध संपत्ति अपने ख़र्च की चुनी हुई मुद्रा में देख सकते हैं। इसमें इस्तेमाल होने वाली संदर्भ दरें आपके बैंक की दरों से अलग हो सकती हैं।',
        link: 'कई मुद्राओं वाला शुद्ध संपत्ति कैलकुलेटर आज़माएँ',
      },
      tools: {
        q: 'क्या nidhi को मुफ़्त टूल में दर्ज किए गए मेरे आँकड़े दिखते हैं?',
        a: 'नहीं। हिसाब आपके ब्राउज़र में होता है। आप जिसे लिंक, स्प्रेडशीट या PDF भेजते हैं, उसे आपके आँकड़े दिख सकते हैं।',
      },
      privacy: {
        q: 'इस साइट पर nidhi मेरा कौन सा डेटा इकट्ठा करता है?',
        a: 'कुकी बैनर पर “नहीं” चुनने पर भी nidhi की विश्लेषण सेवा PostHog EU को जानकारी मिलती है, जैसे आप कौन से पन्ने देखते हैं और कौन सी मुद्रा चुनते हैं। मुफ़्त टूल में दर्ज की गई रकम उसे कभी नहीं मिलती। “हाँ” चुनने पर क्लिक भी दर्ज होते हैं और एक ब्राउज़र आईडी आपकी विज़िट को जोड़ती है। न्यूज़लेटर या प्लानर की वेटलिस्ट के लिए साइन अप करने पर nidhi आपका ईमेल पता, साइन अप का पन्ना और समय Google Workspace में सेव करता है। nidhi आपका डेटा नहीं बेचता।',
        link: 'प्राइवेसी का सार पढ़ें',
      },
      planner: {
        q: 'प्लानर में ऐसा क्या दिखेगा जो मुफ़्त कैलकुलेटर में नहीं दिखता?',
        a: 'मुफ़्त कैलकुलेटर आज की शुद्ध संपत्ति और हर मुद्रा में उसका हिस्सा दिखाता है। प्लानर आपकी आय और ख़र्च के आधार पर दिखाएगा कि समय के साथ इसमें क्या बदलाव आ सकता है। मसलन, कम वेतन डालकर देख पाएँगे कि आपकी मान्यताओं के मुताबिक बचत से ख़र्च कब पूरे हो सकते हैं।',
      },
      bank: {
        q: 'क्या मुझे अपना बैंक खाता जोड़ना होगा?',
        a: 'नहीं। आप ख़ुद अपने आँकड़े भरेंगे। प्लानर आपके बैंक से नहीं जुड़ेगा, आपके ख़र्च पर नज़र नहीं रखेगा और आपके लिए निवेश नहीं चुनेगा।',
      },
      afterBeta: {
        q: 'बीटा ख़त्म होने पर क्या होगा?',
        a: 'बीटा टेस्टर्स को प्लानर लॉन्च होने के बाद 12 महीने तक पेड फ़ीचर्स मुफ़्त मिलेंगे। बीटा और उस मुफ़्त साल में कार्ड की ज़रूरत नहीं होगी। फिर आप मुफ़्त प्लान इस्तेमाल कर सकते हैं या छूट वाली क़ीमत पर सदस्यता ले सकते हैं।',
        link: 'बीटा की शर्तें देखें',
      },
      lessons: {
        q: 'अपनी स्थिति के मुताबिक पाठ कैसे ढूँढूँ?',
        a: 'पाठ खोजक में चुनें कि आप क्या समझना चाहते हैं। उस विषय के पाठ और छोटी गाइड दिखाई देंगी। किसी से भी शुरू कर सकते हैं। पाठ अंग्रेज़ी में हैं।',
        link: 'पाठ खोजक खोलें',
      },
      /**
       * Questions and answers. The same text is printed on the page and
       * published as FAQPage structured data, so it is written once here.
       */
      items: [
        {
          q: 'nidhi इस्तेमाल करने में कितना खर्च आता है?',
          a: 'पाठ और कैलकुलेटर मुफ़्त हैं और इनके लिए खाता ज़रूरी नहीं है। पाठ हमेशा मुफ़्त रहेंगे। प्लानर बीटा भी मुफ़्त है। लॉन्च के बाद एक मुफ़्त प्लान और कुछ पेड फ़ीचर्स होंगे। बीटा टेस्टर्स को लॉन्च के बाद 12 महीने तक पेड फ़ीचर्स मुफ़्त मिलेंगे।',
        },
        {
          q: 'क्या यह वित्तीय सलाह है?',
          a: 'नहीं। nidhi पैसे से जुड़ी बातें समझाता है और आपको अपने आँकड़ों के साथ उदाहरण आज़माने देता है। यह लाइसेंस वाला वित्तीय सलाहकार नहीं है। ज़रूरी फ़ैसलों के लिए किसी योग्य पेशेवर से बात करें।',
        },
      ],
    },
    /** The tool cards, keyed by `TOOLS` in src/utils/home/startingPoints.ts. */
    toolCards: {
      netWorth: { question: '“मेरी शुद्ध संपत्ति कितनी है?”', name: 'शुद्ध संपत्ति कैलकुलेटर', desc: 'अपनी संपत्ति से कर्ज़ घटाएँ, भले ही रकम अलग-अलग मुद्राओं में हो।' },
      loanComparison: { question: '“कौन-सा लोन मुझे सस्ता पड़ेगा?”', name: 'लोन की तुलना', desc: 'हर ऑफ़र की किस्तें, फ़ीस और कुल लागत की तुलना करें।' },
      monteCarlo: { question: '“मेरी बचत कब तक चल सकती है?”', name: 'मोंटे कार्लो सिम्युलेटर', desc: 'देखें कि बाज़ार के रिटर्न किस क्रम में मिलते हैं और इसका आपकी बचत पर क्या असर पड़ सकता है।' },
      inflation: { question: '“क्या मेरी तनख़्वाह उतनी ही बढ़ी जितनी क़ीमतें?”', name: 'महँगाई कैलकुलेटर', desc: 'देखें कि महँगाई से आपकी तनख़्वाह की ख़रीदने की ताक़त कैसे बदलती है।' },
      investOrPayOff: { question: '“अगर मैं बचे हुए पैसे से कर्ज़ घटाने के बजाय उसे निवेश करूँ तो?”', name: 'निवेश या कर्ज़ चुकाना', desc: 'महँगाई को हिसाब में लेकर, आगे की एक ही तारीख़ पर दोनों विकल्पों की तुलना करें।' },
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

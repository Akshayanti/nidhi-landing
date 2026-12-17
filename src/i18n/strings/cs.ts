import { toolsCs } from './tools/index.ts';
import { learnCs } from './learn.ts';
import { howToCs } from './howTo.ts';
import type { Dict } from './types.ts';

/**
 * Czech strings. Typed as `Dict`, so a missing or an extra key is a type error
 * and `catalog.test.ts` re-checks the key sets at build time.
 *
 * Addressed with vykání, lowercase *vy*. The vocabulary, the amount format
 * (`10 000 Kč`), the three plural forms and the other rules are fixed by
 * docs/i18n/cs-glossary.md; change a term there first, so the chrome, the path
 * and the tools keep agreeing.
 */
export const cs: Dict = {
  skipToContent: 'Přeskočit na obsah',
  // Czech ends a sentence with the same full stop as English.
  fullStop: '.',
  a11y: {
    breadcrumb: 'Drobečková navigace',
  },

  /**
   * The brand line, "Money, understood", is "Peníze srozumitelně" in Czech. It
   * must read the same wherever it appears: here, the footer tagline and the
   * keys under `home`.
   */
  meta: {
    defaultImageAlt: 'nidhi: peníze srozumitelně. Nástroje pro osobní finance a finanční gramotnost.',
  },

  languagePicker: {
    label: 'Jazyk',
    current: 'aktuální jazyk',
  },

  nav: {
    primaryLabel: 'Hlavní',
    menuLabel: 'Nabídka',
    menuCloseLabel: 'Zavřít nabídku',
    homeLabel: 'úvodní stránka',
    tagline: 'Peníze srozumitelně',
    newTabHint: ' (otevře se na nové kartě)',
    groups: { learn: 'Lekce', tools: 'Nástroje zdarma', about: 'O webu', language: 'Jazyk' },
    buttons: { tools: 'Nástroje zdarma', learn: 'Lekce' },
    items: {
      blog: 'Lekce',
      blogTopics: 'Procházet témata',
      glossary: 'Slovníček pojmů',
      learnEditorial: 'Jak lekce vznikají',
      multiCurrencyNetWorth: 'Kalkulačka čistého jmění',
      loanComparison: 'Srovnání úvěrů',
      monteCarloSimulator: 'Simulátor Monte Carlo',
      inflationCalculator: 'Inflační kalkulačka',
      investOrPayOff: 'Investovat, nebo splatit dluh',
      allTools: 'Všechny nástroje zdarma',
      about: 'O nidhi',
      beliefs: 'Čemu věřím',
      editorialPolicy: 'Redakční zásady',
      changes: 'Co se změnilo',
      contact: 'Kontakt',
      email: 'E-mail',
      instagram: 'Instagram',
      beta: "Beta plánovače",
    },
    // Sentence case in Czech, so the dropdown's tool names match the sheet's.
    // The keys stay because `Dict` requires them.
    menu: {
      multiCurrencyNetWorth: 'Kalkulačka čistého jmění',
      loanComparison: 'Srovnání úvěrů',
      monteCarloSimulator: 'Simulátor Monte Carlo',
      inflationCalculator: 'Inflační kalkulačka',
      investOrPayOff: 'Investovat, nebo splatit dluh',
      allTools: 'Zobrazit všechny nástroje zdarma',
    },
  },

  footer: {
    navLabel: 'Zápatí',
    columns: {
      learn: 'Lekce',
      tools: 'Nástroje zdarma',
      about: 'O webu',
      connect: 'Kontakt',
    },
    links: {
      blog: 'Lekce',
      blogTopics: 'Procházet témata',
      glossary: 'Slovníček pojmů',
      multiCurrencyNetWorth: 'Kalkulačka čistého jmění',
      loanComparison: 'Srovnání úvěrů',
      monteCarloSimulator: 'Simulátor Monte Carlo',
      inflationCalculator: 'Inflační kalkulačka',
      investOrPayOff: 'Investovat, nebo splatit dluh',
      allTools: 'Všechny nástroje zdarma',
      about: 'O nidhi',
      beliefs: 'Čemu věřím',
      volunteers: 'Dobrovolná pomoc',
      beta: "Beta plánovače",
      editorialPolicy: 'Jak lekce vznikají',
      changes: 'Co se změnilo',
      accessibility: 'Přístupnost',
      privacy: 'Soukromí',
      cookieSettings: 'Nastavení cookies',
      thirdParty: 'Licence třetích stran',
    },
    disclaimerShort:
      'nidhi nabízí vzdělávací informace a nástroje, které vám pomohou porozumět vlastním penězům. Nejde o finančního poradce s příslušným oprávněním.',
    disclaimerLong:
      'Obsah a nástroje slouží ke vzdělávání a nejsou odborným finančním, investičním ani daňovým poradenstvím. Minulá výkonnost žádné investice nezaručuje budoucí výsledky.',
    copyright: '© {year} nidhi. Všechna práva vyhrazena.',
  },

  cookie: {
    title: 'Volby cookies',
    textBefore: 'Zobrazení stránek počítáme v každém případě, abychom viděli, co pomáhá. Můžeme zaznamenávat také ',
    textEmphasis: 'kliknutí',
    textAfter: ' a uložit ve vašem prohlížeči ID návštěvníka, které propojí vaše návštěvy, abychom našli nefunkční odkazy a matoucí rozvržení? Žádné reklamy, žádný prodej dat.',
    planner:
      'Vaše odpověď platí i v plánovači na app.nidhi.today, pokud váš prohlížeč neblokuje cookies. Tam souhlas propojí události používání s vaším účtem, abychom viděli, kde se lidé zasekávají. Vaši obrazovku nikdy nenahráváme.',
    privacyLink: 'Podívejte se, co skutečně sbíráme →',
    decline: 'Ne, děkuji',
    accept: 'Ano, souhlasím',
  },

  theme: {
    groupLabel: 'Motiv',
    light: 'Světlý',
    lightTitle: 'Světlý motiv',
    system: 'Systém',
    systemTitle: 'Podle systému',
    dark: 'Tmavý',
    darkTitle: 'Tmavý motiv',
  },

  // The feed is English, and every page names it in English (see `BaseHead`);
  // these values are what a Czech page would show if that ever changed.
  rss: {
    linkTitle: 'nidhi | Lekce o osobních financích',
    feedTitle: 'nidhi: lekce o osobních financích',
    feedDescription:
      'Vzdělávání v osobních financích zdarma: čisté jmění, rozpočet, spoření, investování a správa dluhů. Finanční gramotnost krok za krokem.',
    guidesLinkTitle: 'nidhi | Návody Jak na to',
    guidesFeedTitle: 'nidhi: návody Jak na to',
    guidesFeedDescription:
      'Krátké návody, z nichž každý odpovídá na jednu běžnou otázku o penězích: nejdřív odpověď, pak co si ověřit a odkaz na celou lekci.',
  },

  about: {
    meta: {
      title: 'O nidhi: kdo to píše a proč tomu můžete věřit | nidhi',
      description:
        'Kdo píše nidhi, jaká kvalifikace stojí za texty a jak se každá lekce o osobních financích zkoumá a dokládá zdroji.',
    },
    schema: {
      name: 'O nidhi',
      description:
        'Kdo píše nidhi, proč lze textům věřit a jak se každá lekce zkoumá a dokládá zdroji.',
      organization:
        'Vzdělávání v osobních financích na nidhi.today, založené na praxi a výzkumu, se věnuje čistému jmění, správě peněz ve více měnách a finanční nezávislosti. nidhi staví nástroje, o kterých lekce píší, a\u00a0v každé lekci uvádí zdroje.',
      knowsAbout: {
        personalFinance: 'Osobní finance',
        financialLiteracy: 'Finanční gramotnost',
        netWorthTracking: 'Sledování čistého jmění',
        multiCurrencyFinance: 'Finance ve více měnách',
        financialIndependence: 'Finanční nezávislost',
        moneyManagement: 'Správa peněz',
      },
      breadcrumbHome: 'Domů',
      breadcrumbAbout: 'O nidhi',
    },
    title: 'O nidhi',
    intro:
      'nidhi je jméno pod těmito texty i projekt, ke kterému patří. Stojím za ním já, jméno se ujalo, a když čtete lekce, čtete mě.',
    sections: {
      whoIsWriting: 'Kdo píše',
      whyYouCanTrustIt: 'Proč tomu můžete věřit',
      howPostsAreMade: 'Jak lekce vznikají',
      whatNidhiKnowsAbout: 'Čemu nidhi rozumí',
    },
    body: {
      whoIsWriting:
        'Každá lekce na tomto webu vychází pod jedním jménem: nidhi. Projekt vznikl, protože žádný finanční nástroj nezvládal obyčejný život s penězi ve více než jedné měně, dluhy v jiné a budoucností, která překračuje hranice. Lekce vycházejí ze stejného místa: ze skutečných otázek, na které musím odpovídat i já, a vysvětluji je tak, jak by mi je kdysi měl někdo vysvětlit.',
      whyYouCanTrustIt1:
        'Důvěryhodnost tu vychází z praxe a výzkumu, ne z množství titulů za jménem. nidhi staví nástroje, o kterých lekce píší, takže texty stojí na skutečném počítání, ne na opakování frází. Pokud lekce vychází ze studie nebo datového souboru, uvádí jejich název. Knihy, referenční stránky a\u00a0primární materiály, ze kterých čerpá, jsou u každé lekce uvedeny v\u00a0části „Suggested Reading“ (k dalšímu čtení).',
      sourcesCount:
        'Seznamy doporučené četby u zveřejněných lekcí (počet lekcí: {lessons}) odkazují na různé knihy, studie a referenční stránky. Počet různých zdrojů: {sources}. Zdroje citované jen v textu lekce tu započítané nejsou.',
      correctionsCount: {
        one: 'Každá zveřejněná oprava lekce se tři měsíce ukazuje přímo v lekci a seznam oprav (počet: {count}) najdete v ',
        few: 'Každá zveřejněná oprava lekce se tři měsíce ukazuje přímo v lekci a seznam oprav (počet: {count}) najdete v ',
        other: 'Každá zveřejněná oprava lekce se tři měsíce ukazuje přímo v lekci a seznam oprav (počet: {count}) najdete v ',
        link: 'redakčních zásadách',
        after: '.',
      },
      whyYouCanTrustIt2:
        'Co to není: finanční poradenství s příslušným oprávněním. nidhi vysvětluje, jak peníze fungují, aby rozhodnutí zůstalo na vás. Neřekne vám, který fond koupit, a nikdy to dělat nebude. U rozhodnutí, která závisí na vaší daňové rezidenci, právní situaci nebo toleranci k riziku, je správnou volbou kvalifikovaný odborník. Tato hranice je záměrná a je stejná jako ta, kterou uvádí zápatí každé stránky.',
      howPostsAreMade: {
        before:
          'Každá lekce začíná konkrétní otázkou, kterou rozebírá pomocí skutečných čísel a propočítaných příkladů, a před zveřejněním se ověřuje podle citovaných zdrojů. Nástroje AI pomáhají lekce zkoumat, psát, upravovat a kontrolovat, včetně zpochybňování jejich finančních úvah, a pomáhají stavět web a jeho nástroje zdarma. Výstup AI je koncept, nikdy zdroj: člověk je zapojený v každé fázi a každou lekci před zveřejněním čte a schvaluje. Celý postup, pravidla pro zdroje a způsob oprav najdete na stránce ',
        link: 'redakčních zásad',
        after: '.',
      },
      whatNidhiKnowsAbout: {
        before:
          'Texty se soustředí na čisté jmění a jeho měření, správu peněz ve více měnách, peněžní tok a spoření, dluhy a cestu k finanční nezávislosti. Pokud vás zajímá pohled na svět, který za tím vším stojí, přečtěte si, ',
        link: 'čemu věřím',
        after: '.',
      },
    },
    cta: {
      text: 'Otázky, opravy nebo jen chcete pozdravit?',
      email: 'Napište na hello@nidhi.today',
      instagram: 'Instagram @nidhi.today',
    },
  },

  beliefs: {
    meta: {
      title: 'Čemu věřím: poctivé nástroje pro osobní finance | nidhi',
      description:
        'Čemu při tvorbě nidhi věřím: poctivé nástroje pro osobní finance, vzdělávání ve finanční gramotnosti zdarma, žádné reklamy, žádný prodej dat a lekce zdarma navždy.',
    },
    schema: {
      name: 'Čemu věřím',
      description:
        'Čemu při tvorbě nidhi věřím: poctivé nástroje pro osobní finance, vzdělávání ve finanční gramotnosti zdarma, žádné reklamy, žádný prodej dat.',
      organization: 'Nástroje pro osobní finance a vzdělávání ve finanční gramotnosti.',
      foundingLocation: 'Praha',
      knowsAbout: {
        personalFinance: 'Osobní finance',
        financialLiteracy: 'Finanční gramotnost',
        moneyManagement: 'Správa peněz',
        multiCurrencyFinance: 'Finance ve více měnách',
      },
      breadcrumbHome: 'Domů',
      breadcrumbAbout: 'Čemu věřím',
    },
    title: 'Čemu věřím',
    intro:
      'nidhi vzniklo, protože žádný slušný finanční nástroj neexistoval a mě to naštvalo natolik, že ho teď stavím',
    items: {
      frustration: {
        heading: 'Celé to začalo z frustrace',
        body: 'Chybělo mi něco, co obyčejnému člověku pomůže naplánovat peníze, vidět, kam odcházejí, a rozhodovat se o nich lépe. Nic takového neexistovalo. Tak to stavím.',
      },
      noPlanner: {
        heading: 'Plánování financí by nemělo vyžadovat finančního plánovače',
        body: 'Ať začínáte v první práci, nebo vám do důchodu zbývá pět let, zasloužíte si nástroje a vysvětlení, které dávají smysl. Žádný žargon. Žádné nabídky k dokoupení. Jen přímé odpovědi.',
      },
      accessibility: {
        heading: 'Pro všechny, na které technologie zapomínají',
        body: 'Spousta aplikací pohodlně zapomíná, že nástroje na peníze by měly fungovat, ať máte poruchu barvocitu, používáte čtečku obrazovky, nebo informace vnímáte jinak, třeba kvůli ADHD nebo dyslexii. Jsem queer, neurodivergentní člověk jiné barvy pleti než bílé, takže tenhle luxus mi nikdy nebyl dopřán. Bránit komukoli v porozumění vlastním penězům je prostě laciné.',
      },
      freeForever: {
        heading: 'Lekce jsou zdarma, navždy',
        body: 'Žádný placený přístup, žádné „předplaťte si to nejlepší“. Pokud vám něco z mých textů pomohlo se lépe rozhodnout, i když můj produkt nikdy nepoužijete, přesně o to jde. Napište mi o tom. Takové zprávy mě drží v chodu.',
      },
      rulesOfThumb: {
        heading: 'Nejen orientační pravidla',
        body: 'Orientační pravidlo je výchozí bod, ne odpověď. Kde ho lekce uvádí, vysvětluje také, proč existuje, kde přestává platit a co závisí na vás: na zemi, příjmu, dluzích a na tom, jak daleko dopředu plánujete. Důležitější je porozumět úvaze než se řídit pravidlem, které nikdy nebylo napsané pro váš život.',
      },
      noAds: {
        heading: 'Žádné reklamy, žádný prodej dat, žádné hvězdičky',
        body: 'Nezobrazuji reklamy. Neprodávám vaše data. Nedělám tu děsivou věc, kdy si vyhledáte „rizikové životní pojištění“ a pak na něj týden vidíte reklamy všude. Vaše finance jsou vaše věc. Doslova.',
      },
      madeInPrague: {
        heading: 'Vytvořeno v Praze, šířeno doporučením',
        body: 'Žádné peníze od investorů. Žádný růstový tým. Žádný billboard u dálnice. Pokud je pro vás nidhi užitečné, řekněte o něm někomu. To je moje hlavní marketingová strategie.',
      },
    },
    /**
     * "In practice" notes under the beliefs that make a promise a reader can
     * check: one fixed label, at most two short sentences, then one link to the
     * page that holds the record. They state what is done and its limits, never a
     * guarantee, and carry no date.
     */
    inPractice: {
      label: 'V praxi:',
      noPlanner: {
        text: 'Každá lekce má označenou úroveň, takže můžete začít tam, kde právě jste, a slovníček vysvětluje pojmy, které lekce používají.',
        link: 'Vyhledejte pojem ve slovníčku',
      },
      accessibility: {
        text: 'Při stavbě webu počítám s ovládáním klávesnicí, velikostí textu ve vašem prohlížeči, omezeným pohybem a oběma motivy. Překážky, o kterých vím, ale zůstávají.',
        link: 'Podívejte se, co funguje a co je ještě otevřené',
      },
      freeForever: {
        text: 'Dnes se každá lekce otevře bez účtu a bez platby. Slib je, že to tak zůstane.',
        link: 'Otevřete vzdělávací cestu',
      },
      rulesOfThumb: {
        text: 'Od každé lekce chci, aby řekla, proč pravidlo existuje, o jaké doklady se opírá, kde přestává platit a co závisí na vás.',
        link: 'Přečtěte si, jak lekce vznikají a jak se opravují',
      },
      noAds: {
        text: 'Analytika, která by mohla propojit vaše návštěvy, čeká na váš souhlas, a co napíšete do nástroje, zůstává ve vašem prohlížeči.',
        link: 'Přečtěte si zásady ochrany soukromí a jejich datované změny',
      },
    },
    cta: {
      text: 'Souhlasíte, nebo to vidíte jinak?',
      sub: 'Tak či tak se mi ozvěte, potěší mě to',
      email: 'Napište na hello@nidhi.today',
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
      title: 'Přístupnost: co funguje a co zatím ne | nidhi',
      description:
        'Co nidhi nabízí lidem s klávesnicí, čtečkou obrazovky nebo slabším zrakem, jak se web kontroloval, které překážky zůstávají a jak na další upozornit.',
    },
    schema: {
      name: 'Přístupnost',
      description:
        'Co nidhi nabízí lidem s klávesnicí, čtečkou obrazovky nebo slabším zrakem, jak se web kontroloval, které překážky zůstávají a jak na další upozornit.',
      breadcrumbHome: 'Domů',
      breadcrumbThis: 'Přístupnost',
    },
    title: 'Přístupnost',
    intro:
      'Chci, aby vám nidhi fungovalo, ať stránku čtete, vidíte, slyšíte nebo ovládáte jakkoli. Zatím to tak úplně není. Tahle stránka říká, co dnes funguje, o čem vím, že je rozbité, a jak mi dát vědět o čemkoli, co vám stojí v cestě.',
    sections: {
      works: 'Co dnes funguje',
      reviewed: 'Jak se web kontroloval',
      barriers: 'Překážky, o kterých vím',
      report: 'Dejte mi vědět o překážce',
    },
    works: {
      textSize: 'Text se zvětšuje s velikostí textu nastavenou v prohlížeči a se zvětšením stránky.',
      keyboard: 'Odkazy, tlačítka a pole formulářů jsou navržené tak, aby byly dostupné klávesnicí, prvek, na kterém právě jste, je orámovaný a každá stránka začíná odkazem, který přeskočí na hlavní obsah. Každou výjimku, o\u00a0které vím, uvádí seznam překážek níže.',
      motion: 'Pokud vaše zařízení žádá omezený pohyb, animace a plynulé posouvání se vypnou.',
      theme: 'Web má světlý a tmavý motiv; vyberete ho přepínačem nahoře na stránce, nebo se převezme z vašeho zařízení.',
      charts: 'V nástrojích zdarma se čáry grafu liší vzorem i barvou a grafy se dají číst klávesnicí. Graf zbývající jistiny ve srovnání úvěrů má pod sebou navíc posuvník a\u00a0tlačítka, kterými se dá procházet po letech, aniž byste na graf ukazovali.',
      screenReader: 'V\u00a0nástrojích zdarma uslyší čtečka obrazovky výsledek v\u00a0jedné krátké větě, jakmile přestanete psát, a\u00a0při přechodu na pole i\u00a0nápovědu pod ním.',
      lessons: 'Každá lekce začíná krátkým shrnutím, říká, jak dlouho trvá ji přečíst, a má označenou úroveň, takže se ještě před čtením můžete rozhodnout, co číst.',
      languages: 'Vlastní stránky webu jsou v pěti jazycích. Lekce jsou jen v angličtině.',
    },
    reviewed: {
      scope: 'Poslední úplná kontrola proběhla 10. listopadu 2026. Pokryla 62 stránek v pěti šířkách obrazovky, ve světlém i tmavém motivu a ve všech pěti jazycích, automatickým nástrojem i ručně, v prohlížeči na počítači. Druhé kolo se zaměřilo na dotykové ovládání, pomalé připojení, tisk, režim vysokého kontrastu a e-maily, vždy napodobené v tomto prohlížeči.',
      limits: 'Je to kontrola, ne záruka. Nezahrnovala testování s lidmi s postižením, se čtečkou obrazovky, na skutečném telefonu ani v režimu Windows High Contrast, takže nemůže doložit, že web funguje všem.',
    },
    barriers: {
      intro: 'Tento seznam je aktuální k\u00a03. prosinci 2026. Položka ze seznamu zmizí, když je opravená, a nová přibude, když se o ní dozvím.',
      none: 'Dnes na seznamu žádná není. To znamená, že o\u00a0žádné nevím, ne že web žádnou nemá: pokud vám něco překáží, dejte mi prosím vědět níže.',
    },
    report: {
      before: 'Napište na ',
      between: ', pošlete zprávu účtu ',
      afterInstagram: ' na Instagramu nebo ',
      githubLink: 'založte hlášení ve službě GitHub',
      after: ' a napište, o kterou stránku jde a co se vám nedařilo.',
      diagnosis: 'Diagnózu sdílet nemusíte.',
      setting: 'Pokud by vám pomohlo nějaké nastavení na stránce, napište mi které.',
    },
  },

  editorialPolicy: {
    meta: {
      title: 'Redakční zásady: jak nidhi píše své lekce | nidhi',
      description:
        'Jak nidhi tvoří a ověřuje lekce, jak vybírá zdroje, proč píše pro kteroukoli zemi, jak používá AI, odděluje vzdělávání od poradenství a opravuje chyby.',
    },
    schema: {
      name: 'Redakční zásady',
      description:
        'Jak nidhi tvoří a ověřuje každou lekci, jaká má pravidla pro zdroje, proč jsou lekce psané pro kteroukoli zemi, jak používá nástroje AI, kde je hranice poradenství a jak se řeší opravy.',
      breadcrumbHome: 'Domů',
      breadcrumbThis: 'Redakční zásady',
    },
    title: 'Redakční zásady',
    intro:
      'Texty o penězích by se měly dát snadno ověřit a měly by otevřeně přiznávat své meze. Tato stránka vysvětluje, jak každá lekce na webu nidhi vzniká, z jakých zdrojů čerpá, jak se ověřuje a opravuje, jak se při tom používají nástroje AI a kde vede hranice mezi vzděláváním a poradenstvím.',
    sections: {
      howALessonIsBuilt: 'Jak lekce vzniká',
      anyCountry: 'Psáno pro kteroukoli zemi',
      sourcesAndFigures: 'Zdroje a čísla',
      ai: 'Jak se používá AI',
      advice: 'Vzdělávání, ne poradenství',
      corrections: 'Opravy',
      whoIsBehind: 'Kdo za tím stojí',
    },
    body: {
      builtIntro:
        'Každá lekce začíná otázkou, kterou by položil skutečný člověk, a prochází ji se skutečnými čísly. Mnoho čtenářů s penězi teprve začíná a sebejistá věta může znít jako pokyn, proto lekce vysvětlují, místo aby říkaly, co dělat. Každá myšlenka, orientační pravidlo nebo běžná praxe prochází stejnými pěti kroky:',
      builtSteps: {
        idea: {
          lead: 'Myšlenka',
          rest: ': jednoduchými slovy, s odbornými výrazy vysvětlenými při prvním výskytu.',
        },
        why: {
          lead: 'Proč ji lidé používají',
          rest: ': jaký problém řeší a proč se ujala.',
        },
        evidence: {
          lead: 'Doklady',
          rest: ', citované, i s jejich mezemi: data z které země, z kterých let a co vynechávají.',
        },
        breaks: {
          lead: 'Kde přestává platit',
          rest: ': situace, pro které nevznikla.',
        },
        depends: {
          lead: 'Co závisí na vás',
          rest: ': země, jak stálý je váš příjem, kolik máte času, dluhy a daně.',
        },
      },
      builtOutro:
        'Orientační pravidlo je výchozí bod, ne odpověď, proto lekce popisují, co dělá mnoho lidí, a vyhýbají se slovům „vždy“ a „nikdy“, pokud je doklady neunesou. Před zveřejněním se každá lekce čte znovu kvůli dvěma věcem: zda jsou její tvrzení podložená a zda ji bez slovníku pochopí i někdo, kdo začíná. Pokud něco proklouzne, podívejte se níže do části Opravy.',
      anyCountry:
        'Lekce jsou psané pro čtenáře kdekoli, ne pro jednu zemi. Myšlenky, které učí, například čisté jmění, diverzifikace nebo to, jak inflace ukrajuje z úspor, fungují všude stejně. Pravidla kolem nich ne: daně, důchodové a daňově zvýhodněné účty, státní důchody a dávky, úvěrové skóre, pojištění vkladů a spotřebitelské právo se liší země od země a někdy i uvnitř jedné země. Lekce vysvětlují obecnou myšlenku záměrně. Kde něco na takových pravidlech závisí, řeknou to, a poznámka „Where to check locally“ (kde si to ověřit u vás) na konci lekce jmenuje obvyklá místa, kde si je ověřit tam, kde žijete, například finanční úřad, regulátora finančního trhu nebo kvalifikovaného místního poradce. Příklady bývají v eurech; je to volba měny, ne znamení, že jde o evropské pravidlo. Kde doklady pocházejí z dat jedné země, například z historie amerického akciového trhu, lekce to také řekne, spolu s tím, co vám tato data nemusejí říct o jiných trzích.',
      sourcesAndFigures:
        'Tvrzení stojí na primárních a důvěryhodných sekundárních zdrojích: na uznávaných knihách, referenčních materiálech a veřejných datech. Kde lekce čerpá z konkrétních zdrojů, jsou uvedené přímo u ní v části „Suggested Reading“ (k dalšímu čtení), aby šlo stopu sledovat, místo věřit mi na slovo. U\u00a0čísel, podle kterých by se čtenář mohl rozhodovat, je uvedeno, odkud pocházejí a\u00a0co zahrnují, a\u00a0lekce se porovnávají mezi sebou, aby stejná veličina měla všude stejnou hodnotu. Orientační pravidla, která nemají jeden konkrétní zdroj, jsou označená jako orientační pravidla. Pokud najdete číslo bez zdroje i\u00a0bez takového označení nebo dvě lekce, které si odporují, podívejte se níže do části „Opravy“. Propočítané příklady používají realistická čísla, a kde je číslo ukázkové, ne prognóza, lekce to řekne. Směnné kurzy v nástrojích zdarma jsou referenční kurzy centrálních bank a dalších oficiálních zdrojů, s datem na obrazovce.',
      aiUsed1:
        'nidhi při své práci používá nástroje AI, včetně Claude od společnosti Anthropic a dalších agentů AI. Pomáhají zkoumat, psát a upravovat lekce; kontrolovat lekce podle této stránky; zpochybňovat finanční úvahy v lekci nebo nástroji z pohledu zkušeného poradce; a stavět web a jeho nástroje zdarma. Jednotliví agenti AI jsou záměrně nasazeni na kontrolu práce ostatních, aby zachytili to, co některý z nich přehlédne.',
      aiUsed2: {
        before:
          'Výstup AI je koncept, nikdy zdroj. Člověk je zapojený v každé fázi a každou lekci před zveřejněním čte a schvaluje. Model AI, který má uvažovat jako finanční poradce, je kontrolou úvahy, ne radou od odborníka s příslušným oprávněním. Web sám neposílá nic z toho, co napíšete nebo uděláte, žádné službě AI; co web sbírá, popisují ',
        link: 'zásady ochrany soukromí',
        after: '.',
      },
      advice:
        'nidhi není finanční poradce s příslušným oprávněním a nic na tomto webu není osobní finanční, investiční ani daňové poradenství. Lekce nedoporučují konkrétní produkty, fondy ani cenné papíry. Minulá výkonnost žádné investice nezaručuje budoucí výsledky. U rozhodnutí, která závisí na vaší daňové rezidenci, právní situaci nebo toleranci k riziku, může tyto myšlenky na vaši situaci uplatnit kvalifikovaný odborník.',
      corrections: {
        before:
          'Pokud je něco špatně, chci to opravit. Když narazíte na chybu, zastaralé číslo nebo tvrzení, které už neplatí, napište na ',
        after:
          '. Podstatné opravy se provádějí přímo v lekci a promítnou se do jejího data „Updated“ (aktualizováno), aby byla změna vidět, místo aby se tiše vyměnila. Drobnosti, jako jsou překlepy, se opravují bez změny data.',
      },
      correctionsList:
        'Když opravuji něco, co by mohlo změnit, jak věcem rozumíte nebo jak se rozhodnete, poznamenám to na tři měsíce v lekci a natrvalo to uvedu i tady. Překlepy opravuji potichu.',
      whoIsBehind: {
        before: 'Kdo nidhi píše a jaká zkušenost za texty stojí, najdete na ',
        aboutLink: 'stránce O nidhi',
        middle: '. Pohled na svět, který určuje, co se rozhoduji stavět a zveřejňovat, popisuje stránka ',
        beliefsLink: 'Čemu věřím',
        after: '.',
      },
    },
  },

  /**
   * The volunteers page (/volunteers/), the call for translators. Language names
   * are not here: they are names, in their own script, from LOCALE_META and the
   * page's list of upcoming editions.
   */
  volunteers: {
    meta: {
      title: 'Pomozte s překladem nidhi: dobrovolná pomoc | nidhi',
      description:
        'Ovládáte španělštinu, češtinu, maráthštinu nebo připravovaný jazyk jako rodný nebo skoro stejně dobře? Pomozte zpřesnit slova nidhi a přeložit lekce.',
    },
    title: 'Pomozte s překladem nidhi',
    lead:
      'nidhi si můžete přečíst v pěti jazycích a překlady vznikly s pomocí AI. Hledám lidi, kteří daný jazyk ovládají jako rodný nebo skoro stejně dobře, aby slova zněla jasně, přirozeně a přesně, a kteří pomohou s překladem lekcí, které jsou zatím jen v angličtině. Znalost financí je velké plus.',
    nowHeading: 'Pomoc potřebuji teď',
    nowNote: 'Pro hindštinu pomoc už mám.',
    cta: 'Otevřít formulář',
    note: { before: 'Formulář je v angličtině a otevře se v Google Forms. Co sbírá a jak dlouho se to uchovává: ', link: 'zásady ochrany soukromí', after: '.' },
    nextHeading: 'Připravované jazyky',
    nextNote:
      'Ovládáte některý z nich? Nechte na stejném formuláři kontakt a ozvu se, až práce na vašem jazyce začne.',
    doHeading: 'S čím pomůžete',
    do: {
      review: 'Projdete stránky a nástroje webu ve svém jazyce.',
      words: 'Upozorníte na slova, která zní neobratně, nejasně nebo nepřesně.',
      lessons: 'Pomůžete s překladem lekcí, aby se mohly začít objevovat ve vašem jazyce.',
    },
    getHeading: 'Co získáte',
    get: {
      say: { lead: 'Vliv na slova:', rest: ' pomůžete rozhodnout, jak nidhi vysvětluje peníze ve vašem jazyce.' },
      credit: {
        lead: 'Uvedení na webu, pokud chcete:',
        rest: ' vyberete si jméno, které se na webu zobrazí. Za jeden jazyk může být uvedeno více lidí a kdykoli můžete požádat o odstranění.',
      },
      beta: {
        lead: "Pozvánka do bety plánovače, pokud chcete:",
        rest: " samostatná, nepovinná volba ve formuláři. Když si založíte účet, dokud je beta otevřená, máte stejně jako všichni v betě placené funkce 12 měsíců po spuštění zdarma. ",
        link: "Jak beta funguje",
        after: ".",
      },
      brag: { lead: 'Důvod k hrdosti:', rest: ' někdo si díky vám může číst o penězích ve svém jazyce.' },
    },
  },
  beta: {
    meta: {
      title: "Beta osobního finančního plánovače zdarma | nidhi",
      description: "Beta plánovače nidhi je zdarma a\u00a0jen na pozvánku z\u00a0čekací listiny. Účastníci bety mají placené funkce zdarma 12 měsíců po spuštění plánovače.",
    },
    title: "Beta plánovače",
    lead: "Stavím plánovač pro každodenní život. Na jednom místě ukazuje, co vlastníte, dlužíte, vyděláváte a\u00a0očekáváte, že utratíte, a\u00a0promítá to do budoucnosti s\u00a0viditelnými předpoklady.",
    opens: "Beta je zdarma. Otevřít se má v\u00a0prvním čtvrtletí\u00a02027. Přístup se může otevírat i\u00a0dřív, postupně. Datum spuštění plánovače zatím není stanovené.",
    inHeading: "Co plánovač umí",
    in: {
      netWorth: "Vaše čisté jmění dnes, v měnách, které si zvolíte, a kolik z něj je v každé měně, kterou držíte. Pak výhled na roky dopředu, s předpoklady na očích.",
      stop: "Rok, kdy by úspory mohly pokrýt vaše výdaje při předpokladech, které zadáte.",
      whatIf: "Co když budete spořit víc, dostanete nižší plat, inflace vzroste nebo výnosy klesnou. A velké plány: co se vším ostatním udělá vlastní bydlení za pět let, školné nebo svatba.",
      not: "Co plánovač není: aplikace na rozpočet ani poradce. Čísla zadáváte vy; nepřipojuje se k vaší bance, nesleduje vaše výdaje a nevybírá investice.",
    },
    language: "Beta se nejdřív otevře v\u00a0angličtině. Další jazyky přibudou postupně, jeden po druhém.",
    getHeading: "Co vám přinese účast v\u00a0betě",
    get: {
      during: { heading: "Během bety", text: "Placené funkce jsou zdarma." },
      freeYear: { heading: "Prvních 12 měsíců po spuštění plánovače", text: "Placené funkce zůstanou zdarma. To je váš rok zdarma." },
      after: { heading: "Po vašem roce zdarma", text: "Volba je na vás: ponechat si placené funkce za zakladatelskou cenu, nebo přejít na bezplatný tarif." },
      noCard: "Během bety ani ve vašem roce zdarma se karta nevyžaduje. Nic se neúčtuje, dokud si nezvolíte předplatné.",
    },
    doesHeading: "Co plánovač umí",
    currencies: "Můžete používat jednu měnu i\u00a0více měn.",
    does: {
      today: { lead: "Vaše čisté jmění dnes.", text: "Je to hodnota vašeho majetku po odečtení dluhů, v\u00a0měnách, které si zvolíte. Uvidíte také, kolik z\u00a0něj je v\u00a0každé měně, kterou držíte." },
      years: { lead: "Roky dopředu.", text: "Výhled vašeho čistého jmění s\u00a0předpoklady na očích." },
      stop: { lead: "Kdy by úspory mohly pokrýt vaše výdaje.", text: "Rok, kdy by se to mohlo stát při předpokladech, které zadáte." },
      whatIf: { lead: "Co když...", text: "budete spořit víc, dostanete nižší plat, inflace vzroste nebo výnosy klesnou?" },
      plans: { lead: "Velké plány.", text: "Co se vším ostatním udělá vlastní bydlení za pět let, školné nebo svatba." },
    },
    notHeading: "Co plánovač nedělá",
    not: "Není to aplikace na rozpočet ani poradce. Čísla zadáváte vy. Nepřipojuje se k\u00a0vaší bance, nesleduje vaše výdaje a\u00a0nevybírá investice.",
    endHeading: "Až váš rok zdarma skončí",
    end: {
      remind: "Jakmile budete mít účet, připomenu vám to 30 dní, 14 dní a\u00a01 den před koncem vašeho roku zdarma, v\u00a0plánovači i\u00a0e-mailem. Pak máte dvě možnosti.",
      keepHeading: "Ponechat si placené funkce",
      keep: "Díky účasti v\u00a0betě si můžete pořídit předplatné za zakladatelskou cenu. Účtuje se ročně. Zvolit si ji můžete až do 30 dnů po skončení vašeho roku zdarma. Zůstane stejná po celou dobu, kdy budete mít předplatné.",
      cancel: "Pokud předplatné později zrušíte, zakladatelská cena končí. Návrat je za běžnou cenu.",
      freeHeading: "Přejít na bezplatný tarif",
      free: "Vaše data zůstanou a\u00a0můžete je kdykoli exportovat.",
    },
    undecidedHeading: "Zatím nerozhodnuto",
    undecided: "Ceny ani datum spuštění zatím nejsou stanovené. Oznámím je před spuštěním plánovače.",
    whyHeading: "Proč se zapojit",
    why: {
      early: "Uvidíte plánovač dřív, než se otevře všem.",
      shape: "To, co mi řeknete, ovlivní, čím se stane.",
      whole: "Nástroje zdarma odpovídají vždy na jednu otázku. Plánovač vzniká proto, aby držel celý obraz pohromadě a\u00a0šlo rozhodnutí porovnat dřív, než je uděláte.",
    },
    howHeading: "Jak se do bety dostat",
    invite: "Beta je jen na pozvánku. Pozvánky se rozesílají postupně, takže si účet nemůže hned založit každý.",
    how: {
      join: "Zapište se na čekací listinu níže.",
      email: "Dokud jste na čekací listině, dostanete jeden e-mail, až se vám otevře přístup. Ten e-mail je vaše pozvánka.",
      account: "Založte si účet, dokud je beta otevřená. Kdo to udělá, je součástí bety.",
      use: "Používejte plánovač a\u00a0napište mi, co v\u00a0něm chybí.",
    },
  },
  changes: {
    meta: {
      title: 'Co se změnilo: drobné novinky na nidhi | nidhi',
      description:
        'Co se na nidhi změnilo a kdy: nové stránky, opravy a drobná vylepšení, od nejnovějších, ve všech jazycích.',
    },
    title: 'Co se změnilo',
    intro:
      'Drobné změny, které na tomto webu dělám, tak jak vycházejí, od nejnovějších. Žádný plán ani odpočet, jen to, co se opravdu změnilo. Nové lekce najdete na vzdělávací cestě; tahle stránka je pro všechno kolem nich.',
    feedTitle: 'Co se změnilo na nidhi',
    followRss: 'Sledujte tyto změny přes RSS',
    countOne: '{count} změna',
    countFew: '{count} změny',
    countOther: '{count} změn',
  },

  freeHub: {
    cta: 'Otevřít nástroj',
    meta: {
      title: 'Nástroje a kalkulačky pro osobní finance zdarma | nidhi',
      description:
        'Kalkulačky zdarma: čisté jmění v jedné či více měnách, úvěry, inflace, důchod, investice, nebo splacení dluhu. Bez registrace; co napíšete, zůstává v prohlížeči.',
    },
    schema: {
      breadcrumbHome: 'Domů',
      breadcrumbThis: 'Nástroje zdarma',
      itemListName: 'Nástroje nidhi pro osobní finance zdarma',
      collectionName: 'Nástroje pro osobní finance zdarma',
    },
    breadcrumb: {
      home: 'Domů',
      this: 'Nástroje zdarma',
    },
    title: 'Nástroje pro osobní finance zdarma, které běží ve vašem prohlížeči.',
    lead: 'Nepotřebujete registraci ani účet. Každá kalkulačka níže běží celá ve vašem prohlížeči, takže co napíšete, zůstává ve vašem zařízení. Kde je potřeba převod měn, používají nástroje nejnovější oficiální směnné kurzy.',
    planner: { text: "Každý nástroj odpovídá na jednu otázku. Plánovač vzniká proto, aby držel celý obraz pohromadě. Kdo se zapojí do bety, má jeho placené funkce 12 měsíců po spuštění zdarma.", link: "Jak funguje beta plánovače" },
    tools: {
      multiCurrencyNetWorth: {
        kicker: 'Jedna měna i více',
        title: 'Kalkulačka čistého jmění',
        desc: 'Zadejte, co vlastníte a co dlužíte, a uvidíte své čisté jmění. Funguje v jedné měně i napříč 38 měnami, s nejnovějšími oficiálními kurzy, a pokud jich držíte víc, ukáže, kolik máte v měnách, ve kterých neutrácíte.',
      },
      loanComparison: {
        kicker: 'Rozhodování o půjčkách',
        title: 'Srovnání úvěrů',
        desc: 'Porovnejte dvě až pět nabídek úvěru vedle sebe. APR (roční procentní sazba), celkové náklady úvěru, scénáře refinancování a splátkový kalendář pro každou nabídku, bez tabulky.',
      },
      monteCarlo: {
        kicker: 'Projekce a důchod',
        title: 'Simulátor Monte Carlo',
        desc: 'Promítněte své úspory do budoucnosti v tisících simulací s výnosy z dlouhodobé historie světových trhů. Uvidíte nízký, mediánový a vysoký výsledek a jak často peníze vydrží, až z nich budete žít.',
      },
      inflation: {
        kicker: 'Ceny v čase',
        title: 'Inflační kalkulačka',
        desc: 'Ceny obvykle každý rok trochu rostou a časem se to sčítá. Podívejte se, co by se za vaše peníze dalo koupit později při zvolené míře inflace, kolik mohou věci stát, jakou hodnotu má dnes dřívější částka a zda vaše zvýšení platu drží krok. U částek z minulosti může použít skutečnou roční inflaci vaší země od Světové banky, pro většinu zemí.',
      },
      investOrPayOff: {
        kicker: 'Dluh, nebo investice',
        title: 'Investovat, nebo splatit dluh',
        desc:
          'Porovná předčasné splacení dluhu s investováním stejné částky každý měsíc, ke stejnému datu a očištěně o inflaci ve vaší zemi. Rozpětí výsledků podle historie světových akcií, ne jeden předpokládaný výnos.',
      },
    },
    how: {
      title: 'Jak tyto nástroje fungují',
      browser: {
        strong: 'Veškeré výpočty probíhají ve vašem prohlížeči.',
        rest: ' Čísla, která zadáte, hodnoty, které nahrajete, i všechny výsledky zůstávají ve vašem zařízení. Neposílají se nidhi ani nikomu třetímu.',
      },
      rates: {
        strong: 'Oficiální směnné kurzy tam, kde jsou potřeba.',
        before: ' Když nástroj potřebuje převod měn, váš prohlížeč stáhne referenční kurzy z API ',
        after: ' (bezplatné otevřené služby, která spojuje směnné kurzy zveřejňované centrálními bankami a dalšími oficiálními zdroji). Požadavek obsahuje jen zvolenou měnu vašich výdajů, ne údaje o vašem majetku.',
      },
      noSignup: {
        strong: 'Bez registrace, bez účtu, bez e-mailu.',
        rest: ' Nástroje můžete používat přímo na stránce. Při práci s nástrojem se do adresy stránky nic nezapisuje. Volitelný odkaz ke sdílení nese vaše údaje za znakem #, v části adresy, kterou prohlížeče nikdy neposílají na server, takže je na vás, zda a s kým sdílet.',
      },
      education: {
        strong: 'Vzdělávání, ne poradenství.',
        rest: ' Každý nástroj ukazuje výpočet za odpovědí i předpoklady, se kterými pracuje, aby šlo stejnou logiku použít na vaši situaci. U rozhodnutí, na kterých záleží, se poraďte s kvalifikovaným odborníkem.',
      },
    },
    footer: {
      before: 'Chcete delší úvahy, ze kterých tyto nástroje vycházejí? Přečtěte si ',
      blogLink: 'vzdělávací cestu nidhi',
      middle: ', osnovu, ze které vycházejí, nebo zjistěte, ',
      beliefsLink: 'čemu věřím v otázkách peněz a plánování',
      after: '.',
    },
  },

  privacy: {
    meta: {
      title: 'Zásady ochrany soukromí: jak nidhi zachází s vašimi daty | nidhi',
      description:
        'Zásady ochrany soukromí nidhi.today srozumitelně: co sbíráme, proč, kde to je uložené a jak se toho zbavit.',
    },
    schema: {
      name: 'Zásady ochrany soukromí: jak nidhi zachází s vašimi daty',
      description:
        'Zásady ochrany soukromí nidhi.today srozumitelně: co sbíráme, proč, kde to je uložené a jak se toho zbavit.',
      breadcrumbHome: 'Domů',
      breadcrumbThis: 'Soukromí',
    },
    title: 'Soukromí, upřímně',
    intro:
      'Krátce: sbíráme co nejméně, nic neprodáváme a to, co o vás máme, si můžete nechat kdykoli smazat. Plánovač ještě neběží. To, co tyto zásady říkají o tom, jak nakládá s údaji, bude platit, až poběží.',
    updatedLabel: 'Naposledy upraveno: ',
    updatedLink: 'podívejte se, co se změnilo',
    englishIsAuthoritative:
      'Tyto zásady jsou napsané v angličtině a rozhodující je anglická verze. Překlad je tu proto, aby se daly číst ve vašem jazyce.',
    sections: {
      collect: 'Co sbíráme a kdy',
      why: 'Proč to sbíráme',
      whereItLives: 'Kde to je uložené',
      whatWeDontDo: 'Co neděláme',
      retention: 'Jak dlouho to uchováváme',
      rights: 'Vaše práva',
      children: 'Děti',
      whoWeAre: 'Kdo jsme',
    },

    lead: {
      always: 'Vždy, aby web fungoval a zlepšoval se:',
      withConsent: 'Jen pokud na cookie liště kliknete na „Ano, souhlasím“:',
      newsletter: 'Pokud se přihlásíte k odběru newsletteru blogu:',
      waitlist: 'Pokud se zapíšete na čekací listinu plánovače:',
      volunteers: 'Pokud nám nabídnete pomoc s překladem webu:',
      planner: 'V plánovači na app.nidhi.today:',
      consentChoice: 'Vaše odpověď na cookie liště:',
      browserOnly: 'Uloženo jen ve vašem prohlížeči, nikdy se nám neposílá:',
    },

    collect: {
      pageviews: {
        before: 'Události zobrazení a opuštění stránky, přes ',
        link: 'PostHog Cloud EU',
        after:
          '. Patří sem navštívená adresa URL, adresa URL, ze které návštěva přišla, přibližná poloha na úrovni země (odvozená z vaší IP adresy, kterou PostHog potom zahodí) a váš prohlížeč, operační systém a velikost zobrazovací oblasti. Žádné jméno, žádný e-mail, žádný účet. Události stránky, na které jste, spojuje náhodné ID; dokud na cookie liště nedáte souhlas, platí jen pro tuto stránku a nikdy se neukládá ve vašem prohlížeči, takže vaše návštěvy nejsou propojené. Totéž platí pro události nástrojů níže. Dva druhy stránek je neodesílají: krátké odkazy, které vás přesměrují na jinou stránku (zobrazení odešle až stránka, na kterou vedou), a neveřejná interní stránka pro tvorbu QR kódů, na kterou nikde nevede odkaz; nespouští žádnou webovou analytiku a kódy vytváří přímo v zařízení.',
      },
      freeTools: {
        before:
          'Události interakce na stránkách nástrojů zdarma. V kalkulačce pro srovnání úvěrů: kterou měnu zvolíte; zda u nabídky přepnete mezi výpočtem doby splatnosti a výpočtem měsíční splátky nebo mezi pevnou a proměnlivou sazbou; že přidáte nebo odeberete nabídku (s tím, kolik jich je a o kterou pozici jde, A až E, nikdy její název); kterou záložku výsledků otevřete a kterou nabídku tam zvolíte nebo u které otevřete podrobnosti; že změníte časový horizont nebo některé nastavení refinancování (které nastavení, nikdy jeho hodnotu); že některé pole zůstalo neplatné (u kolika nabídek, na které pozici a o jaký druh problému jde); zda otevřete dialog pro sdílení, zkopírujete odkaz ke sdílení nebo otevřete sdílené zobrazení (s tím, kolik nabídek obsahuje, a se zdrojem kampaně); a zda formulář vrátíte do výchozího stavu. ',
        strong: 'Finanční hodnoty, které zadáte, se nikdy neposílají',
        after:
          ': ani výše úvěru, ani úroková sazba, ani poplatky, ani název poskytovatele. Celý smysl kalkulačky je v tom, že se výpočet provádí ve vašem prohlížeči.',
      },
      toolAddresses:
        'U žádného nástroje zdarma adresa stránky nenese to, co zadáte, takže to nemůže nést ani adresa URL, kterou zaznamenává webová analytika. Nástroje vaše údaje při používání do adresy nezapisují. Odkaz ke sdílení je nese za znakem #, v části adresy, kterou prohlížeče nikdy neposílají na server, a stránka je z adresního řádku přesune dřív, než se spustí webová analytika. Jako pojistka skript webové analytiky před odesláním jakékoli události odstraní z adresy každého nástroje zdarma vše kromě parametrů kampaní (utm_source a podobně).',
      toolExports:
        'Každý nástroj zdarma umí stáhnout tabulku s výsledky nebo vytvořit zprávu v PDF: krátké shrnutí výsledků, které tiskový dialog vašeho prohlížeče vytiskne nebo uloží jako PDF. Obojí vzniká ve vašem prohlížeči a nikdy se nikam nenahrává. Soubor nebo výtisk obsahuje zadané hodnoty a po uložení je mimo náš dosah (vaše složka stažených souborů, synchronizované složky, zálohy, jiné aplikace), takže ho nemůžeme vidět ani smazat. Prohlížeč může do záhlaví nebo zápatí výtisku přidat adresu stránky a datum; v tiskovém dialogu to můžete vypnout. Použití kterékoli z obou možností odešle jednu událost, která říká jen to, o kterou z nich šlo.',
      netWorth: {
        before:
          'Události interakce v kalkulačce čistého jmění: kterou měnu výdajů zvolíte; že přidáte nebo odeberete řádek nebo nahrajete či stáhnete soubor CSV (s počtem řádků; u souboru, který se nepodařilo přečíst celý, kolik řádků selhalo a jaký druh problému měl první z nich); že se nepodařilo načíst kurzy (s měnou výdajů a jedním z několika pevných důvodů) a zda to zkusíte znovu; zda otevřete dialog pro sdílení, jaký druh odkazu zkopírujete (s částkami, nebo bez nich) a zda otevřete sdílené zobrazení (s jeho druhem, počtem měn, které obsahuje, a zdrojem kampaně); a zda formulář vrátíte do výchozího stavu. ',
        strong: 'Názvy, částky a součty, které zadáte, se nikdy neposílají.',
      },
      monteCarlo: {
        before:
          'Události interakce v simulátoru Monte Carlo: kterou měnu zvolíte, jaký předpoklad výnosu a počet simulovaných trajektorií vyberete, zda zapnete nebo vypnete výběry, zda otevřete tabulku výsledků, zda zkopírujete odkaz ke sdílení a zda formulář vrátíte do výchozího stavu. ',
        strong: 'Částky, roky, poplatky a poměr, které zadáte, se nikdy neposílají.',
      },
      inflation: {
        before:
          'Události interakce v inflační kalkulačce: kterou otázku zvolíte (kupní síla později, cena později, z minulosti do dneška, drží krok), kterou měnu a historii které země vyberete, zda jako sazbu použijete průměr země, zda zkopírujete odkaz ke sdílení a zda formulář vrátíte do výchozího stavu. Výběr země načte její historii přímo z nidhi.today, nikdy ze Světové banky. ',
        strong: 'Částky, sazby a roky, které zadáte, se nikdy neposílají.',
      },
      investOrPayOff: {
        before:
          'Události interakce v kalkulačce investovat, nebo splatit dluh: že se zobrazilo srovnání, zda zkopírujete odkaz ke sdílení, zda exportujete tabulku nebo PDF, zda formulář vynulujete a zda otevřete sdílené zobrazení, včetně zdroje kampaně. Na rozdíl od ostatních nástrojů žádná z nich nenese vaši volbu: ani zemi, ani měnu, ani nastavení výnosu, ani datum srovnání. Pokud přijmete cookie lištu, kliknutí uvnitř formuláře kalkulačky se nezaznamenávají a teplotní mapy jsou na té stránce pozastavené. Výběr země načte její historii inflace přímo z nidhi.today, nikdy ze Světové banky. ',
        strong: 'Dluh, splátky, sazby, částky, poplatky a daně, které zadáte, se nikdy neposílají.',
      },
      campaigns: {
        before: 'Parametry kampaní (',
        middle: ', ',
        after: ' atd.), pokud návštěva přišla z odkazu, který jsme označili my nebo někdo jiný.',
      },
      lessonShare:
        'Sdílení nebo uložení lekce: systémová nabídka sdílení se otevře, jen když klepnete na Share, a odkaz s názvem dostane aplikace, kterou si vyberete. Odkazy na WhatsApp a e-mail se s těmito službami spojí, jen když na ně klepnete. Odkaz sdílený nebo zkopírovaný těmito tlačítky nese parametry kampaní, které říkají jen to, že byl sdílen a jak, nic o vás, a když ho někdo otevře, jeho událost zobrazení stránky je obsahuje. Save as PDF používá okno tisku vašeho prohlížeče ve vašem zařízení a nic nenahrává. Aby stránka v prohlížeči aplikace, který neumí tisknout, mohla vysvětlit další postup, přečte ve vašem zařízení název prohlížeče a výsledek nikam neposílá.',
      consentClicks:
        'Teplotní mapy kliknutí a automaticky zachycené události: v podstatě na které prvky stránky se kliká, včetně kliknutí na věci, které nereagují („mrtvá kliknutí“). Pomáhá nám to najít nefunkční odkazy a matoucí rozvržení. Měření rychlosti stránek ani chyby prohlížeče nezaznamenáváme vůbec. Kliknutí je popsáno jen štítkem, který prvku dává web (jeho data-attr), druhem prvku a jeho pozicí na stránce: nikdy jeho textem, štítkem pro přístupnost ani jiným atributem, který by mohl obsahovat to, co zadáte.',
      consentVisitorId:
        'Náhodné ID návštěvníka, které PostHog ukládá ve vašem prohlížeči (localStorage), aby propojil vaše návštěvy. Neobsahuje jméno ani e-mail, ale protože propojuje vaše návštěvy v čase, odliší váš prohlížeč od ostatních. Proto je pseudonymní, ne anonymní, a čeká na váš souhlas. Když později souhlas odmítnete, smaže se; potom ID platí jen pro stránku, na které právě jste, takže pozdější události se s dřívějšími nepropojí.',
      planner: {
        anonymous:
          'Dokud na cookie liště nedáte souhlas: zobrazení stránek a události používání, například kterou obrazovku otevřete nebo že přidáte účet, spustíte projekci nebo uložíte scénář „co kdyby“. Tyto události zaznamenávají částky jen jako hrubá rozpětí. Neobsahují jméno, e-mail ani ID účtu a každé ID účtu nebo položky v adrese stránky se před odesláním nahradí. Kvůli nim se ve vašem prohlížeči nic neukládá.',
        consented:
          'Jen pokud souhlasíte: tytéž události, propojené s kódem vytvořeným z vašeho účtu, abychom viděli, kde se jeden člověk napříč návštěvami zasekává. Kód neobsahuje vaše jméno, e-mail ani ID účtu a nedá se na ně převést zpět, ale když nás požádáte o dohledání nebo smazání vašich událostí, dokážeme ho s vaším účtem spárovat. PostHog pak ve vašem prohlížeči ukládá náhodné ID návštěvníka, aby propojil vaše návštěvy.',
      },
      consentChoice: {
        before: 'Od 6. listopadu 2026 se ukládá do cookie (',
        after:
          ') pro nidhi.today a jeho subdomény, mezi které patří i plánovač, na jeden rok, takže jedna odpověď platí pro oba weby. Obsahuje jen „accepted“ nebo „declined“ a váš prohlížeč ji posílá s každým požadavkem na oba weby.',
        older:
          'Volba provedená před tímto datem zůstává v localStorage vašeho prohlížeče pod stejným názvem a platí jen na tomto webu; plánovač se zeptá sám. Jakmile tento web uvidí sdílenou odpověď, starší kopie se smaže, takže se sem nemůže vrátit. Pokud váš prohlížeč blokuje cookies, uloží se vaše odpověď místo toho do localStorage tohoto webu, platí jen na tomto webu a vydrží, dokud nesmažete data prohlížeče.',
      },
    },

    newsletter: {
      email: 'Vaše e-mailová adresa.',
      page: 'Stránka, ze které přihlášení proběhlo (abychom věděli, zda vás přivedl přehled lekcí, nebo konkrétní lekce či návod).',
      timestamps: 'Datum a čas přihlášení, potvrzení a (pokud k tomu dojde) odhlášení.',
      status: 'Stav vašeho odběru: čekající na potvrzení, potvrzený nebo odhlášený.',
      analytics:
        'Vlastní události newsletteru (přihlášení, potvrzení nebo odhlášení) se v PostHogu zaznamenávají pod kódem vytvořeným z vaší e-mailové adresy (hash SHA-256), abychom viděli, kolik lidí odběr potvrdí. Jen pokud na cookie liště souhlasíte, propojí přihlášení k odběru s tímto kódem i zobrazení stránek v tomto prohlížeči, abychom viděli, které stránky vedou lidi k přihlášení.',
      total:
        'Pokud se přihlásí a odběr potvrdí dost lidí, web může ukázat celkový počet potvrzených odběrů zaokrouhlený dolů. Nikdy neukazuje žádnou e-mailovou adresu ani to, zda odebírá konkrétní člověk.',
      from: {
        before: 'E-maily newsletteru chodí z adresy ',
        after: '. Přidejte si ji do kontaktů, aby upozornění na nové lekce a návody došla do vaší schránky.',
      },
    },
    waitlist: {
      email: 'Vaše e-mailová adresa.',
      page: 'Stránka, ze které zápis proběhl.',
      timestamp: 'Datum a čas zápisu.',
      singleOptIn: 'Potvrzovací e-mail není potřeba. Pokud vás pozveme, plánovač zaznamená stav pozvánky, jak je popsáno níže.',
      invites:
        'Aby bylo možné vybrat, koho pozvat do bety plánovače, čte tento seznam člověk s administrátorským přístupem v nidhi, a to v administračních nástrojích plánovače. Nástroje se k tabulce dostanou přes chráněný odkaz, s tajným klíčem, který zůstává na serveru plánovače a nikdo s administrátorským přístupem ho nikdy nedostane. Toto čtení předá plánovači jen vaši e-mailovou adresu, stránku, ze které přihlášení proběhlo, a čas přihlášení. Samotné zapsání na seznam nikoho nepozve: o každém pozvání rozhoduje člověk. Z čekací listiny vám stále přijde jen jeden e-mail: pozvánka do bety.',
      total:
        'Web může ukázat, kolik lidí čeká na pozvánku do bety: lidé z této čekací listiny a dobrovolníci, kteří zaškrtli políčko pro betu plánovače, každý započtený jen jednou, i když je na obou seznamech. Číslo se spočítá uvnitř našeho účtu Google a ven z něj odchází jen samotné číslo. Pod 20 se žádné číslo nezobrazuje. Od 20 se zaokrouhluje dolů, do 49 na násobek 5 a od 50 na násobek 10. Žádná e-mailová adresa se nezobrazuje. Kdo už má informace o konkrétním přihlášení nebo zaškrtnutí políčka pro betu, může je ze změny celkového počtu odvodit.',
      from: {
        before: 'E-mail s pozvánkou přijde z adresy ',
        after: '. Přidejte si ji do kontaktů, aby neskončil ve spamu.',
      },
    },
    volunteers: {
      form:
        'Stránka pro dobrovolnou pomoc na adrese nidhi.today/volunteers/ je součástí tohoto webu. Jako ostatní stránky webu odesílá událost zobrazení a opuštění stránky. Její tlačítko otevírá formulář Google, který spravuje náš účet Google Workspace; pokud přijmete cookie lištu, kliknutí na toto tlačítko se zaznamená podle jeho štítku volunteers-form. Vaše odpovědi se ke Googlu dostanou, až když formulář odešlete. Přihlášení nepotřebujete a váš účet Google není součástí odpovědí, které dostáváme.',
      answers:
        'Vaše e-mailová adresa a to, co nám sdělíte: jméno pro uvedení na webu, které jazyky, zda máte finanční vzdělání nebo praxi (a poznámku k tomu, pokud ji přidáte), jak chcete pomoci, zda chcete uvedení na webu, a vaši úroveň v jednotlivých jazycích.',
      consent:
        'Váš souhlas s tím, že vás budeme kontaktovat e-mailem ohledně překladů, zda chcete také pozvánku do bety plánovače (samostatná, nepovinná volba), a čas odeslání formuláře.',
      credit:
        'Pokud o uvedení požádáte, jméno, které nám pro to sdělíte, se může objevit na webu spolu se jmény dalších lidí, kteří s daným jazykem pomáhají. Můžete ho kdykoli změnit nebo nechat odstranit.',
      agreement:
        'Pokud se pak zapojíte, požádáme vás e-mailem o svolení ke zveřejnění vaší práce. Vaše odpověď je záznamem tohoto svolení: vaše úřední jméno, e-mailová adresa, přijaté znění a datum. Zůstává v našem e-mailu Google Workspace, nikdy ho nezveřejňujeme a používáme ho jen k doložení, že svolení bylo uděleno.',
      review:
        'Jakmile nám toto svolení dáte, pošleme vám odkaz na vaši vlastní kopii revizní tabulky v Google Sheets v našem účtu Google Workspace. Obsahuje texty webu nebo pojmy pro glosář a to, co doplníte: u každého řádku vaše hodnocení, případný návrh a jeho důvod a údaj, zda při práci pomáhala AI nebo překladový nástroj. Vaše kopie je sdílená jako „kdokoli s odkazem může upravovat“, takže se nemusíte přihlašovat, a její odkaz nikomu jinému nedáváme. Kdokoli, komu odkaz předáte, ji může otevřít, zkopírovat, stáhnout a změnit, proto si ho prosím nechte pro sebe.',
      reviewIdentity:
        'Pokud tabulku otevřete s přihlášeným účtem Google, Google může jméno tohoto účtu ukázat nám i komukoli dalšímu, kdo má odkaz, například v historii verzí tabulky nebo u komentáře. Bez přihlášení se místo toho můžete zobrazit jako anonymní zvíře. O přihlášení vás nežádáme.',
      reviewSubmit:
        'Když nám e-mailem dáte vědět, že je dávka hotová, uložíme si její kopii v podobě, v jaké byla, do samostatné soukromé tabulky spolu s našimi poznámkami k vašim návrhům a hodnocením a s daty. Otevřít ji může jen nidhi. Vaši revizní kopii s vámi spojuje krátký kód, ne vaše jméno; spojení mezi kódem a vámi je uložené v soukromé tabulce s vašimi odpověďmi z formuláře.',
      reviewShared:
        'Pokud na jednom jazyce pracuje více dobrovolníků, můžeme každému z nich poslat samostatnou tabulku s návrhy a důvody ostatních, po odstranění jmen, e-mailových adres a všeho dalšího, co by člověka identifikovalo, pod označením, které se v každém kole mění. V malé skupině by přesto někdo mohl odhadnout, kdo co napsal.',
      followUp:
        'V soukromé tabulce s vašimi odpověďmi z formuláře si také zapisujeme stav vyřízení, datum našeho posledního kontaktu s vámi a kód každé revizní kopie, kterou vám pošleme, abychom mohli odpovídat a dodržet dobu uchování uvedenou níže. Nová odpověď nám pošle upozornění, které neobsahuje žádnou z vašich odpovědí. Každou odpověď čte člověk a nic se neděje automaticky: žádná odpověď, rozhodnutí, uvedení na webu ani přihlášení do bety.',
      invites:
        'Pokud máte zaškrtnuté políčko pro betu plánovače, člověk s administrátorským přístupem v nidhi může v administračních nástrojích plánovače, které používají stejný druh chráněného odkazu, přečíst vaši e-mailovou adresu a čas odeslání formuláře, aby se dalo vybrat, koho pozvat. Plánovači se předají jen tyto dvě věci, a jen u lidí, kteří políčko zaškrtli; vaše ostatní odpovědi zůstávají v tabulce. Zaškrtnutí nikoho samo nepozve: o každém pozvání rozhoduje člověk a pozvánka je jediný e-mail, který z toho plyne.',
      total:
        'Pokud máte zaškrtnuté políčko pro betu plánovače, počítáte se i do celkového počtu lidí čekajících na pozvánku do bety, který web může ukázat (popsán výše u čekací listiny), a to jen jednou, i když jste také na čekací listině. Zobrazuje se jen číslo, nikdy vaše adresa. I zde platí výše popsaná možnost odvození.',
      google:
        'Samotná stránka formuláře patří Googlu, takže při vyplňování platí podmínky a zásady ochrany soukromí Googlu.',
    },
    browserStorage: {
      theme: { before: 'Vaše volba motivu: světlý, tmavý nebo podle systému (', after: ').' },
      internal: {
        before: 'Jen pro tým nidhi: příznak (',
        after:
          '), který se nastaví otevřením stránky ze zvláštního odkazu, aby se nepočítaly naše vlastní návštěvy. Dokud je nastavený, v daném prohlížeči neběží žádná webová analytika.',
      },
      reading: {
        before: 'Které lekce máte přečtené (',
        after:
          '), abychom příště mohli zobrazit nenápadné označení „přečteno“ a navrhnout vám další lekci na úvodní stránce a na vzdělávací cestě, včetně dalšího kroku na každé cestě v části „Co z toho se týká vás?“.',
      },
      subscription: {
        before: 'Zda je váš odběr newsletteru potvrzený (',
        after:
          '), abychom vám přestali na každé stránce ukazovat formulář k odběru, jakmile dokončíte dvojí potvrzení. Nastaví se jen kliknutím na potvrzovací odkaz v e-mailu; nikdy neobsahuje vaši e-mailovou adresu.',
      },
      dismissed: {
        before: 'Zda je výzva k odběru newsletteru zavřená (',
        after:
          '), abychom respektovali vaše přání ji nějakou dobu nevidět. Obsahuje jen typ zavření a datum a čas, žádnou e-mailovou adresu ani osobní údaje.',
      },
      waitlistSignedUp: {
        before: 'Zda proběhl váš zápis na čekací listinu plánovače (',
        after:
          '), abychom vám při dalších návštěvách přestali ukazovat formulář čekací listiny. Obsahuje jen příznak stavu a datum a čas, nikdy vaši e-mailovou adresu.',
      },
    },
    clearsEverything: 'Smazáním dat webu ve vašem prohlížeči okamžitě zmizí vše v tomto seznamu. Události už odeslané do PostHogu to nesmaže: v plánovači nás požádejte, ať ty vaše dohledáme a smažeme; na tomto webu je dokážeme rozlišit, jen pokud jsou propojené s vaším kódem z newsletteru.',

    why: {
      analytics: {
        lead: 'Webová analytika:',
        rest: ' abychom zjistili, které lekce a návody lidem opravdu pomáhají a u kterých lidé v polovině odpadnou. Co nevidíme, to neopravíme.',
      },
      newsletter: {
        lead: 'Newsletter:',
        rest:
          ' abychom vám poslali e-mail, když vyjde nová lekce nebo návod, a jednu připomínku, pokud odběr začnete, ale do 3 dnů ho nepotvrdíte (odesílá se mezi 9. a 12. hodinou pražského času). Žádné jiné e-maily. Žádné akce, žádné série „chybíte nám“, žádná propagace jiných produktů.',
      },
      waitlist: {
        lead: 'Čekací listina:',
        rest: ' abychom vám poslali přesně jeden e-mail, až se vám otevře přístup k plánovači nidhi: vaši pozvánku do bety. Nic dalšího. Žádný newsletter, žádná série e-mailů, žádná křížová propagace.',
      },
      volunteers: {
        lead: 'Dobrovolná pomoc:',
        rest: ' k porozumění vašim jazykům, vaší úrovni a vašemu finančnímu vzdělání nebo praxi, ke kontaktování ohledně překladů, ke společné revizi a zlepšování textů webu, k uvedení na webu, pokud o to požádáte, k pozvání do bety plánovače, až bude spuštěna, pokud o ni stojíte, a pokud se zapojíte, k uchování záznamu vašeho svolení. Nic jiného.',
      },
      localPreferences: {
        lead: 'Místní předvolby:',
        rest: ' aby se web choval konzistentně, aniž by se musel ptát serveru. Vše zůstává ve vašem zařízení.',
      },
    },

    where: {
      processors: {
        posthog: {
          name: 'PostHog Cloud EU',
          rest: ' (Frankfurt, Německo): náš zpracovatel pro webovou analytiku. Nahrávání relací je vypnuté. Na tomto webu používáme jejich standardní produkt bez vlastních vlastností osoby, které by vás identifikovaly, ledaže se přihlásíte k odběru; pak se stav vašeho odběru stane vlastností záznamu osoby pro analýzu konverzního trychtýře. V plánovači se s vaším souhlasem události propojují s kódem účtu popsaným výše.',
        },
        google: {
          name: 'Google Workspace',
          before: ' (regiony Google Cloud v EU): naše e-mailové adresy (',
          middle: ' pro obecný kontakt a podporu, ',
          after:
            ' pro automatické e-maily o produktu, jako jsou pozvánky do bety a rozesílání newsletteru) a tabulka Google, ve které jsou uložené odběry newsletteru a registrace na čekací listinu (na samostatných listech), a formulář Google pro dobrovolnou pomoc s překlady spolu s tabulkou, kam se ukládají odpovědi. Tyto tabulky jsou soukromé: lidé s administrátorským přístupem v nidhi je mohou číst přímo a server plánovače z nich může získat jen údaje popsané u čekací listiny a formuláře pro dobrovolníky. Skript čekací listiny také otevírá tabulku dobrovolníků, uvnitř našeho účtu Google, aby spočítal celkový počet lidí čekajících na pozvánku do bety; ven odchází jen toto číslo. Revizní kopie dobrovolníků jsou ve stejném účtu, ale soukromé v tomto smyslu nejsou: kdokoli s odkazem na kopii ji může otevřít a upravit, jak je popsáno u formuláře pro dobrovolníky. Uložené dávky, naše poznámky k nim a záznam zveřejněných textů jsou soukromé.',
        },
        planner: {
          name: 'DigitalOcean',
          rest:
            ' (Frankfurt, Německo; region FRA1, v EU): má hostovat databázi plánovače, až plánovač poběží. Do té doby se tam nic neukládá. Databáze bude obsahovat jen e-mailové adresy, které pozve někdo s administrátorským přístupem, a záznamy o pozvánkách popsané v části „Jak dlouho to uchováváme“. Na údaje o účtu se budou vztahovat vlastní zásady ochrany soukromí plánovače.',
        },
        github: {
          name: 'GitHub Pages',
          rest: ' (služba GitHub / Microsoft): hostuje statické soubory tohoto webu. GitHub uchovává krátkodobé přístupové protokoly serveru kvůli prevenci zneužití. Nečteme je a nedostáváme jejich kopie.',
        },
        browser: {
          name: 'Váš prohlížeč',
          rest: ': pro místní předvolby uvedené výše.',
        },
      },
      thatIsAll:
        'To jsou služby, které zpracovávají data pro vše, co tyto zásady popisují. Žádný další zpracovatel schovaný někde v poznámce pod čarou.',
      frankfurter: {
        lead: 'Jedna služba, kterou váš prohlížeč kontaktuje přímo: Frankfurter',
        rest: ', bezplatná otevřená služba, která spojuje směnné kurzy zveřejňované centrálními bankami a dalšími oficiálními zdroji. Váš prohlížeč ji požádá o nejnovější kurzy, když otevřete kalkulačku čistého jmění (a znovu, pokud tam změníte měnu svých výdajů). Požadavek obsahuje jen kódy měn, nikdy vaše částky ani nic z toho, co napíšete, a odpovědí je tabulka kurzů mnoha měn, ze které si kalkulačka ponechá ty, které nabízí. Jako každý požadavek z vašeho prohlížeče ukáže službě Frankfurter vaši IP adresu a typ prohlížeče. Jde přímo z vašeho prohlížeče do služby Frankfurter, takže ho nikdy nevidíme, a Frankfurter je na nás nezávislý: co uchovává, je jeho věc.',
      },
    },

    dontDo: {
      ads: 'Nezobrazujeme reklamy. Na tomto webu není žádná reklamní technologie.',
      sell: 'Vaše data nikomu neprodáváme, nepronajímáme, nelicencujeme ani neposkytujeme k dalšímu šíření.',
      crossSite:
        'Nesledujeme vás na webech jiných firem. Žádný Facebook pixel, žádný tag Google Ads, žádný LinkedIn Insight, žádný TikTok pixel, žádný retargeting jakéhokoli druhu.',
      screen: 'Nepoužíváme nahrávání relací ani analytiku k zachycení vaší obrazovky, stisků kláves, hodnot formulářů ani průběžného posouvání stránky, na tomto webu ani v plánovači.',
      replies: 'Odpovědi na e-maily newsletteru dostane člověk na adrese hello@nidhi.today, který je čte. Nikdy je nevkládáme do žádného systému webové analytiky ani reklamního systému.',
      imports: 'Seznam odběrů newsletteru neimportujeme do žádných jiných nástrojů ani rozesílacích systémů. Když o to požádá někdo s administrátorským přístupem, plánovač čte omezené údaje z čekací listiny a ze seznamu zájemců o betu mezi dobrovolníky, popsané výše, aby pomohl vybrat, koho pozvat. V jeho databázi se ukládají jen adresy, které pozve někdo s administrátorským přístupem, spolu se záznamy o pozvánkách.',
    },

    retention: {
      analytics: {
        lead: 'Události webové analytiky:',
        rest: ' 12 měsíců (výchozí doba uchování ve službě PostHog; neprodloužili jsme ji), potom se automaticky smažou. Týká se to i událostí z plánovače.',
      },
      newsletter: {
        lead: 'Odběry newsletteru:',
        rest: ' po dobu odběru a až 30 dní po odhlášení, abychom měli jistotu, že vám omylem nepřijde ještě jeden e-mail. Potom se řádek smaže.',
      },
      waitlist: {
        lead: 'Registrace na čekací listinu:',
        rest: ' dokud nepošleme e-mail s pozvánkou a nebudete mít čas na něj reagovat, nebo dokud nás nepožádáte o vyřazení. Napište nám kdykoli.',
      },
      volunteers: {
        lead: 'Odpovědi z formuláře pro dobrovolnou pomoc:',
        rest: ' dokud nás nepožádáte o jejich smazání, nebo dva roky od našeho posledního kontaktu, podle toho, co nastane dřív. Totéž platí pro vaše revizní kopie, uložené dávky a naše poznámky k nim i pro samostatné tabulky, které vaše návrhy ukázaly ostatním dobrovolníkům: odeslaná dávka se počítá jako kontakt, vše starší než dva roky kontrolujeme každý měsíc a na vaši žádost tyto soubory smažeme do 30 dnů. Revizní kopii smažeme také ve chvíli, kdy jsou změny z jejího kola na webu. Smazáním celého souboru zmizí i jeho historie verzí. Po vysypání koše na Disku Google člověku s naším administrátorským přístupem umožní obnovit smazaný soubor ještě až 25 dní; potom zmizí nadobro. Kopie, které si někdo s odkazem sám vytvořil, zpět vzít nemůžeme. Uvedení na webu zůstane, dokud nás nepožádáte o jeho odstranění. Záznam vašeho svolení uchováváme po dobu, kdy vaši práci používáme, a potom jen po dobu přiměřeně nutnou k uplatnění, výkonu nebo obhajobě právních nároků. U vašich textů, které jsme zveřejnili, záznam uvádí také, o jaké znění šlo, z jaké dávky pochází a kdy k nám dorazilo, s odkazem na vaši odpověď se svolením; zbytek dávky se neuchovává.',
      },
      invites: {
        lead: 'Pozvánky do bety plánovače:',
        rest:
          ' pokud vás někdo s administrátorským přístupem pozve z kterékoli ze dvou listin, plánovač uloží vaši e-mailovou adresu, kdy pozvánka vznikla, kdy vyprší, zda byla odvolána nebo použita a jaký účet ji použil. Někdo s administrátorským přístupem může k pozvánce přidat i krátkou poznámku, například pro koho je; vidí ji jen lidé s administrátorským přístupem a maže se spolu se záznamem. Záznamy o nepoužitých pozvánkách se mažou 30 dní po vypršení nebo odvolání. Pozvánka bez data konce zůstává, dokud není odvolána nebo použita. Záznamy o použitých pozvánkách se mažou spolu s účtem. Chcete-li je odstranit dříve, napište na hello@nidhi.today: týká se to záznamu v tabulce i záznamu v plánovači.',
      },
      bounced: {
        lead: 'Nedoručitelné nebo neplatné e-maily:',
        rest: ' smažeme, jakmile si jich všimneme, obvykle do týdne.',
      },
      sendRetry: {
        lead: 'E-maily s lekcí, které se nepodařilo odeslat:',
        rest: ' když vám e-mail s lekcí nelze odeslat, skript newsletteru si uloží krátký kód vytvořený z vaší adresy (část hashe SHA-256, nikdy adresu samotnou), kolikrát to zkusil a druh chyby. Při neznámé chybě skript odeslání zopakuje při dalších spuštěních, celkem nejvýše třikrát; na adresy odmítnuté e-mailovou službou už odeslání neopakuje. Tyto záznamy se smažou, jakmile lekce dojde všem, komu ji lze doručit.',
      },
      visitorId: {
        lead: 'Vaše ID návštěvníka v PostHogu (jen s vaším souhlasem):',
        rest: ' dokud nesmažete data prohlížeče, nebo dokud na cookie liště souhlas neodmítnete, čímž se smaže.',
      },
      consentCookie: {
        lead: 'Cookie z cookie lišty:',
        rest: ' rok od vaší volby, nebo dokud nesmažete data prohlížeče. Nová volba počítá rok znovu.',
      },
      localStorage: {
        lead: 'Vaše místní předvolby:',
        rest: ' dokud nesmažete data prohlížeče. Nikdy je nevidíme.',
      },
    },

    rights: {
      intro:
        'Podle obecného nařízení o ochraně osobních údajů (GDPR) a podobných předpisů máte právo se nás zeptat, co o vás máme, nechat to opravit, exportovat, omezit, jak to používáme, vznést proti tomu námitku nebo to nechat smazat.',
      unsubscribe:
        'U newsletteru je odhlášení odběru jedním kliknutím na odkaz v každém e-mailu, který posíláme, a tím se také naplánuje smazání popsané výše. U čekací listiny a formuláře pro dobrovolnou pomoc i u revizních tabulek nám napište a vyřadíme vás i s vašimi revizními soubory, i s případným uvedením na webu. Pokud od vás máme příspěvek, uchováváme jen záznam vašeho svolení, jak je popsáno výše. Ve všech těchto případech to uděláme ručně.',
      analytics: {
        before:
          'Na tomto webu nejsou události webové analytiky propojené s vaším jménem ani účtem, takže „vaše“ události dohledat nemůžeme. Výjimkou jsou události newsletteru a zobrazení stránek propojená s vaším kódem z newsletteru: ty na požádání dohledáme a smažeme. V plánovači jsou události propojené s vámi, jen pokud máte na cookie liště udělený souhlas; pak je na požádání také dohledáme a smažeme. Odmítnutí nesmaže události, které už byly odeslány. Odmítnutí ani blokátor obsahu na žádném z obou webů nic nerozbije. Odpověď můžete kdykoli změnit přes ',
        strong: 'Nastavení cookies',
        after: ' v dolní části každé stránky; když tam odmítnete, okamžitě se zastaví zaznamenávání kliknutí i ukládání ID návštěvníka ve vašem prohlížeči a v plánovači se nové události přestanou propojovat s vámi.',
      },
      contact: {
        before: 'V ostatních věcech napište na ',
        middle: ' a do předmětu uveďte slovo ',
        after: '. Odpovídáme do několika dní.',
      },
    },

    children:
      'Tento web je psaný pro dospělé, kteří se snaží porozumět vlastním penězům. Od dětí mladších 16 let vědomě nic nesbíráme. Pokud si myslíte, že ano, napište nám a smažeme to.',

    whoWeAre: {
      intro:
        'nidhi je malý nezávislý projekt. Žádní investoři, žádný růstový tým, žádný rozpočet na reklamu. V současnosti ho staví a provozuje jeden člověk v Praze.',
      contact: {
        hello: ': pro cokoli, ať už jde o soukromí, nebo o něco jiného',
        instagram: ': pokud dáváte přednost zprávám',
        beliefsLink: 'Čemu věříme',
        beliefsRest: ': pokud vás zajímají naše důvody',
      },
    },

    changelog: {
      eyebrow: 'Přehled změn',
      title: 'Změny těchto zásad',
      intro: {
        before:
          'Tuto stránku upravujeme na místě. Každá změna dostane záznam v přehledu, od nejnovější změny po nejstarší, ať je jakkoli malá. Tři nejnovější jsou zobrazené níže; úplný přehled změn zachovává každý záznam slovo od slova, na stránce pro každý rok. Změny, které ovlivňují, jak zacházíme s osobními údaji (nový zpracovatel, nová kategorie údajů, změna doby uchování), jsou označené jako ',
        after: '.',
      },
      second:
        'Neposíláme e-maily typu „aktualizovali jsme zásady ochrany soukromí“. Pokud je chcete sledovat, přidejte si tuto stránku do záložek nebo si přehled níže přečtěte, kdykoli vás to bude zajímat. Pokud by vám některá změna někdy byla nepříjemná, odhlášení newsletteru je jedním kliknutím na odkaz v každém e-mailu a smazáním dat webu v prohlížeči zmizí vše uložené místně.',
      entryLink: 'Trvalý odkaz',
      entryLinkLabel: 'Trvalý odkaz na záznam ze dne {date}',
      archiveLink: 'Procházet úplný přehled změn',
      archiveRange: '{count}, od {from} do {to}',
      countOne: '{count} změna',
      countOther: '{count} změn',
      countFew: '{count} změny',
      materialTag: 'podstatná změna',
      materialLabel: 'Podstatná změna',
      entriesInEnglish:
        'Přehled níže je vedený v angličtině, slovy, kterými byl napsán, a nepřekládá se: je to záznam toho, co tyto zásady v daný den říkaly.',
    },
    /** The changelog's own pages: the index at /privacy/changelog/ and a page per year (#722). */
    archive: {
      index: {
        meta: {
          title: 'Přehled změn zásad ochrany soukromí | nidhi',
          description: 'Každá změna zásad ochrany soukromí nidhi od jejich zveřejnění, od nejnovější po nejstarší, slovo od slova tak, jak byla zapsána, rozdělená podle let.',
        },
        title: 'Přehled změn zásad ochrany soukromí',
        intro: 'Každá změna zásad ochrany soukromí tu má svůj záznam, od nejnovější po nejstarší, slovo od slova tak, jak byl napsán, na stránce pro každý rok. Je to záznam toho, co se kdy změnilo, ne sbírka starých verzí zásad.',
        yearsLabel: 'Roky',
      },
      year: {
        metaTitle: 'Přehled změn zásad ochrany soukromí, {year} | nidhi',
        metaDescription: 'Každá změna zásad ochrany soukromí nidhi v roce {year}, od nejnovější po nejstarší, slovo od slova: co web shromažďuje, ukládá a posílá a kdy se to změnilo.',
        title: 'Přehled změn zásad ochrany soukromí: {year}',
        intro: 'Každá změna zásad ochrany soukromí v roce {year}, od nejnovější po nejstarší, každý záznam slovo od slova tak, jak byl napsán. Je to záznam změn, ne staré verze zásad: co platí dnes, najdete v aktuálních zásadách.',
        monthsLabel: 'Měsíce roku {year}',
        otherYears: 'Další roky',
      },
      backToNotice: 'Přečíst si aktuální zásady ochrany soukromí',
      allYears: 'Všechny roky přehledu',
      breadcrumb: 'Přehled změn',
    },
  },

  /** A long page's list of its own sections, and the fold of its older corrections. */
  longPage: {
    sections: 'Na této stránce',
    olderCorrections: 'Starší opravy ({n})',
  },

  notFound: {
    meta: {
      title: 'Stránka nenalezena (404) | nidhi',
      description:
        'Tato stránka na webu nidhi neexistuje. Mohla být přesunutá, adresa URL může obsahovat překlep nebo je odkaz zastaralý. Pokračujte na úvodní stránce.',
    },
    heading: '404',
    body: 'Stránka, kterou hledáte, neexistuje.',
    cta: 'Na úvodní stránku',
  },

  subscribe: {
    region: 'Odběr newsletteru',
    title: 'Nové lekce přímo do vaší schránky',
    text: 'Jeden e-mail, když vyjde něco nového. Žádný spam, odhlásit se jde kdykoli.',
    inEnglish: 'Lekce i e-maily jsou v angličtině.',
    readers: 'Nové lekce už e-mailem dostává {n}+ lidí.',
    emailLabel: 'E-mailová adresa',
    button: 'Odebírat',
    privacyBefore: 'Dvojí potvrzení. ',
    privacyLink: 'Zásady ochrany soukromí',
    privacyAfter: '.',
    rssFollow: 'Sledovat přes RSS',
    alreadySubscribed: 'Už odebírám',
    notNow: 'Teď ne',
    successTitle: 'Zkontrolujte svou schránku',
    successBefore: 'Potvrzovací odkaz je na cestě na adresu ',
    successAfter: '. Odběr dokončíte kliknutím na tlačítko v tom e-mailu. Zabere to vteřinu.',
    yourEmail: 'váš e-mail',
    hintBefore: 'Ani po minutě nepřišel žádný e-mail? Pokud tato adresa už odběr má, nic se nemění a nový e-mail nepřijde. Jinak zkontrolujte spam, nebo ',
    hintRetry: 'zkuste jinou adresu',
    hintAfter: '.',
    compactSentBefore: 'Potvrzovací odkaz odeslán na ',
    compactSentAfter: '.',
    compactRetry: 'Použít jiný e-mail',
    confirmPrompt: 'Je tato adresa správná?',
    confirmYes: 'Ano, odebírat',
    confirmChange: 'Změnit',
    noScript: 'K přihlášení je potřeba JavaScript, který je v tomto prohlížeči vypnutý nebo blokovaný. Můžete také napsat na hello@nidhi.today.',
    undo: 'Vrátit zpět',
    dismissedPermanent: 'Díky za odběr! Na tomto zařízení se už tento banner nezobrazí.',
    dismissedLater: 'Tento banner se později zase zobrazí.',
    sending: 'Odesílání…',
    notConfigured: 'Odběr zatím není nastavený. Zkuste to brzy znovu, nebo použijte kanál RSS.',
    error: 'Nepodařilo se zjistit, jestli to prošlo. Zkuste to prosím znovu; druhý pokus nic nepokazí.',
    busy: 'Přihlášky k odběru jsou pro dnešek pozastavené. Zkuste to prosím zítra.',
    invalidEmail: 'Ta adresa nevypadá správně. Zkontrolujte ji a zkuste to znovu.',
  },

  waitlist: {
    region: 'Čekací listina na přednostní přístup',
    heading: 'Získejte pozvánku do bety plánovače',
    waitingAtLeast: 'Na pozvánku do bety čeká {n}+ lidí.',
    beta: { before: "Kdo se zapojí do bety, má placené funkce 12 měsíců po spuštění zdarma. ", link: "Jak beta funguje" },
    inEnglish: 'Beta plánovače i\u00a0e-mail s\u00a0pozvánkou budou nejdřív v\u00a0angličtině. Další jazyky přibudou postupně, jeden po druhém.',
    emailLabel: 'E-mailová adresa',
    cta: 'Zapsat se',
    privacyBefore: 'Jeden e-mail s pozvánkou, až se přístup otevře. ',
    privacyLink: 'Zásady ochrany soukromí',
    privacyAfter: '.',
    successTitle: 'Jste na seznamu',
    successBody: 'Až se přístup otevře, přijde vám pozvánka e-mailem. Jiný e-mail čekací listina neposílá.',
    rememberedBody: 'Z tohoto prohlížeče už zápis proběhl. Až se přístup otevře, přijde vám pozvánka e-mailem, takže se v jiném zařízení znovu zapisovat nemusíte.',
    confirmPrompt: 'Je tato adresa správná?',
    confirmYes: 'Ano, zapsat',
    confirmChange: 'Změnit',
    noScript: 'K přihlášení je potřeba JavaScript, který je v tomto prohlížeči vypnutý nebo blokovaný. Můžete také napsat na hello@nidhi.today.',
    sending: 'Odesílání…',
    notConfigured: 'Zápis zatím není nastavený. Zkuste to brzy znovu.',
    error: 'Nepodařilo se zjistit, jestli to prošlo. Zkuste to prosím znovu; druhý pokus nic nepokazí.',
    busy: 'Zápis je pro dnešek pozastavený. Zkuste to prosím zítra.',
    invalidEmail: 'Ta adresa nevypadá správně. Zkontrolujte ji a zkuste to znovu.',
  },
  toolPage: {
    useCasesHeading: "K čemu ho můžete použít",
    plannerHeading: "Co přinese beta plánovače",
    plannerNote: "V plánovači zadáte svá čísla jednou, nebo naimportujete tabulku, a každý pohled s nimi bude moci počítat. Nic, co napíšete na této stránce, se tam neposílá.",
  },
  home: {
    meta: {
      title: 'nidhi | Porozumějte svým penězům a plánujte, co přijde dál',
      description:
        'Lekce osobních financí zdarma a soukromé nástroje, které pomáhají porozumět penězům a plánovat budoucnost, od základů po finance ve více měnách.',
      imageAlt:
        'nidhi: peníze srozumitelně. Lekce osobních financí zdarma a soukromé nástroje, které pomáhají porozumět penězům a plánovat budoucnost.',
    },
    schema: {
      slogan: 'Peníze srozumitelně',
      organization:
        'nidhi pomáhá obyčejným lidem porozumět jejich penězům: strukturované lekce osobních financí zdarma, soukromé nástroje běžící v prohlížeči a plánovač finanční budoucnosti. Začíná u základů a funguje dál, i když se finance komplikují, včetně peněz rozložených mezi měny a země.',
      knowsAbout: [
        'Osobní finance',
        'Finanční gramotnost',
        'Čisté jmění',
        'Finanční rezerva',
        'Investování',
        'Finanční nezávislost',
        'Plánování důchodu',
        'Behaviorální finance',
        'Finance ve více měnách',
      ],
      site: 'Peníze srozumitelně. Učte se osobní finance, porozumějte vlastním penězům a plánujte budoucnost, od základů po finance rozložené mezi měny a země.',
    },
    /**
     * The bar under the header that points to /volunteers/ while the call
     * runs. The whole bar is one link; `link` is drawn as a pill after `text`,
     * and the page adds the arrow.
     */
    volunteers: { text: 'Ovládáte dobře jiný jazyk?', link: 'Pomozte s překladem nidhi' },
    hero: {
      heading: 'Porozumějte svým penězům, krok za krokem.',
      lead: 'Přečtěte si krátkou lekci. Vyzkoušejte si ji na vlastních číslech v nástroji zdarma. Brzy uvidíte celý obraz v plánovači.',
      /** Jumps to the planner section; the page adds the arrow. */
      plannerLink: 'Zobrazit plánovač',
    },
    /** "Which sounds like you?": see the English catalog. */
    situations: {
      heading: 'Co z toho se týká vás?',
      read: 'Čtěte',
      try: 'Zkuste',
      plan: 'Plánujte',
      soon: 'v plánovači, brzy',
      more: 'Mnohem víc podobných otázek najdete mezi {lessons} lekcemi a {tools} nástroji.',
      moreLink: 'Najděte tu svou',
      items: {
        basics: { who: '„S\u00a0penězi teprve začínám a\u00a0hledám, kde začít.“', lesson: 'Co je čisté jmění?', plan: 'Co vlastníte, dlužíte, vyděláváte a\u00a0utrácíte, pohromadě' },
        currencies: { who: '„Mám peníze ve více než jedné zemi.“', lesson: 'Peníze ve více měnách' },
        loans: { who: '„Porovnávám nabídky úvěrů.“', lesson: 'Jak porovnat podmínky úvěrů' },
      },
    },
    /** The lessons section: the ways in, one line each. */
    lessons: {
      heading: 'Pochopte myšlenku, s lekcemi zdarma',
      body: 'Krátké lekce pro jakoukoli zemi. Cesta 1 nepředpokládá žádné předchozí znalosti.',
      finderLink: 'Nevíte? Najděte lekce k tomu, co potřebujete',
      routeN: 'Cesta {n}: ',
      foot: 'Zobrazit všechny lekce',
      /** A route whose lessons are still scheduled: shown, not linked. */
      comingSoon: '{level} · lekce brzy',
      comingSoonNoLevel: 'Další lekce',
      levelCount: '{level} · počet lekcí: {count}',
      severalLevels: 'Lekce z několika úrovní',
      start: 'Začít',
      /** Replaces `start` for a route the reader has already begun. */
      doorContinue: 'Pokračovat: ',
      /** Replaces it once every lesson on the route is read. */
      doorRead: 'Cesta dokončena. ',
      doorPath: 'Pokračovat na vzdělávací cestě',
      inclusiveGo: 'Prozkoumat',
    },
    tools: {
      heading: 'Vyzkoušejte si to na vlastních číslech, s nástroji zdarma',
      body: 'Bez účtu. Nástroje běží ve vašem prohlížeči: co napíšete, zůstane ve vašem zařízení.',
      privacyLink: 'Jak nástroje zacházejí s vašimi čísly',
    },
    planner: {
      badge: 'Beta v\u00a0prvním čtvrtletí\u00a02027',
      heading: 'Všechno pohromadě, v plánovači',
      body: "Každý nástroj odpovídá na jednu otázku. Plánovač drží celý obraz pohromadě: co vlastníte, dlužíte, vyděláváte a utrácíte, s předpoklady na očích.",
      questions: {
        loan: '„Jak by nový úvěr změnil, kolik můžu ušetřit?“',
        currencies: '„Kolik dohromady dělají moje účty v různých měnách?“',
      },
    },
    /** The founder's note: its heading, the founder's words, and the links under it. */
    note: {
      label: 'Proč nidhi? Pár slov od člověka, který za projektem stojí',
      quote: '„Spousta rad o penězích končí investicí, kterou si máte koupit. V nidhi to tak není. Věřím, že finanční gramotnost je právem každého. Lekce, navždy zdarma, jednoduchými slovy vysvětlují, jak která myšlenka funguje a kde selhává. Rozhodujete se tak informovaně, ne podle odhadů.“',
      signOff: 'S láskou z Prahy',
      trustLine: 'Bez reklam. Bez prodeje dat. Se zdroji.',
    },
    helpCard: {
      eyebrow: 'Hledám dobrovolnou pomoc',
      heading: 'Pomozte s překladem nidhi',
      body: 'Rozhraní je přeložené do pěti jazyků s pomocí AI. Zkontrolujte překlad nebo pomozte přeložit lekce, které jsou zatím jen v angličtině.',
      link: 'Zjistit více',
    },
    faq: {
      heading: 'Časté otázky',
      items: [
        {
          q: 'Kolik nidhi stojí?',
          a: 'Lekce a nástroje zdarma nestojí nic a nepotřebují účet. Lekce zůstanou zdarma, bez placeného přístupu. Beta plánovače je také zdarma. Po spuštění bude mít plánovač bezplatný tarif a placené funkce. Kdo se zapojí do bety, má placené funkce 12 měsíců zdarma.',
        },
        {
          q: 'Je to finanční poradenství?',
          a: 'Ne. nidhi je vzdělávací: vysvětluje, jak peníze fungují, a umožňuje vymodelovat vlastní situaci. Není finančním poradcem s příslušným oprávněním. U rozhodnutí, na kterých záleží, se poraďte s kvalifikovaným odborníkem.',
        },
      ],
    },
    levels: {
      discovery: 'Objevování',
      building: 'Budování',
      psychology: 'Psychologie',
      optimizing: 'Optimalizace',
      mastery: 'Mistrovství',
    },
    startingPoints: {
      basics: {
        audience: 'Úplný začátek',
        situation: 'Začínám úplně od začátku.',
        detail: 'Víte, že by bylo dobré svým penězům rozumět lépe, ale ne, kde začít. Začněte myšlenkami, na kterých stojí všechno ostatní.',
      },
      'no-plan': {
        audience: 'Nějaké zkušenosti',
        situation: 'Mám nějaké úspory, ale žádný plán.',
        detail: 'Peníze přibývají a nevíte jistě, co by měly dělat. Zjistěte, k čemu slouží spoření, investování a cíle.',
      },
      habits: {
        audience: 'Teorii znáte',
        situation: 'Vím, co dělat, ale ne vždy to dělám.',
        detail: 'Většina chyb s penězi není o znalostech. Podívejte se, jak pozornost, zvyk a emoce utvářejí vaše rozhodnutí.',
      },
      complex: {
        audience: 'Hodně zkušeností',
        situation: 'Moje finance se zkomplikovaly.',
        detail: 'Projekce, scénáře „co kdyby“, peněžní tok, poplatky a daně: stejné myšlenky, ale více proměnných.',
      },
    },
    toolCards: {
      netWorth: { question: '„Jaké je moje čisté jmění napříč měnami?“', name: 'Kalkulačka čistého jmění', desc: 'Jedna měna i více.' },
      loanComparison: { question: '„Který úvěr mě vyjde levněji?“', name: 'Srovnání úvěrů', desc: 'Nabídky úvěrů vedle sebe.' },
      monteCarlo: { question: '„Jaké rozpětí výsledků může můj plán mít?“', name: 'Simulátor Monte Carlo', desc: 'Rozpětí výsledků, ne jedna čára.' },
      inflation: { question: '„Drží moje peníze krok s cenami?“', name: 'Inflační kalkulačka', desc: 'Minulost, budoucnost a vaše zvýšení platu, očištěno o inflaci.' },
      investOrPayOff: { question: '„Mám nejdřív investovat, nebo splatit dluh?“', name: 'Investovat, nebo splatit dluh', desc: 'Dvě cesty, stejné datum, očištěno o inflaci.' },
    },
  },

  ...learnCs,
  ...howToCs,

  tools: toolsCs,
};

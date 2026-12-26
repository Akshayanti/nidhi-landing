import { toolsEs } from './tools/index.ts';
import { learnEs } from './learn.ts';
import { howToEs } from './howTo.ts';
import type { Dict } from './types.ts';

const plannerInvite = {
  heading: 'Únete a la lista de espera de la beta del planificador',
  privacyBefore: 'Recibirás un solo correo con tu invitación. ',
  successBody: 'Cuando tengas acceso, recibirás un único correo con tu invitación.',
};

/**
 * Spanish strings. Typed as `Dict`, so a missing or an extra key is a type error
 * and `catalog.test.ts` re-checks the key sets at build time.
 *
 * Neutral international Spanish, addressed with tú. The vocabulary, the amount
 * format (`10.000 €`) and the other rules are fixed by docs/i18n/es-glossary.md;
 * change a term there first, so the chrome, the path and the tools keep agreeing.
 */
export const es: Dict = {
  skipToContent: 'Saltar al contenido',
  // Spanish ends a sentence with the same full stop as English.
  fullStop: '.',
  a11y: {
    breadcrumb: 'Ruta de navegación',
  },

  /**
   * The brand line, "Money, understood", is "El dinero, entendido" in Spanish
   * (lower case after the colon here, per the RAE). It must read the same
   * wherever it appears: here, the footer tagline and the keys under `home`.
   */
  meta: {
    defaultImageAlt: 'nidhi: el dinero, entendido.',
  },

  languagePicker: {
    label: 'Idioma',
    current: 'idioma actual',
  },

  nav: {
    primaryLabel: 'Principal',
    menuLabel: 'Menú',
    menuCloseLabel: 'Cerrar menú',
    homeLabel: 'página de inicio',
    tagline: 'El dinero, entendido',
    newTabHint: ' (se abre en una pestaña nueva)',
    groups: { learn: 'Aprende', tools: 'Herramientas gratuitas', about: 'Acerca de', language: 'Idioma' },
    buttons: { tools: 'Herramientas gratuitas', learn: 'Aprende' },
    items: {
      blog: 'Lecciones',
      blogTopics: 'Explorar temas',
      glossary: 'Glosario',
      learnEditorial: 'Cómo se escriben las lecciones',
      multiCurrencyNetWorth: 'Calculadora de patrimonio neto',
      loanComparison: 'Comparador de préstamos',
      monteCarloSimulator: 'Simulador Monte Carlo',
      inflationCalculator: 'Calculadora de inflación',
      investOrPayOff: 'Invertir o pagar deuda',
      allTools: 'Todas las herramientas gratuitas',
      about: 'Sobre nidhi',
      beliefs: 'Principios',
      editorialPolicy: 'Política editorial',
      changes: 'Qué ha cambiado',
      contact: 'Contacto',
      email: 'Correo electrónico',
      instagram: 'Instagram',
      beta: "Beta del planificador",
    },
    // Sentence case in Spanish, so the dropdown's tool names match the sheet's.
    // The keys stay because `Dict` requires them.
    menu: {
      multiCurrencyNetWorth: 'Calculadora de patrimonio neto',
      loanComparison: 'Comparador de préstamos',
      monteCarloSimulator: 'Simulador Monte Carlo',
      inflationCalculator: 'Calculadora de inflación',
      investOrPayOff: 'Invertir o pagar deuda',
      allTools: 'Ver todas las herramientas gratuitas',
    },
  },

  footer: {
    navLabel: 'Pie de página',
    columns: {
      learn: 'Aprende',
      tools: 'Herramientas gratuitas',
      about: 'Acerca de',
      connect: 'Contacto',
    },
    links: {
      blog: 'Lecciones',
      blogTopics: 'Explorar temas',
      glossary: 'Glosario',
      multiCurrencyNetWorth: 'Calculadora de patrimonio neto',
      loanComparison: 'Comparador de préstamos',
      monteCarloSimulator: 'Simulador Monte Carlo',
      inflationCalculator: 'Calculadora de inflación',
      investOrPayOff: 'Invertir o pagar deuda',
      allTools: 'Todas las herramientas gratuitas',
      about: 'Sobre nidhi',
      beliefs: 'Principios',
      volunteers: 'Voluntariado',
      beta: "Beta del planificador",
      editorialPolicy: 'Cómo se escriben las lecciones',
      changes: 'Qué ha cambiado',
      accessibility: 'Accesibilidad',
      privacy: 'Privacidad',
      cookieSettings: 'Configuración de cookies',
      thirdParty: 'Licencias de terceros',
    },
    disclaimerShort:
      'nidhi ofrece información y herramientas educativas para ayudarte a entender tu dinero. No es un servicio de asesoría financiera con licencia.',
    disclaimerLong:
      'El contenido y las herramientas son educativos y no deben tomarse como asesoramiento profesional financiero, de inversión ni fiscal. La rentabilidad pasada de cualquier inversión no es indicativa de resultados futuros.',
    copyright: '© {year} nidhi. Todos los derechos reservados.',
  },

  cookie: {
    currentYes: 'Tu elección actual es «Sí».',
    currentNo: 'Tu elección actual es «No».',
    title: 'Opciones de cookies',
    // The space at the end of `textBefore` and the one at the start of
    // `textAfter` are part of the sentence. The opening ¿ sits in `textBefore`.
    textBefore:
      'Este sitio cuenta las visitas a las páginas en cualquier caso, para ver qué resulta útil. ¿Puede el sitio registrar también los ',
    textEmphasis: 'clics',
    textAfter:
      ' y guardar en tu navegador un ID de visitante que enlace tus visitas, para detectar enlaces rotos y diseños que confunden a la gente? Sin anuncios y sin vender datos.',
    privacyLink: 'Mira lo que recoge el sitio →',
    decline: 'No',
    accept: 'Sí',
  },

  theme: {
    groupLabel: 'Tema',
    light: 'Claro',
    lightTitle: 'Tema claro',
    system: 'Sistema',
    systemTitle: 'Seguir el tema del sistema',
    dark: 'Oscuro',
    darkTitle: 'Tema oscuro',
  },

  // There is no Spanish feed (the lessons are English); translated anyway
  // because the catalog mirrors `en` key for key.
  rss: {
    linkTitle: 'nidhi | Lecciones de finanzas personales',
    feedTitle: 'nidhi: lecciones de finanzas personales',
    feedDescription:
      'Educación gratuita en finanzas personales: patrimonio neto, presupuesto, ahorro, inversión y gestión de deudas. Mejora tu educación financiera paso a paso.',
    guidesLinkTitle: 'nidhi | Guías Cómo hacerlo',
    guidesFeedTitle: 'nidhi: guías Cómo hacerlo',
    guidesFeedDescription:
      'Guías breves que responden cada una a una pregunta de dinero de todos los días: la respuesta primero, luego qué comprobar y un enlace a la lección completa.',
  },

  // Page copy, one namespace per page, with the same split-around-the-link
  // shape as the English catalog.

  about: {
    meta: {
      title: 'Sobre nidhi: finanzas personales explicadas | nidhi',
      description:
        'Conoce a quien fundó nidhi, los principios de sus lecciones y herramientas gratuitas y cómo se investigan, revisan y corrigen las lecciones.',
    },
    schema: {
      name: 'Sobre nidhi',
      description:
        'Conoce a quien fundó nidhi, los principios de sus lecciones y herramientas gratuitas y cómo se investigan, revisan y corrigen las lecciones.',
      organization:
        'nidhi.today es educación en finanzas personales para toda la vida laboral: lecciones con fuentes, guías breves y calculadoras gratuitas sobre el dinero del día a día, ahorro, préstamos, inversión, riesgo, impuestos y jubilación.',
      knowsAbout: {
        personalFinance: 'Finanzas personales',
        financialLiteracy: 'Educación financiera',
        netWorthTracking: 'Seguimiento del patrimonio neto',
        multiCurrencyFinance: 'Finanzas en varias monedas',
        financialIndependence: 'Independencia financiera',
        moneyManagement: 'Gestión del dinero',
        saving: 'Ahorro',
        debt: 'Deuda',
        investing: 'Inversión',
        retirementPlanning: 'Planificación de la jubilación',
      },
      breadcrumbHome: 'Inicio',
      breadcrumbAbout: 'Acerca de',
    },
    title: 'Sobre nidhi',
    intro:
      'nidhi trata de finanzas personales, desde entender la primera oferta de tu banco hasta pensar en la planificación patrimonial (testamento y herencia) antes y después de la jubilación.',
    sections: {
      whyIStarted: 'Por qué empecé nidhi',
      howLessonIsMade: 'Cómo se hace una lección',
      checkMyWork: 'Fuentes y correcciones',
      whereItStops: 'Hasta dónde llega nidhi',
    },
    body: {
      sourcesCount:
        'En las {lessons} lecciones publicadas, las listas de lecturas recomendadas remiten a {sources} libros, artículos y páginas de referencia distintos. Este recuento solo incluye las fuentes que figuran en «Suggested reading» (lecturas recomendadas).',
      correctionsCount: {
        one: 'Se ha corregido una lección. La corrección se ve en ella durante tres meses y queda registrada en ',
        few: 'Se han hecho {count} correcciones en las lecciones. Cada una se ve en su lección durante tres meses y queda registrada en ',
        other: 'Se han hecho {count} correcciones en las lecciones. Cada una se ve en su lección durante tres meses y queda registrada en ',
        link: 'la política editorial',
        after: '.',
      },
      whyIStarted: {
        before:
          "Quería una herramienta para gestionar dinero en varias monedas y planificar una vida entre países. No encontré ninguna, así que empecé nidhi. Las lecciones surgieron de mis propias preguntas. Lee ",
        link: 'los principios de nidhi',
        after: '.',
      },
      howLessonIsMade: {
        before:
          'Cada lección parte de una pregunta concreta, la desarrolla con cifras reales y se contrasta con sus fuentes. Las herramientas de IA ayudan a investigar, redactar, editar y comprobar las lecciones, y a crear el sitio y sus herramientas. Lo que produce la IA es un borrador, nunca una fuente. Participo en cada etapa y leo y apruebo cada lección antes de publicarla. El proceso completo está en la ',
        link: 'página de política editorial',
        after: '.',
      },
      checkMyWork:
        'Las herramientas gratuitas te permiten probar los cálculos de las lecciones por tu cuenta. Una lección que se apoya en un estudio lo nombra y enumera sus fuentes en «Suggested reading» (lecturas recomendadas).',
      whereItStops:
        'nidhi explica cómo funciona el dinero; nunca te dirá qué fondo comprar. Esto no es asesoramiento financiero con licencia. Si tu decisión depende de tu residencia fiscal, tu situación legal o tu tolerancia al riesgo, consulta con un profesional acreditado.',
    },
    cta: {
      text: '¿Tienes preguntas, correcciones o simplemente quieres saludar?',
      email: 'Escribe a hello@nidhi.today',
      instagram: 'Instagram @nidhi.today',
    },
    introWho: 'Fundé nidhi y llevo el sitio por mi cuenta desde Praga.',
  },

  /**
   * The beliefs page keeps the English's warm, blunt first person plural.
   * The identity terms are "queer" (used as is in Spanish writing),
   * "neurodivergentes" and "racializadas" for "person of colour", which reads
   * as respectful and current across regions where "de color" can read as
   * dated. "Personas" carries them so no gender is marked.
   */
  beliefs: {
    schema: { foundingLocation: 'Praga' },
    title: 'Los principios de nidhi',
    items: {
      frustration: {
        heading: 'Gestionar el dinero debería ser más sencillo',
        body: 'Deberías poder ver adónde va tu dinero, entender tus opciones y planificar el futuro sin necesitar formación en finanzas.',
      },
      noPlanner: {
        heading: 'Contratar servicios de planificación financiera debería ser una elección',
        body: 'Tanto si empiezas tu primer trabajo como si se acerca tu jubilación, deberías poder entender tus finanzas sin que alguien intente venderte algo.',
      },
      accessibility: {
        heading: 'Todo el mundo debería poder gestionar su propio dinero',
        body: 'Fundé nidhi y la accesibilidad me toca de cerca. Soy una persona queer, neurodivergente y racializada. Las herramientas financieras deben funcionar si tienes daltonismo, usas un lector de pantalla o tienes TDAH o dislexia.',
      },
      freeForever: {
        heading: 'Las lecciones son gratis, para siempre',
        body: 'Si una lección te ayuda a tomar una mejor decisión financiera, ha cumplido su propósito, aunque nunca llegues a usar el planificador.',
      },
      rulesOfThumb: {
        heading: 'Toda regla general necesita un «porqué»',
        body: 'Una regla general es un punto de partida, no una respuesta.',
      },
      noAds: {
        heading: 'Sin anuncios y sin vender tus datos',
      },
      madeInPrague: {
        heading: 'Hecho en Praga, difundido de boca en boca',
        body: 'Fundé nidhi en Praga y lo desarrollo sin capital de riesgo ni equipo de marketing. Si te resulta útil, cuéntaselo a alguien a quien también le pueda servir.',
      },
    },
    /** Each supporting note links to where the reader can check the commitment. */
    inPractice: {
      noPlanner: {
        text: 'Cada lección indica su nivel, para que empieces donde estás, y el glosario explica los términos que usan las lecciones.',
        link: 'Busca un término en el glosario',
      },
      accessibility: {
        text: 'nidhi admite navegación con teclado, el tamaño de texto de tu navegador, movimiento reducido y temas claro y oscuro. El trabajo de accesibilidad continúa.',
        link: 'Ver las pruebas de accesibilidad e informar de un problema',
      },
      freeForever: {
        text: 'Todas las lecciones están disponibles sin cuenta ni pago. Eso no va a cambiar.',
        link: 'Abre la ruta de aprendizaje',
      },
      rulesOfThumb: {
        text: 'Las lecciones explican por qué existe una regla, qué pruebas la respaldan, cuándo falla y cómo influye tu situación.',
        link: 'Lee cómo se escriben y se corrigen las lecciones',
      },
      noAds: {
        text: 'Tus visitas solo se enlazan con tu permiso. Las cifras que escribes en una calculadora se quedan en tu navegador.',
        link: 'Lee el aviso de privacidad y sus cambios con fecha',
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
      title: 'Accesibilidad y cómo avisar de una barrera | nidhi',
      description:
        'Descubre cómo usar nidhi con teclado, texto grande o lector de pantalla, qué cubren las pruebas de accesibilidad y cómo informar de una barrera.',
    },
    schema: {
      name: 'Accesibilidad',
      description:
        'Descubre cómo usar nidhi con teclado, texto grande o lector de pantalla, qué cubren las pruebas de accesibilidad y cómo informar de una barrera.',
      breadcrumbHome: 'Inicio',
      breadcrumbThis: 'Accesibilidad',
    },
    title: 'Accesibilidad',
    intro:
      'Aquí puedes ver cómo usar nidhi con el teclado, texto más grande o un lector de pantalla, qué se comprueba y cómo avisar si algo te impide usar el sitio.',
    sections: {
      works: 'Qué funciona hoy',
      reviewed: 'Pruebas de accesibilidad',
      barriers: 'Barreras conocidas',
      report: 'Informar de una barrera',
    },
    works: {
      textSize: 'El texto crece con el tamaño de texto de tu navegador y con el zoom.',
      keyboard: 'Puedes usar el teclado para moverte entre enlaces, botones y campos de formulario. Un contorno muestra dónde estás. Un enlace al principio de cada página te permite saltar al contenido principal.',
      motion: 'Si tu dispositivo pide movimiento reducido, las animaciones y el desplazamiento suave se desactivan.',
      theme: 'Hay un tema claro y uno oscuro, que se elige con el selector de la parte superior de la página o se toma de tu dispositivo.',
      charts: 'En las herramientas gratuitas, las líneas de un gráfico se distinguen por su trazo además de por el color, y los gráficos se pueden leer con el teclado. El gráfico del saldo pendiente del comparador de préstamos tiene además un control deslizante y botones debajo, para avanzar por los años sin señalar el gráfico.',
      screenReader: 'Las herramientas gratuitas están diseñadas para que los lectores de pantalla anuncien el resultado en una frase breve cuando dejas de escribir y lean el texto de ayuda cuando llegas a un campo.',
      lessons: 'Cada lección empieza con un resumen breve, dice cuánto se tarda en leerla e indica su nivel, para que puedas decidir qué leer antes de empezar.',
      languages: 'Las páginas propias del sitio están en cinco idiomas. Las lecciones están solo en inglés.',
    },
    reviewed: {
      scope: 'Antes de publicar cambios, las pruebas automáticas buscan texto demasiado pequeño, controles difíciles de tocar y contenido que se sale de la pantalla. Se revisan todas las páginas al ancho de un teléfono. También se comprueba la accesibilidad de las herramientas gratuitas en todos los idiomas y en los temas claro y oscuro.',
      limits: 'Estas pruebas pueden pasar por alto problemas. No sustituyen tus comentarios ni las pruebas con un lector de pantalla, un teléfono real o el contraste alto de Windows. Superarlas no garantiza que el sitio funcione para todo el mundo.',
    },
    barriers: {
      intro: 'La lista se revisó por última vez el 23 de diciembre de 2026. Las barreras se añaden al detectarlas y se retiran al resolverlas.',
      none: 'No se conocen barreras en esta versión. Algunas podrían haber pasado inadvertidas.',
    },
    report: {
      before: 'Escribe a quien fundó nidhi a ',
      between: ', envía un mensaje a ',
      afterInstagram: ' en Instagram o ',
      githubLink: 'abre una incidencia en GitHub',
      after: ', con la página y lo que intentabas hacer.',
      diagnosis: 'No hace falta que compartas ningún diagnóstico.',
      setting: 'Si te ayudaría alguna opción de configuración de la página, indica cuál.',
    },
  },

  /**
   * The editorial policy. The five step names match the lessons' own order:
   * the idea, why people use it, the evidence, where it breaks, what depends
   * on you. Headings quoted from English lessons ("Where to check locally",
   * "Suggested reading", "Updated") stay in English with a gloss,
   * because that is what the reader will see on the lesson.
   */
  editorialPolicy: {
    meta: {
      title: 'Política editorial: cómo se escriben las lecciones | nidhi',
      description:
        'Cómo se crea, documenta, revisa y corrige cada lección de finanzas personales de nidhi, cómo se usa la IA y dónde acaba la educación y empieza el asesoramiento.',
    },
    schema: {
      name: 'Política editorial',
      description:
        'Cómo se crea, documenta, revisa y corrige cada lección de finanzas personales de nidhi, cómo se usa la IA y dónde acaba la educación y empieza el asesoramiento.',
      breadcrumbHome: 'Inicio',
      breadcrumbThis: 'Política editorial',
    },
    title: 'Cómo se escriben las lecciones',
    intro:
      {
      before: 'Como persona que fundó nidhi, me responsabilizo de cada lección publicada aquí. Así se investigan, redactan, revisan y corrigen las lecciones. Lee ',
      aboutLink: 'sobre nidhi',
      middle: ' y ',
      beliefsLink: 'los principios de nidhi',
      after: '.',
    },
    sections: {
      howALessonIsBuilt: 'Cinco pasos para cada idea',
      anyCountry: 'Qué cambia según dónde vives',
      sourcesAndFigures: 'De dónde salen las cifras',
      ai: 'Cómo se usa la IA',
      advice: 'Dónde acaba la educación',
      corrections: 'Correcciones',
    },
    body: {
      builtIntro:
        'Cada lección parte de una pregunta que haría una persona real y la trabaja con números de verdad. Cada idea, regla general o práctica habitual pasa por cinco pasos.',
      builtSteps: {
        idea: {
          lead: 'La idea.',
          rest: ' En palabras sencillas, con la jerga definida la primera vez que aparece.',
        },
        why: {
          lead: 'Por qué se usa.',
          rest: ' El problema que resuelve y por qué se extendió.',
        },
        evidence: {
          lead: 'La evidencia.',
          rest: ' Citada y con sus límites: de qué país son los datos, de qué años y qué deja fuera.',
        },
        breaks: {
          lead: 'Dónde falla.',
          rest: ' Las situaciones para las que no se pensó.',
        },
        depends: {
          lead: 'Qué depende de ti.',
          rest: ' El país, lo estables que son tus ingresos, el plazo que tienes, las deudas y los impuestos.',
        },
      },
      builtOutro:
        'Una regla general es un punto de partida, no una respuesta. Las lecciones describen lo que hace mucha gente sin prescribirlo y evitan «siempre» y «nunca» salvo que la evidencia lo sostenga.',
      anyCountry:
        {
        rules: 'Las ideas funcionan igual en todas partes; las normas que las rodean, no. Los impuestos, las cuentas de jubilación, las pensiones y ayudas públicas, la puntuación de crédito, la protección de depósitos y el derecho del consumidor cambian de un país a otro, y a veces dentro de un mismo país.',
        note: 'Cuando una lección depende de estas normas, lo indica. Al final, la nota «Where to check locally» explica dónde puedes consultarlas en tu país.',
        evidence: "Los ejemplos suelen estar en euros: es una elección de moneda, no una señal de que una regla sea europea. La evidencia basada en datos de un solo país, como el historial de la bolsa de EE. UU., se identifica como tal, junto con lo que quizá no diga sobre otros mercados.",
      },
      advice:
        {
        not: 'nidhi no es un servicio de asesoría financiera con licencia, y nada de lo que hay en el sitio es asesoramiento personal financiero, de inversión o fiscal. Las lecciones no recomiendan productos, fondos ni valores concretos.',
        past: 'La rentabilidad pasada de cualquier inversión no es indicativa de resultados futuros.',
        professional: 'Para una decisión que depende de tu residencia fiscal, situación legal o tolerancia al riesgo, un profesional acreditado puede aplicar estas ideas a tus circunstancias.',
      },
      corrections: {
        before:
          '¿Has visto un error, una cifra desactualizada, una afirmación que ya no se sostiene, una cifra sin fuente ni etiqueta, o dos lecciones que se contradicen? Escribe a ',
        after:
          '.',
      },
      builtReadBack: 'Antes de publicar una lección, la releo para comprobar dos cosas: si sus afirmaciones están respaldadas y si alguien que empieza podría seguirla sin un glosario.',
      sources: {
        where: 'Las afirmaciones se apoyan en fuentes primarias y en fuentes secundarias de prestigio: libros consolidados, material de referencia reconocido y datos públicos. Cada lección enumera sus fuentes concretas en «Suggested reading» (lecturas recomendadas).',
        figures: 'Las cifras que podrían llevarte a actuar indican su fuente y qué abarcan, y una misma cantidad tiene el mismo valor en todas las lecciones.',
        labels: 'Los ejemplos resueltos usan números realistas. Una regla general sin una única fuente se señala como tal, y una cifra ilustrativa se presenta como ilustrativa, no como una previsión.',
        rates: 'Los tipos de cambio de las herramientas gratuitas son tipos de referencia de bancos centrales y otras fuentes oficiales, con la fecha en pantalla.',
      },
      ai: {
        uses: "Uso Claude, de Anthropic, y otros agentes de IA para investigar, redactar y editar las lecciones, contrastarlas con esta página y crear el sitio y sus herramientas gratuitas.",
        checks: "Distintos agentes de IA revisan el trabajo de los demás y cuestionan el razonamiento financiero de las lecciones y herramientas. Estas revisiones no pueden sustituir el asesoramiento profesional.",
        person: 'Trato lo que produce la IA como un borrador. Nunca lo cito como fuente. Participo en cada etapa y leo y apruebo cada lección antes de publicarla.',
        privacy: {
          before: 'El sitio no envía a ningún servicio de IA nada de lo que escribes o haces. El ',
          link: 'aviso de privacidad',
          after: ' explica qué recopila el sitio.',
        },
      },
      correctionsHow: 'Si una corrección puede cambiar tu forma de entender algo o una decisión, se cambia la fecha de actualización de la lección. Aparece una nota durante tres meses y la corrección sigue en esta lista.',
      correctionsTypos: 'Corregir errores de escritura no cambia la fecha de actualización.',
    },
  },

  /**
   * The volunteers page (/volunteers/), the call for translators. Language names
   * are not here: they are names, in their own script, from LOCALE_META and the
   * page's list of upcoming editions.
   */
  volunteers: {
    meta: {
      title: 'Ayuda a traducir nidhi: se busca voluntariado | nidhi',
      description:
        '¿Dominas el español, el checo, el maratí u otro de los próximos idiomas a nivel nativo o casi nativo? Ayuda a revisar nidhi y a traducir las lecciones.',
    },
    title: 'Ayuda a traducir nidhi',
    lead:
      'nidhi usa IA para los primeros borradores de las traducciones. Quienes colaboran en la revisión ayudan a que suenen naturales. Si hablas español, checo o maratí a nivel nativo o casi nativo, puedes revisar páginas y herramientas o ayudar a traducir las lecciones, que por ahora solo están en inglés. Se valora la experiencia en finanzas.',
    nowHeading: 'Se necesita ayuda ya',
    nowNote: 'El hindi ya está cubierto.',
    cta: 'Abrir el formulario de voluntariado',
    note: { before: 'El formulario está en inglés y se abre en Google Forms. Qué recoge y cuánto tiempo se guarda: ', link: 'aviso de privacidad', after: '.' },
    nextHeading: 'Próximos idiomas',
    nextNote:
      'Deja tus datos de contacto en el formulario. Quien fundó nidhi te escribirá cuando empiece el trabajo en tu idioma.',
    doHeading: 'Qué harías',
    do: {
      review: 'Revisar las páginas y herramientas del sitio en tu idioma.',
      words: 'Señalar palabras que suenen raras, poco claras o inexactas.',
      lessons: 'Ayudar a traducir las lecciones, para que puedan empezar a aparecer en tu idioma.',
    },
    getHeading: 'Qué recibes',
    get: {
      say: { lead: 'Voz en las palabras:', rest: ' ayuda a decidir cómo explica nidhi el dinero en tu idioma.' },
      credit: {
        lead: 'Crédito, si lo quieres:',
        rest: ' elige el nombre que aparece en el sitio. Varias personas pueden recibir crédito por un mismo idioma, y puedes pedir que se quite en cualquier momento.',
      },
      beta: {
        lead: "Invitación a la beta del planificador, si la quieres:",
        rest: " una opción aparte y opcional en el formulario. Si creas tu cuenta mientras la beta está abierta, recibes, como quienes prueban la beta, las funciones de pago gratis durante 12 meses tras el lanzamiento. ",
        link: "Cómo funciona la beta",
        after: ".",
      },
    },
  },
  beta: {
    meta: {
      title: "Beta gratuita del planificador de finanzas personales | nidhi",
      description: "Anótate para la beta gratuita del planificador de nidhi, solo por invitación. Quienes la prueben tendrán funciones de pago gratis 12 meses tras el lanzamiento.",
    },
    title: "La beta del planificador",
    lead: "El planificador reúne lo que tienes, lo que debes, lo que ganas y lo que prevés gastar. Puedes ver cómo podría cambiar tu patrimonio neto con el tiempo y qué supuestos usa el planificador.",
    opens: 'La beta es gratuita. Está previsto que empiece en el primer trimestre de 2027.',
    language: "La beta se abre primero en inglés. Los demás idiomas se irán añadiendo uno a uno.",
    getHeading: "Qué reciben quienes prueban la beta",
    get: {
      during: { heading: "Durante la beta", text: "Las funciones de pago son gratuitas." },
      freeYear: { heading: "Durante 12 meses tras el lanzamiento del planificador", text: "Las funciones de pago siguen siendo gratuitas. Este es tu año gratuito." },
      after: { heading: "Después de tu año gratuito", text: 'Puedes conservar las funciones de pago a un precio con descuento o pasar al plan gratuito.' },
      noCard: "No necesitarás tarjeta durante la beta ni en tu año gratuito. Solo se te cobrará si decides suscribirte.",
    },
    doesHeading: "Qué hace el planificador",
    currencies: "Puedes usar una moneda o varias.",
    does: {
      today: { lead: "Tu patrimonio neto de hoy.", text: "Es lo que tienes menos lo que debes, en las monedas que elijas. También ves cuánto hay en cada moneda que tienes." },
      years: { lead: "Los próximos años.", text: "Tu patrimonio neto proyectado hacia delante, con los supuestos a la vista." },
      stop: { lead: "Cuándo tus ahorros podrían cubrir tus gastos.", text: "El año en que podría ocurrir, con los supuestos que indiques." },
      whatIf: { lead: "¿Qué pasaría si...", text: "ahorraras más, te bajaran el sueldo, subiera la inflación o bajara la rentabilidad?" },
      plans: { lead: "Los grandes planes.", text: "Qué supone para todo lo demás una casa dentro de cinco años, la matrícula de unos estudios o una boda." },
    },
    notHeading: "Qué no hace",
    not: "No es una app de presupuestos ni un asesor. Tú introduces tus cifras. No se conecta a tu banco, no registra tus gastos y no elige inversiones.",
    endHeading: "Cuando termine tu año gratuito",
    end: {
      remind: 'Cuando tengas una cuenta, recibirás recordatorios en el planificador y por correo 30 días, 14 días y 1 día antes de que termine tu año gratis. Después tendrás dos opciones.',
      keepHeading: "Conservar las funciones de pago",
      keep: 'Tienes hasta 30 días después de que termine tu año gratis para suscribirte con descuento. El pago es anual y el precio se mantiene mientras sigas con la suscripción.',
      cancel: "Si cancelas y vuelves más adelante, pagarás el precio normal.",
      freeHeading: "Pasar al plan gratuito",
      free: "Tus datos se conservan y puedes exportarlos cuando quieras.",
    },
    undecidedHeading: "Aún sin decidir",
    undecided: 'Los precios y la fecha de lanzamiento aún no se han definido. Se anunciarán antes del lanzamiento del planificador.',
    whyHeading: "Por qué unirte",
    why: {
      early: "Ves el planificador antes de que se abra a todo el mundo.",
      shape: 'Tus comentarios ayudan a dar forma al planificador.',
      whole: 'Cada herramienta gratuita responde a una pregunta. El futuro planificador las reunirá para que puedas comparar opciones antes de decidir.',
    },
    howHeading: "Cómo entrar en la beta",
    invite: 'Todas las personas que se apunten a la lista de espera tendrán acceso a la beta del planificador. Las invitaciones se enviarán por etapas.',
    how: {
      join: 'Apúntate a la lista de espera.',
      email: 'Cuando tengas acceso, recibirás un único correo con tu invitación.',
      account: "Crea tu cuenta mientras la beta está abierta. Quien lo hace forma parte de la beta.",
      use: 'Prueba el planificador y cuenta qué le falta.',
    },
  },
  changes: {
    meta: {
      title: 'Qué ha cambiado: pequeñas novedades de nidhi | nidhi',
      description:
        'Qué ha cambiado en nidhi y cuándo: páginas nuevas, correcciones y pequeñas mejoras, lo más reciente primero, en todos los idiomas.',
    },
    title: 'Qué ha cambiado',
    intro:
      'Novedades del sitio, lo más reciente primero. Encontrarás las lecciones nuevas en la ruta de aprendizaje.',
    countOne: '{count} cambio',
    countFew: '{count} cambios',
    countOther: '{count} cambios',
  },

  /**
   * The free tools hub. The two bullets a reader would check against the
   * privacy notice (where the network call goes, what the address carries)
   * are worded to match it.
   */
  freeHub: {
    cta: 'Abrir la herramienta',
    meta: {
      title: 'Calculadoras y herramientas financieras gratuitas | nidhi',
      description:
        'Calculadoras gratis de patrimonio neto en varias monedas, préstamos, inflación, jubilación e invertir o pagar deuda. Sin registro; lo que escribes queda en tu navegador.',
    },
    schema: {
      breadcrumbHome: 'Inicio',
      breadcrumbThis: 'Herramientas gratuitas',
      itemListName: 'Herramientas gratuitas de finanzas personales de nidhi',
      collectionName: 'Herramientas gratuitas de finanzas personales',
    },
    breadcrumb: {
      home: 'Inicio',
      this: 'Herramientas gratuitas',
    },
    title: 'Herramientas gratuitas de finanzas personales que funcionan en tu navegador',
    lead: 'No hace falta registro ni cuenta. Cada calculadora de esta página funciona por completo en tu navegador, así que lo que escribes se queda en tu dispositivo. Cuando hace falta convertir monedas, las herramientas usan tipos de cambio oficiales actualizados.',
    planner: { text: 'Cada herramienta responde a una pregunta. El futuro planificador las reunirá. Se accede a la beta por invitación. Quienes la prueben tendrán las funciones de pago gratis durante 12 meses tras el lanzamiento.', link: "Cómo funciona la beta del planificador" },
    tools: {
      multiCurrencyNetWorth: {
        kicker: 'Una moneda o varias',
        title: 'Calculadora de patrimonio neto',
        desc: 'Añade lo que tienes y lo que debes para ver tu patrimonio neto. Funciona en una moneda o en 38, con tipos de cambio oficiales actualizados, y si tienes varias, muestra qué parte de tu patrimonio está en monedas en las que no gastas.',
      },
      loanComparison: {
        kicker: 'Decisiones de endeudamiento',
        title: 'Comparador de préstamos',
        desc: 'Compara de dos a cinco ofertas de préstamo una al lado de otra. Tasa porcentual anual (APR), costo total del préstamo, escenarios de refinanciación y tabla de amortización por oferta, sin hoja de cálculo.',
      },
      monteCarlo: {
        kicker: 'Proyecciones y jubilación',
        title: 'Simulador Monte Carlo',
        desc: 'Simula miles de resultados posibles para tus ahorros con rentabilidades históricas de los mercados mundiales. Mira un resultado bajo, uno mediano y uno alto, y con qué frecuencia el dinero dura una vez que vives de él.',
      },
      inflation: {
        kicker: 'Los precios con el tiempo',
        title: 'Calculadora de inflación',
        desc: 'Los precios suelen subir un poco cada año, y eso se acumula. Mira qué podría comprar tu dinero más adelante, con la tasa que elijas, cuánto podrían costar las cosas, cuánto vale hoy una cantidad de antes y si tu subida salarial sigue el ritmo. Para cantidades del pasado, puede usar la inflación anual real de tu país, del Banco Mundial, en la mayoría de los países.',
      },
      investOrPayOff: {
        kicker: 'Deuda o inversión',
        title: 'Invertir o pagar deuda',
        desc:
          'Compara pagar antes una deuda con invertir el mismo dinero cada mes, en la misma fecha y descontada la inflación de tu país. Un rango de resultados según la historia de las bolsas mundiales, no una única rentabilidad supuesta.',
      },
    },
    how: {
      title: 'Cómo funcionan estas herramientas',
      browser: {
        strong: 'Todos los cálculos se hacen en tu navegador.',
        rest: ' Los números que escribes, los valores que subes y cualquier resultado se quedan en tu dispositivo. No se envían a nidhi ni a ningún tercero.',
      },
      // The link between `before` and `after` is a product name held by the
      // component; the spaces live at the ends of the two fragments.
      rates: {
        strong: 'Tipos de cambio oficiales actualizados cuando hacen falta.',
        before: ' Cuando una herramienta necesita convertir monedas, tu navegador obtiene los tipos de referencia de la API de ',
        after: ' (un servicio gratuito y abierto que reúne los tipos de cambio que publican bancos centrales y otras fuentes oficiales). La solicitud solo incluye la moneda en la que gastas, no los datos de tus activos.',
      },
      noSignup: {
        strong: 'Sin registro, sin cuenta y sin correo electrónico.',
        rest: ' Puedes usar las herramientas directamente desde la página. Mientras usas una herramienta, no se escribe nada en la dirección de la página. Un enlace para compartir opcional lleva tus datos después del signo #, una parte de la dirección que los navegadores nunca envían a un servidor, así que tú decides si compartes y con quién.',
      },
    },
    footer: {
      before: '¿Quieres saber el razonamiento detrás de estas herramientas? Lee la ',
      blogLink: 'ruta de aprendizaje',
      middle: ', el temario en el que se basan, o ',
      beliefsLink: 'los principios de nidhi',
      after: '.',
    },
  },

  privacy: {
    meta: {
      title: 'Aviso de privacidad: cómo trata nidhi tus datos | nidhi',
      description:
        'Aviso de privacidad de nidhi.today en lenguaje claro: qué recopilamos, por qué, dónde se guarda y cómo deshacerte de ello.',
    },
    schema: {
      name: 'Aviso de privacidad: cómo trata nidhi tus datos',
      description:
        'Aviso de privacidad de nidhi.today en lenguaje claro: qué recopilamos, por qué, dónde se guarda y cómo deshacerte de ello.',
      breadcrumbHome: 'Inicio',
      breadcrumbThis: 'Privacidad',
    },
    title: 'Aviso de privacidad',
    intro:
      'Este aviso cubre nidhi.today. El planificador aún no se ha lanzado. Las secciones sobre el planificador se aplicarán a partir del lanzamiento.',
    quick: {
      title: 'En pocas palabras',
      tools: {
        question: '¿Puede nidhi ver las cifras que ingreso?',
        before: 'No. Las ',
        link: 'herramientas gratuitas',
        after: ' hacen los cálculos en tu navegador. Si compartes un enlace, una hoja de cálculo o un PDF, otras personas podrían ver tus cifras.',
      },
      consent: {
        question: '¿Qué pasa si elijo «No» en el aviso de cookies?',
        answer: 'PostHog EU sigue recibiendo datos básicos de la visita y algunas opciones que eliges en las herramientas, como la moneda. Con «Sí» también registra los clics y usa un identificador de navegador para vincular tus visitas. Elegir «No» en la configuración de cookies al pie de la página elimina ese identificador y detiene el registro de clics. Los eventos anteriores se conservan.',
      },
      sale: {
        question: '¿Vende nidhi mis datos o graba mi pantalla?',
        answer: 'No. No hay anuncios y nidhi no vende tus datos ni graba tu pantalla.',
      },
      signup: {
        question: '¿Qué pasa con mi correo si me registro?',
        before: 'Si te suscribes al boletín o te apuntas a la lista de espera del planificador, nidhi ',
        link: 'guarda tu correo, la página de registro y la fecha y hora en Google Workspace',
        after: '. Elijas lo que elijas en el aviso de cookies, nidhi registra las altas, confirmaciones y bajas del boletín con un código creado a partir de tu correo. Solo si eliges «Sí» se vinculan a ese código tus visitas a las páginas.',
      },
      rights: {
        question: '¿Cómo puedo ver mis datos o eliminarlos?',
        email: 'Escribe a nidhi',
        before: ' para ',
        request: 'pedir una copia o la eliminación de tus datos',
        middle: '. Los eventos de analítica ',
        retention: 'se eliminan a los 12 meses',
        after: '. En este sitio solo podemos identificar como tuyos los eventos vinculados a tu código del boletín.',
      },
    },
    // The trailing space is the one before the date.
    updatedLabel: 'Última actualización: ',
    updatedLink: 'ver qué cambió',
    englishIsAuthoritative:
      'Este aviso está redactado en inglés, y la versión en inglés es la que prevalece. La traducción está aquí para que puedas leerlo en tu idioma.',
    sections: {
      collect: 'Qué recopilamos y cuándo',
      why: 'Por qué lo recopilamos',
      whereItLives: 'Dónde se guarda',
      whatWeDontDo: 'Lo que no hacemos',
      retention: 'Cuánto tiempo lo conservamos',
      rights: 'Tus derechos',
      children: 'Menores',
      whoWeAre: 'Quiénes somos',
    },

    lead: {
      always: 'Siempre, para que el sitio funcione y siga mejorando:',
      // Quotes the Spanish cookie banner's accept button (cookie.accept).
      withConsent: 'Solo si haces clic en «Sí» en el aviso de cookies:',
      newsletter: 'Si te suscribes al boletín del blog:',
      waitlist: 'Si te apuntas a la lista de espera del planificador:',
      volunteers: 'Si te ofreces para ayudar a traducir el sitio:',
      planner: 'En el planificador de app.nidhi.today:',
      consentChoice: 'Tu respuesta en el aviso de cookies:',
      browserOnly: 'Guardado solo en tu navegador, nunca se nos envía:',
    },

    collect: {
      pageviews: {
        before: 'Eventos de visita y de salida de página, a través de ',
        link: 'PostHog Cloud EU',
        after:
          '. Eso incluye la URL que visitaste, la URL desde la que llegaste, tu país aproximado (deducido de tu dirección IP, que PostHog descarta después) y tu navegador, sistema operativo y tamaño de ventana. Sin nombre, sin correo electrónico, sin cuenta. Un ID aleatorio une los eventos de la página en la que estás; salvo que digas que sí en el aviso de cookies, dura solo mientras estás en esa página y nunca se guarda en tu navegador, así que tus visitas no quedan enlazadas entre sí. Lo mismo vale para los eventos de las herramientas de abajo. Dos tipos de página no envían ninguno: los enlaces cortos que te llevan a otra página (el evento de visita lo envía la página a la que llevan) y una página interna para crear códigos QR, sin enlaces desde el sitio, que no carga ninguna analítica y crea los códigos en el propio dispositivo.',
      },
      freeTools: {
        before:
          'Eventos de interacción en las páginas de herramientas gratuitas. En el comparador de préstamos: qué moneda eliges; si cambias una oferta entre calcular el plazo y la cuota mensual, o entre una tasa fija y una que cambia; que añades o quitas una oferta (con cuántas hay y qué posición ocupa, de la A a la E, nunca su nombre); qué pestaña de resultados abres, y qué oferta eliges allí o de cuál abres los detalles; que cambiaste el horizonte o un ajuste de la refinanciación (qué ajuste, nunca su valor); que un campo quedó sin validar (cuántas ofertas, qué posición y qué tipo de problema); si abres el cuadro para compartir, copias el enlace para compartir o abres una vista compartida (cuántas ofertas contiene y su fuente de campaña); y si restableces el formulario. ',
        strong: 'Los valores financieros que escribes nunca se envían',
        after:
          ': ni la cantidad del préstamo, ni la tasa de interés, ni las comisiones, ni el nombre de la entidad financiera. La razón de ser de la calculadora es que los cálculos se hacen en tu navegador.',
      },
      toolAddresses:
        'En todas las herramientas gratuitas, la dirección de la página nunca lleva lo que escribes, así que la URL de la página que queda registrada en la analítica tampoco puede llevarlo. Las herramientas no escriben tus datos en la dirección mientras las usas. Un enlace para compartir los lleva después del signo #, una parte de la dirección que los navegadores nunca envían a un servidor, y la página los saca de la barra de direcciones antes de que empiece la analítica. Como medida de respaldo, el script de analítica elimina todo salvo los parámetros de campaña (utm_source y similares) de cualquier dirección de una herramienta gratuita antes de enviar un evento.',
      toolExports:
        'Todas las herramientas gratuitas pueden descargar una hoja de cálculo con sus resultados o crear un informe en PDF: un resumen breve de los resultados que el cuadro de impresión de tu navegador imprime o guarda como PDF. Las dos cosas se crean en tu navegador y nunca se suben. El archivo o la copia impresa contiene los valores que escribiste y, una vez guardado, queda fuera de nuestro alcance (tu carpeta de descargas, carpetas sincronizadas, copias de seguridad, otras apps), así que no podemos verlo ni borrarlo. Tu navegador puede añadir la dirección de la página y la fecha en el encabezado o el pie de una copia impresa; puedes desactivarlo en el cuadro de impresión. Usar cualquiera de las dos envía un evento que dice cuál de las dos usaste, y nada más.',
      netWorth: {
        before:
          'Eventos de interacción en la calculadora de patrimonio neto: en qué moneda gastas; que añades o quitas una fila, o subes o descargas un archivo CSV (con el número de filas; si un archivo no pudo leerse entero, cuántas líneas fallaron y qué tipo de problema tenía la primera); que los tipos de cambio no se cargaron (con la moneda en la que gastas y uno de unos pocos motivos fijos) y si lo vuelves a intentar; si abres el cuadro para compartir, qué tipo de enlace copias (con cantidades o sin ellas) y si abres una vista compartida (con su tipo, cuántas monedas contiene y su fuente de campaña); y si restableces el formulario. ',
        strong: 'Los nombres, las cantidades y los totales que escribes nunca se envían.',
      },
      monteCarlo: {
        before:
          'Eventos de interacción en el simulador Monte Carlo: qué moneda eliges, qué ajuste de rentabilidad y qué número de trayectorias simuladas escoges, si activas o desactivas los retiros, si abres la tabla de resultados, si copias el enlace para compartir y si restableces el formulario. ',
        strong: 'Las cantidades, los años, las comisiones y la combinación de activos que escribes nunca se envían.',
      },
      inflation: {
        before:
          'Eventos de interacción en la calculadora de inflación: qué pregunta eliges («Poder de compra futuro», «Costo futuro», «Del pasado a hoy», «¿Sigue el ritmo?»), qué moneda eliges y de qué país quieres ver la historia, si usas la media de un país como tasa, si copias el enlace para compartir y si restableces el formulario. Elegir un país carga su historia desde el propio nidhi.today, nunca desde el Banco Mundial. ',
        strong: 'Las cantidades, las tasas y los años que escribes nunca se envían.',
      },
      investOrPayOff: {
        before:
          'Eventos de interacción en la calculadora de invertir o pagar deuda: que se mostró una comparación, si copias el enlace para compartir, si exportas una hoja de cálculo o un PDF, si reinicias el formulario y si abres una vista compartida, con su fuente de campaña. A diferencia de las otras herramientas, ninguno lleva una elección tuya: ni el país, ni la moneda, ni la opción de rentabilidad, ni la fecha de comparación. Aunque elijas «Sí», no se registran los clics dentro del formulario de la calculadora. Al elegir un país, su historia de inflación se carga desde el propio nidhi.today, nunca desde el Banco Mundial. ',
        strong: 'La deuda, las cuotas, las tasas, las cantidades, las comisiones y los impuestos que escribes nunca se envían.',
      },
      campaigns: {
        before: 'Parámetros de campaña (',
        middle: ', ',
        after: ', etc.) si llegaste desde un enlace etiquetado por nosotros o por otra persona.',
      },
      lessonShare:
        'Compartir o guardar una lección: la hoja de compartir del sistema se abre solo cuando tocas Share, y el enlace y el título van a la aplicación que elijas. Los enlaces de WhatsApp y de correo contactan con esos destinos solo cuando los tocas. Un enlace compartido o copiado con estos botones lleva parámetros de campaña que dicen solo que se compartió y cómo, nada sobre ti, y cuando alguien lo abre, su evento de visita los incluye. Save as PDF usa la ventana de impresión de tu navegador en tu dispositivo y no sube nada. Para explicar qué hacer en el navegador de una aplicación que no puede imprimir, la página lee el nombre de tu navegador en tu dispositivo y no envía el resultado.',
      consentClicks:
        'Con tu permiso, PostHog registra los clics en elementos de la página, incluso en los que no responden («clics muertos»). Se excluyen los botones «Sí» y «No». Lo usamos para detectar enlaces rotos y diseños que confunden a la gente. No registramos en absoluto mediciones de velocidad de página ni errores del navegador. Un clic se describe solo con la etiqueta que el sitio da al elemento (su data-attr), el tipo de elemento y su orden entre los elementos cercanos, nunca con su texto, su etiqueta de accesibilidad ni ningún otro atributo, que podría contener lo que escribiste.',
      consentVisitorId:
        'Un ID de visitante aleatorio que PostHog guarda en tu navegador (localStorage), para enlazar tus visitas entre sí. No contiene nombre ni correo, pero como enlaza tus visitas a lo largo del tiempo, distingue tu navegador de los demás. Eso lo hace seudónimo, no anónimo, y por eso espera a tu sí. Si después dices que no, se elimina; a partir de ahí, el ID dura solo mientras estás en cada página, así que los eventos posteriores no se enlazan con los anteriores.',
      planner: {
        anonymous:
          'Salvo que digas que sí a la pregunta sobre cookies del propio planificador: visitas a páginas y eventos de uso, como qué pantalla abriste o que añadiste una cuenta, calculaste una proyección o guardaste un escenario hipotético. Esos eventos registran las cantidades solo como rangos aproximados. No llevan nombre, correo ni ID de cuenta, y cada ID de cuenta o de elemento en la dirección de una página se sustituye antes de enviar nada. No se guarda nada en tu navegador para ellos.',
        consented:
          'Solo si dices que sí ahí: los mismos eventos, enlazados con un código creado a partir de tu cuenta, para que podamos ver dónde se atasca una persona a lo largo de sus visitas. El código no contiene tu nombre, correo ni ID de cuenta y no se puede volver a convertir en ellos, pero podemos relacionarlo con tu cuenta cuando nos pidas encontrar o borrar tus eventos. Entonces PostHog guarda en tu navegador un ID de visitante aleatorio para unir tus visitas.',
      },
      consentChoice: {
        before: 'Se guarda en el localStorage de tu navegador, solo para este sitio: la respuesta, en ',
        middle: ' y, en ',
        after:
          ', la fecha que se usa para decidir cuándo volver a preguntar. Solo contiene «accepted» o «declined» y esa fecha, y nunca se envía a ningún sitio. El aviso vuelve a preguntar pasado un año. Puedes cambiar tu respuesta en cualquier momento en «Configuración de cookies».',
        older:
          'Del 6 de noviembre al 23 de diciembre de 2026, la respuesta se guardaba en una cookie para nidhi.today y sus subdominios, cuando tu navegador permitía cookies. La próxima vez que visites el sitio, este intentará pasar esa respuesta a localStorage y borrar la cookie. Si tu navegador no permite que el sitio guarde tu respuesta, el aviso vuelve a preguntar en cada visita.',
        planner: 'Tu respuesta aquí no se aplica al planificador. Cuando el planificador se lance, preguntará por su cuenta.',
      },
    },

    newsletter: {
      email: 'Tu dirección de correo electrónico.',
      page: 'La página desde la que te suscribiste (para saber si te trajo la lista de lecciones o una lección o guía concreta).',
      timestamps: 'La fecha y hora en que te suscribiste, confirmaste y (si lo haces) cancelaste la suscripción.',
      status: 'El estado de tu suscripción: pendiente, confirmada o cancelada.',
      analytics:
        'Los eventos propios del boletín (te suscribiste, confirmaste o te diste de baja) se registran en PostHog con un código creado a partir de tu dirección de correo (un hash SHA-256), para saber cuánta gente confirma. Solo con un sí en el aviso de cookies, suscribirte enlaza también las páginas vistas en este navegador con ese código, para saber qué páginas llevan a la gente a suscribirse.',
      total:
        'Si se suscribe y confirma suficiente gente, el sitio puede mostrar el total de suscripciones confirmadas, redondeado hacia abajo. Nunca muestra ninguna dirección de correo ni si una persona concreta se ha suscrito.',
      from: {
        before: 'Los correos del boletín llegan desde ',
        after: '. Añádela a tus contactos para que los avisos de nuevas lecciones y guías lleguen a tu bandeja de entrada.',
      },
    },
    waitlist: {
      email: 'Tu dirección de correo electrónico.',
      page: 'La página desde la que te apuntaste.',
      timestamp: 'La fecha y hora en que te apuntaste.',
      singleOptIn: 'No hace falta confirmar por correo. Cuando te llegue la invitación, el planificador registrará su estado como se explica más abajo.',
      invites:
        'Para enviar por etapas las invitaciones a la beta, alguien con acceso de administración en nidhi consulta la lista desde las herramientas de administración del planificador. Estas acceden a la hoja mediante un enlace protegido con una clave secreta que se queda en el servidor del planificador y nunca se muestra a quien administra la lista. El planificador solo recibe tu correo, la página de registro y la fecha y hora. Todas las personas de la lista tendrán acceso. Quien administra la lista envía las invitaciones por etapas. La invitación es el único correo de la lista de espera.',
      from: {
        before: 'El correo de invitación llegará desde ',
        after: '. Añádela a tus contactos para que no acabe en spam.',
      },
    },
    volunteers: {
      form:
        'La página de voluntariado en nidhi.today/volunteers/ forma parte de este sitio. Como las demás páginas del sitio, envía un evento de visita y de salida de la página. Su botón abre un formulario de Google gestionado por nuestra cuenta de Google Workspace; si aceptas el aviso de cookies, el clic en ese botón se registra por su etiqueta, volunteers-form. Tus respuestas solo llegan a Google cuando envías el formulario. No necesitas iniciar sesión, y tu cuenta de Google no forma parte de las respuestas que recibimos.',
      answers:
        'Tu dirección de correo electrónico y lo que decidas contarnos: el nombre para el crédito, qué idiomas, si tienes formación en finanzas (y una nota sobre ella, si la añades), cómo quieres ayudar, si quieres crédito en el sitio y tu nivel en cada idioma.',
      consent:
        'Tu consentimiento para que te contactemos por correo electrónico sobre la traducción, si además pediste que te invitemos a la beta del planificador (una opción aparte y opcional) y la hora a la que enviaste el formulario.',
      credit:
        'Si pides crédito, el nombre que nos diste puede aparecer en el sitio, junto a las demás personas que ayudaron con ese idioma. Puedes cambiarlo o pedir que lo quitemos en cualquier momento.',
      agreement:
        'Si luego colaboras, te pedimos por correo permiso para publicar tu trabajo. Tu respuesta es el registro de ese permiso: tu nombre legal, tu dirección de correo, el texto que aceptaste y la fecha. Se queda en nuestro correo de Google Workspace, nunca lo publicamos y lo usamos solo para demostrar que diste el permiso.',
      review:
        'Una vez que nos das ese permiso, te enviamos un enlace a tu propia copia de una hoja de revisión en Google Sheets, en nuestra cuenta de Google Workspace. Contiene los textos del sitio, o los términos de un glosario, y lo que añadas: para cada fila, tu valoración, cualquier sugerencia y su motivo, y si usaste IA o una herramienta de traducción. Tu copia se comparte como «cualquier persona con el enlace puede editar», así que no necesitas iniciar sesión, y no damos su enlace a nadie más. Quien reciba el enlace puede abrirla, copiarla, descargarla y cambiarla, así que te pedimos que no lo compartas.',
      reviewIdentity:
        'Si abres la hoja con la sesión iniciada en una cuenta de Google, Google puede mostrar el nombre de esa cuenta a nidhi y a cualquier otra persona que tenga el enlace, por ejemplo en el historial de versiones de la hoja o en un comentario. Sin sesión, puedes aparecer en su lugar como un animal anónimo. No te pedimos que inicies sesión.',
      reviewSubmit:
        'Cuando nos dices por correo que terminaste un lote, guardamos una copia de él tal como estaba, en una hoja privada propia, con nuestras notas sobre lo que sugeriste y valoraste, y las fechas. Solo nidhi puede abrirla. Un código breve, no tu nombre, vincula tu copia de revisión contigo; el vínculo entre el código y tú se guarda en la hoja privada que contiene tus respuestas del formulario.',
      reviewShared:
        'Si más de una persona voluntaria trabaja en un idioma, podemos enviar a cada una una hoja aparte con las sugerencias y los motivos de las demás, tras quitar nombres, direcciones de correo y cualquier otra cosa que identifique a la persona, con una etiqueta que cambia en cada ronda. En un grupo pequeño, alguien podría aun así adivinar quién escribió qué.',
      followUp:
        'En la hoja privada que contiene tus respuestas del formulario también anotamos el estado del seguimiento, la fecha de nuestro último contacto contigo y el código de cualquier copia de revisión que te enviemos, para gestionar las respuestas y aplicar el plazo de conservación indicado más abajo. Cada respuesta nueva nos envía un aviso que no incluye ninguna de tus respuestas. Una persona lee cada respuesta, y nada ocurre de forma automática: ni respuestas, ni decisiones, ni créditos, ni altas en la beta.',
      invites:
        'Si marcaste la casilla de la beta, alguien con acceso de administración en nidhi puede consultar tu correo y la fecha y hora en que enviaste el formulario para mandarte la invitación. Lo hace desde las herramientas de administración del planificador con el mismo tipo de enlace protegido. El planificador solo recibe esos dos datos de quienes marcaron la casilla. Las demás respuestas quedan en la hoja. Las invitaciones se envían por etapas desde administración. La invitación es el único correo que recibirás por marcar esa casilla.',
      google:
        'La página del formulario es de Google, así que mientras lo rellenas se aplican las condiciones y la política de privacidad de Google.',
    },
    browserStorage: {
      theme: { before: 'Tu preferencia de tema claro, oscuro o del sistema (', after: ').' },
      internal: {
        before: 'Solo para el equipo de nidhi: un indicador (',
        after:
          ') que se activa al abrir una página desde un enlace especial, para que no se cuenten nuestras propias visitas. Mientras está activo, no se ejecuta ninguna analítica en ese navegador.',
      },
      reading: {
        before: 'Qué lecciones has leído (',
        after:
          '), para marcar las lecciones leídas y sugerirte la siguiente en la ruta de aprendizaje.',
      },
      subscription: {
        before: 'Si has confirmado tu suscripción al boletín (',
        after:
          '), para dejar de mostrarte el formulario de suscripción en cada página una vez completada la doble confirmación. Solo se guarda cuando haces clic en el enlace de confirmación de tu correo; nunca contiene tu dirección de correo electrónico.',
      },
      dismissed: {
        before: 'Si has cerrado el aviso de suscripción al boletín (',
        after:
          '), para respetar tu decisión de no volver a verlo durante un tiempo. Solo contiene un tipo de cierre y una fecha y hora, sin dirección de correo ni datos personales.',
      },
      waitlistSignedUp: {
        before: 'Si te has apuntado a la lista de espera del planificador (',
        after:
          '), para dejar de mostrarte el formulario de la lista de espera en futuras visitas. Solo contiene un indicador de estado y una fecha y hora, nunca tu dirección de correo electrónico.',
      },
    },
    clearsEverything: 'Si borras los datos del sitio en tu navegador, todo lo de esta lista desaparece al instante. Eso no borra los eventos ya enviados a PostHog: en el planificador, pídenos que encontremos y borremos los tuyos; en este sitio solo podemos identificarlos si están enlazados con tu código del boletín.',

    why: {
      analytics: {
        lead: 'Analítica:',
        rest: ' para averiguar qué lecciones y guías ayudan de verdad a la gente y en cuáles se pierde a mitad de camino. No podemos arreglar lo que no vemos.',
      },
      newsletter: {
        lead: 'Boletín:',
        rest:
          ' para enviarte un correo cuando se publica una nueva lección o guía, más un recordatorio si empiezas a suscribirte pero no confirmas en 3 días (enviado entre las 9:00 y las 12:00, hora de Praga). Ningún otro correo. Sin promociones, sin secuencias de «te echamos de menos», sin promoción cruzada de otros productos.',
      },
      waitlist: {
        lead: 'Lista de espera:',
        rest: ' para enviarte exactamente un correo cuando se abra tu acceso al planificador de nidhi: tu invitación a la beta. Nada más. Ni un boletín, ni una secuencia automática de correos, ni promoción cruzada.',
      },
      volunteers: {
        lead: 'Voluntariado:',
        rest: ' para entender qué idiomas hablas, tu nivel y tu formación en finanzas, contactarte sobre la traducción, revisar y mejorar contigo los textos del sitio, darte crédito en el sitio si lo pediste, invitarte a la beta del planificador cuando abra si lo pediste y, si colaboras, conservar el registro de tu permiso. Nada más.',
      },
      localPreferences: {
        lead: 'Preferencias locales:',
        rest: ' para que el sitio te resulte coherente sin tener que consultar a un servidor. Todo eso se queda en tu dispositivo.',
      },
    },

    where: {
      processors: {
        posthog: {
          name: 'PostHog Cloud EU',
          rest: ' (Fráncfort, Alemania): nuestro encargado del tratamiento para la analítica. La grabación de sesiones está desactivada. Elijas lo que elijas en el aviso de cookies, PostHog registra las altas, las confirmaciones y las bajas del boletín con un código creado a partir de tu correo electrónico. Usamos estos datos para saber cuántas personas confirman la suscripción. En el planificador, con tu sí, los eventos se enlazan con el código de cuenta descrito arriba.',
        },
        google: {
          name: 'Google Workspace',
          before: ' (regiones de Google Cloud en la UE): nuestras direcciones de correo (',
          middle: ' para contacto general y soporte, ',
          after:
            ' para correos automáticos del producto, como invitaciones a la beta y envíos del boletín) y la hoja de Google Sheets que guarda las suscripciones al boletín y las altas en la lista de espera (en pestañas separadas), y el formulario de Google para quienes se ofrecen a traducir, con la hoja donde se guardan sus respuestas. Esas hojas son privadas: quien tiene acceso de administración en nidhi puede leerlas directamente, y el servidor del planificador solo puede obtener los campos descritos en la lista de espera y en el formulario de voluntariado. Las copias de revisión del voluntariado también están en esta cuenta, pero no son privadas de esa manera: cualquier persona con el enlace de una copia puede abrirla y editarla, como se describe en el formulario de voluntariado. Los lotes guardados, nuestras notas sobre ellos y el registro de los textos publicados son privados.',
        },
        planner: {
          name: 'DigitalOcean',
          rest:
            ' (Fráncfort, Alemania; región FRA1, en la UE): está previsto que aloje la base de datos del planificador cuando el planificador esté en marcha. Hasta entonces no se guarda nada allí. Esa base de datos guardará solo las direcciones de correo que invita alguien con acceso de administración y los registros de invitación descritos en «Cuánto tiempo lo conservamos». Los datos de cuenta los cubrirá el aviso de privacidad del propio planificador.',
        },
        github: {
          name: 'GitHub Pages',
          rest: ' (un servicio de GitHub / Microsoft): aloja los archivos estáticos de este sitio web. GitHub conserva durante poco tiempo registros de acceso al servidor para prevenir abusos. No los leemos ni recibimos copias.',
        },
        browser: {
          name: 'Tu navegador',
          rest: ': para las preferencias locales indicadas arriba.',
        },
      },
      thatIsAll:
        'Estos son los servicios que tratan datos para todo lo que describe este aviso. No hay otro encargado del tratamiento escondido en una nota al pie.',
      frankfurter: {
        lead: 'Un servicio al que tu navegador se conecta directamente: Frankfurter',
        rest: ', un servicio gratuito y abierto que reúne los tipos de cambio que publican bancos centrales y otras fuentes oficiales. Tu navegador le pide los tipos más recientes cuando abres la calculadora de patrimonio neto (y otra vez si cambias allí la moneda de tus gastos). La solicitud solo incluye códigos de moneda, nunca tus cantidades ni nada que hayas escrito, y la respuesta es una tabla con los tipos de muchas monedas, de la que la calculadora conserva las que ofrece. Como cualquier solicitud que hace tu navegador, le muestra a Frankfurter tu dirección IP y el tipo de navegador. Va directamente de tu navegador a Frankfurter, así que nosotros nunca la vemos, y Frankfurter es independiente de nosotros: lo que conserve depende de ellos.',
      },
    },

    dontDo: {
      ads: 'No mostramos anuncios. Ninguna tecnología publicitaria en este sitio.',
      sell: 'No vendemos, alquilamos, licenciamos ni redistribuimos tus datos a nadie.',
      crossSite:
        'No te rastreamos en los sitios web de otras empresas. Sin píxel de Facebook, sin etiqueta de Google Ads, sin LinkedIn Insight, sin píxel de TikTok, sin retargeting de ningún tipo.',
      screen: 'No usamos grabación de sesiones ni analítica para capturar tu pantalla, tus pulsaciones de teclado, los valores de los formularios ni un registro continuo de tu desplazamiento, ni en este sitio ni en el planificador.',
      replies: 'Las respuestas a los correos del boletín llegan a una persona en hello@nidhi.today, que las lee. Nunca las introducimos en ningún sistema de analítica ni de publicidad.',
      imports: 'No importamos la lista del boletín a otras herramientas ni sistemas de envío de correos. Cuando lo pide alguien con acceso de administración, el planificador lee los datos limitados de la lista de espera y de la lista de personas voluntarias interesadas en la beta, descritos arriba, para gestionar las invitaciones. En su base de datos solo se guardan las direcciones que invita alguien con acceso de administración, junto con los registros de invitación.',
    },

    retention: {
      analytics: {
        lead: 'Eventos de analítica:',
        rest: ' 12 meses (el plazo de conservación predeterminado de PostHog; no lo hemos ampliado), y después se eliminan automáticamente. Esto incluye también los eventos del planificador.',
      },
      newsletter: {
        lead: 'Suscripciones al boletín:',
        rest: ' mientras mantengas la suscripción, y hasta 30 días después de que canceles la suscripción, para asegurarnos de que no te llegue ni un correo más por error. Pasado ese tiempo, se elimina la fila.',
      },
      waitlist: {
        lead: 'Altas en la lista de espera:',
        rest: ' hasta que enviemos el correo de invitación y hayas tenido tiempo de actuar, o hasta que nos pidas que te eliminemos. Escríbenos cuando quieras.',
      },
      volunteers: {
        lead: 'Respuestas del formulario de voluntariado:',
        rest: ' hasta que nos pidas que las eliminemos, o dos años después de nuestro último contacto contigo, lo que ocurra antes. Lo mismo vale para tus copias de revisión, los lotes guardados y nuestras notas sobre ellos, y las hojas aparte que mostraron tus sugerencias a otras personas voluntarias: un lote que envías cuenta como contacto, revisamos cada mes lo que tenga más de dos años y, cuando nos lo pides, eliminamos todos esos archivos en un plazo de 30 días. También eliminamos una copia de revisión cuando los cambios de su ronda ya están en el sitio. Al eliminar un archivo entero, se elimina también su historial de versiones. Después de vaciar la papelera de Drive, Google permite a quien tiene nuestro acceso de administración restaurar un archivo eliminado durante 25 días como máximo; después desaparece para siempre. No podemos recuperar las copias que alguien con el enlace haya hecho por su cuenta. El crédito en el sitio se mantiene hasta que nos pidas quitarlo. El registro de tu permiso se conserva mientras usemos tu trabajo y, después, solo el tiempo razonablemente necesario para formular, ejercer o defender reclamaciones legales. Para los textos tuyos que publicamos, ese registro indica también qué texto era, de qué lote salió y cuándo lo enviaste, vinculado a tu respuesta en la que diste el permiso; el resto del lote no se conserva.',
      },
      invites: {
        lead: 'Invitaciones a la beta del planificador:',
        rest:
          ' cuando alguien con acceso de administración te invita desde cualquiera de las dos listas, el planificador guardará tu correo electrónico, cuándo se creó la invitación, su caducidad, si se retiró o se usó y qué cuenta la usó. Quien tiene acceso de administración puede añadir además una nota breve a la invitación, por ejemplo para quién es; solo la ven quienes administran nidhi, y se elimina con el registro. Los registros de invitaciones sin usar se eliminan 30 días después de que caduquen o se retiren. Una invitación sin fecha de fin se conserva hasta que se retire o se use. Los registros de invitaciones usadas se eliminan junto con la cuenta. Para que lo eliminemos antes, escríbenos a hello@nidhi.today: eso incluye tanto la entrada de la hoja como el registro del planificador.',
      },
      bounced: {
        lead: 'Correos rebotados o no válidos:',
        rest: ' se eliminan en cuanto los detectamos, normalmente en una semana.',
      },
      sendRetry: {
        lead: 'Correos de una lección que no se pudieron enviar:',
        rest: ' si el correo de una lección no se te puede enviar, el script del boletín guarda un código corto creado a partir de tu dirección (parte de un hash SHA-256, nunca la dirección), cuántas veces lo intentó y el tipo de error. Los errores desconocidos se reintentan en ejecuciones posteriores, hasta tres intentos en total; las direcciones rechazadas por el servicio de correo no se reintentan. Estas notas se borran en cuanto esa lección ha llegado a todas las personas suscritas a las que se puede enviar.',
      },
      visitorId: {
        lead: 'Tu ID de visitante de PostHog (solo con tu sí):',
        rest: ' hasta que borres los datos de tu navegador, o hasta que digas que no en el aviso de cookies, lo que lo elimina.',
      },
      consentCookie: {
        lead: 'Tu respuesta en el aviso de cookies:',
        rest: ' un año desde tu elección, o hasta que borres los datos de tu navegador. Una nueva elección vuelve a empezar el año.',
      },
      localStorage: {
        lead: 'Tus preferencias locales:',
        rest: ' hasta que borres los datos de tu navegador. Nosotros nunca las vemos.',
      },
    },

    rights: {
      intro:
        'Según el RGPD (y normativas similares), tienes derecho a preguntarnos qué datos tenemos sobre ti, a rectificarlos, a exportarlos, a limitar cómo los usamos, a oponerte a su uso o a suprimirlos.',
      unsubscribe:
        'En el caso del boletín, puedes cancelar la suscripción con un enlace de un clic en cada correo que enviamos, y eso también programa la eliminación descrita arriba. En el caso de la lista de espera, del formulario de voluntariado y de las hojas de revisión, escríbenos y te eliminaremos, junto con tus archivos de revisión y el crédito en el sitio si lo hay. Si colaboraste, solo conservamos el registro de tu permiso, como se indica más arriba. En cualquiera de estos casos, lo haremos a mano.',
      analytics: {
        before:
          'En este sitio, los eventos de analítica no están enlazados con tu nombre ni con tu cuenta, así que no podemos buscar «tus» eventos. Las excepciones son los eventos del boletín y las páginas vistas enlazadas con tu código del boletín: esos podemos encontrarlos y borrarlos cuando nos lo pidas. En el planificador, los eventos se enlazan contigo solo si dijiste que sí en el aviso de cookies; entonces también podemos encontrarlos y borrarlos. Decir que no no borra los eventos ya enviados. Decir que no, o usar un bloqueador de contenido, no rompe nada en ninguno de los dos sitios. Puedes cambiar tu respuesta en cualquier momento con ',
        strong: 'Configuración de cookies',
        after: ', al pie de cada página; si ahí respondes que no, se detienen de inmediato el registro de clics y el guardado del ID de visitante en tu navegador, y en el planificador los nuevos eventos dejan de enlazarse contigo.',
      },
      // The address and the subject word are the component's: one inbox reads
      // every edition.
      contact: {
        before: 'Para cualquier otra cosa, escribe a ',
        middle: ' con la palabra ',
        after: ' en el asunto. Respondemos en unos pocos días.',
      },
    },

    children:
      'Este sitio está escrito para personas adultas que intentan entender su propio dinero. No recopilamos a sabiendas nada de menores de 16 años. Si crees que lo hemos hecho, escríbenos y lo eliminaremos.',

    whoWeAre: {
      intro:
        'nidhi es un pequeño proyecto independiente. Sin inversores, sin equipo de crecimiento, sin presupuesto publicitario. Ahora mismo lo crea y lo gestiona una sola persona en Praga.',
      contact: {
        hello: ': para cualquier cosa, de privacidad o no',
        instagram: ': si prefieres los mensajes directos',
        beliefsLink: 'Los principios de nidhi',
        beliefsRest: ': si quieres saber el porqué',
      },
    },

    changelog: {
      eyebrow: 'Registro de cambios',
      title: 'Cambios en este aviso',
      intro: {
        before:
          'Actualizamos esta misma página. Cada cambio, por pequeño que sea, tiene una entrada en el registro, empezando por el más reciente. Los tres últimos se muestran abajo; el registro de cambios completo conserva cada entrada palabra por palabra, en una página por año. Los cambios que afectan a cómo tratamos los datos personales (un nuevo encargado del tratamiento, una nueva categoría de datos, un cambio en la conservación) se marcan como ',
        after: '.',
      },
      second:
        'No enviamos correos de «hemos actualizado nuestro aviso de privacidad». Si quieres seguirlo de cerca, guarda esta página en favoritos o lee el registro de abajo cuando tengas curiosidad. Si algún cambio te incomoda, puedes cancelar la suscripción al boletín con un enlace de un clic en cada correo, y borrar los datos del sitio en tu navegador elimina todo lo guardado localmente.',
      entryLink: 'Enlace permanente',
      entryLinkLabel: 'Enlace permanente a la entrada del {date}',
      archiveLink: 'Ver el registro de cambios completo',
      archiveRange: '{count}, del {from} al {to}',
      countOne: '{count} cambio',
      countOther: '{count} cambios',
      countFew: '{count} cambios',
      materialTag: 'relevante',
      materialLabel: 'Cambio relevante',
      entriesInEnglish:
        'El registro de abajo se mantiene en inglés, con las palabras con que se escribió, y no se traduce: es la constancia de lo que decía este aviso en una fecha concreta.',
    },
    /** The changelog's own pages: the index at /privacy/changelog/ and a page per year (#722). */
    archive: {
      index: {
        meta: {
          title: 'Registro de cambios del aviso de privacidad | nidhi',
          description: 'Cada cambio en el aviso de privacidad de nidhi desde su publicación, del más reciente al más antiguo, palabra por palabra tal como se escribió y agrupado por año.',
        },
        title: 'Registro de cambios del aviso de privacidad',
        intro: 'Cada cambio en el aviso de privacidad tiene aquí una entrada, empezando por el más reciente, conservada palabra por palabra tal como se escribió, en una página por año. Es una constancia de qué cambió y cuándo, no un conjunto de copias antiguas del aviso.',
        yearsLabel: 'Años',
      },
      year: {
        metaTitle: 'Registro de cambios del aviso de privacidad, {year} | nidhi',
        metaDescription: 'Cada cambio en el aviso de privacidad de nidhi en {year}, del más reciente al más antiguo, palabra por palabra: qué recoge, guarda y envía el sitio, y cuándo cambió.',
        title: 'Registro de cambios del aviso de privacidad: {year}',
        intro: 'Cada cambio hecho en el aviso de privacidad en {year}, empezando por el más reciente, con cada entrada palabra por palabra tal como se escribió. Es una constancia de los cambios, no copias antiguas del aviso: lo que se aplica hoy está en el aviso actual.',
        monthsLabel: 'Meses de {year}',
        otherYears: 'Otros años',
      },
      backToNotice: 'Leer el aviso de privacidad actual',
      allYears: 'Todos los años del registro',
      breadcrumb: 'Registro de cambios',
    },
  },

  /** A long page's list of its own sections, and the fold of its older corrections. */
  longPage: {
    sections: 'En esta página',
    olderCorrections: 'Correcciones anteriores ({n})',
  },

  notFound: {
    meta: {
      title: 'Página no encontrada (404) | nidhi',
      description:
        'Esa página no existe en nidhi. Puede que se haya movido o que la dirección esté mal escrita.',
    },
    heading: '404',
    body: 'Esa página no existe.',
    cta: 'Ir al inicio',
    lessons: 'Lecciones',
    tools: 'Herramientas gratis',
  },

  /** The newsletter box. See the English catalog for what it promises. */
  subscribe: {
    region: 'Suscripción al boletín',
    title: 'Recibe las lecciones nuevas por correo',
    text: 'Cuando confirmes, recibirás un correo cada vez que se publique una nueva lección o guía de Finanzas inclusivas. Cancela la suscripción cuando quieras.',
    inEnglish: 'Las lecciones y los correos están en inglés.',
    readers: '{n}+ personas reciben las lecciones nuevas por correo.',
    emailLabel: 'Correo electrónico',
    button: 'Suscribirme',
    privacyBefore: 'Confirma por correo. ',
    privacyLink: 'Aviso de privacidad',
    privacyAfter: '.',
    alreadySubscribed: 'Ya me suscribí',
    notNow: 'Ahora no',
    successTitle: 'Revisa tu correo',
    successBefore: 'Si ',
    successAfter: ' aún no tiene suscripción, un enlace de confirmación va de camino. Haz clic en el botón de ese correo para completar la suscripción.',
    yourEmail: 'tu correo',
    hintBefore: '¿No te ha llegado nada en un minuto? Si esta dirección ya estaba suscrita, no cambia nada y no llega ningún correo nuevo. Si no, revisa el spam o ',
    hintRetry: 'prueba con otra dirección',
    hintAfter: '.',
    confirmPrompt: '¿Es correcta esta dirección?',
    confirmYes: 'Sí, suscribirme',
    confirmChange: 'Cambiarla',
    noScript: 'Para apuntarte hace falta JavaScript, que en este navegador está desactivado o bloqueado. También puedes escribir a hello@nidhi.today.',
    undo: 'Deshacer',
    dismissedPermanent: 'Gracias por suscribirte. Este aviso no volverá a aparecer en este dispositivo.',
    dismissedLater: 'Este aviso volverá a aparecer más adelante.',
    sending: 'Enviando…',
    notConfigured: 'Las suscripciones aún no están configuradas. Vuelve pronto o suscríbete al feed RSS.',
    error: 'No se ha podido saber si ha llegado. Inténtalo de nuevo; probar dos veces no causa ningún problema.',
    busy: 'Las suscripciones están en pausa por hoy. Inténtalo de nuevo mañana.',
    invalidEmail: 'Esa dirección no parece correcta. Revísala e inténtalo de nuevo.',
  },

  /** The early-access waitlist box. See the English catalog for what it promises. */
  waitlist: {
    region: 'Lista de espera de acceso anticipado',
    ...plannerInvite,
    beta: { before: "Quienes prueben la beta reciben las funciones de pago gratis durante 12 meses tras el lanzamiento. ", link: "Cómo funciona la beta" },
    inEnglish: 'La beta del planificador y el correo de invitación estarán primero en inglés. Los demás idiomas se irán añadiendo uno a uno.',
    emailLabel: 'Correo electrónico',
    cta: 'Unirme a la lista',
    privacyLink: 'Aviso de privacidad',
    privacyAfter: '.',
    successTitle: 'Ya estás en la lista',
    rememberedBody: 'Ya te apuntaste desde este navegador. No hace falta que lo hagas de nuevo. Recibirás la invitación por correo electrónico.',
    confirmPrompt: '¿Es correcta esta dirección?',
    confirmYes: 'Sí, apúntame',
    confirmChange: 'Cambiarla',
    noScript: 'Para apuntarte hace falta JavaScript, que en este navegador está desactivado o bloqueado. También puedes escribir a hello@nidhi.today.',
    sending: 'Enviando…',
    notConfigured: 'Las inscripciones aún no están configuradas. Vuelve pronto.',
    error: 'No se ha podido saber si ha llegado. Inténtalo de nuevo; probar dos veces no causa ningún problema.',
    busy: 'Las altas están en pausa por hoy. Inténtalo de nuevo mañana.',
    invalidEmail: 'Esa dirección no parece correcta. Revísala e inténtalo de nuevo.',
  },

  toolPage: {
    useCasesHeading: "Para qué puedes usarlo",
    plannerHeading: "Qué añadirá la beta del planificador",
    plannerNote: "En el planificador introducirás tus cifras una vez, o importarás una hoja de cálculo, y cada vista podrá contar con todas ellas. Nada de lo que escribes en esta página se envía allí.",
  },
  home: {
    meta: {
      title: 'Lecciones de finanzas y calculadoras gratis, beta del planificador | nidhi',
      description:
        'Prueba calculadoras gratis en varias monedas, lee lecciones de finanzas en inglés o apúntate a la lista de espera de la beta del planificador de nidhi.',
    },
    /** Structured data, not visible text. It still reads in the page's language. */
    schema: {
      slogan: 'El dinero, entendido',
      organization:
        'nidhi ofrece lecciones gratuitas de finanzas personales y guías prácticas en inglés, además de calculadoras que funcionan en tu navegador. El planificador multimoneda está en desarrollo.',
      knowsAbout: [
        'Finanzas personales',
        'Educación financiera',
        'Patrimonio neto',
        'Fondos de emergencia',
        'Inversión',
        'Independencia financiera',
        'Planificación de la jubilación',
        'Finanzas conductuales',
        'Finanzas en varias monedas',
      ],
      site:
        'Prueba calculadoras gratis en varias monedas, lee lecciones de finanzas en inglés o apúntate a la lista de espera de la beta del planificador de nidhi.',
    },
    waitlist: plannerInvite,
    hero: {
      join: 'Unirme a la lista del planificador',
      calculators: 'Probar calculadoras gratis',
      lessons: 'Leer lecciones gratis',
      currencies: 'en distintas monedas',
      savings: 'Ahorros en euros',
      investments: 'Inversiones en dólares de EE. UU.',
      debts: 'Deudas en rupias',
      plan: 'Un solo plan',
      stories: [
        {
          heading: '¿Cuánto suma todo tu dinero?',
          text: 'El futuro planificador de nidhi te mostrará cuánto te queda al restar tus deudas de lo que tienes {highlight}. Verás cómo podría cambiar tu plan si ahorras más.',
          caption: 'Tus ahorros a lo largo del tiempo',
          upper: 'Si ahorras más cada mes',
          lower: 'Si ahorras como hasta ahora',
          effect: 'Si ahorras más cada mes, tu saldo podría crecer más rápido.',
        },
        {
          heading: '¿Dónde puedes aprender a manejar tu dinero?',
          text: 'En nidhi encuentras {highlight} y guías prácticas en un solo lugar.',
          highlight: 'lecciones gratis',
          caption: 'Un recorrido por las lecciones',
          learning: ['Flujo de efectivo', 'Presupuesto', 'Ahorrar o invertir'],
          effect: 'Este navegador guarda tu progreso de lectura.',
        },
        {
          heading: '¿Y si ganaras menos?',
          text: 'El futuro planificador de nidhi te mostrará cuánto podrías ahorrar si te bajaran el sueldo, aunque cobres y gastes {highlight}.',
          caption: 'Lo que queda después de los gastos',
          upper: 'Sueldo actual',
          lower: 'Sueldo menor',
          effect: 'Si tus gastos siguen iguales y baja tu sueldo, te queda menos para ahorrar.',
        },
        {
          heading: '¿Puedes usar una calculadora sin registrarte?',
          text: 'Sí. Prueba cualquiera de las {highlight} de nidhi sin crear una cuenta. Tu navegador hace los cálculos.',
          highlight: 'cinco calculadoras gratuitas',
          caption: 'Ejemplo de un préstamo de {amount} al {rate} anual',
          loan: {
            assumptions: 'Tasa fija, sin comisiones. Cifras redondeadas al euro más cercano.',
            monthly: 'Pago mensual',
            interest: 'Intereses totales',
            short: '3 años',
            long: '5 años',
          },
          effect: 'A cinco años en vez de tres, pagas {less} menos al mes, pero {more} más en intereses.',
        },
        {
          heading: '¿Y si los precios subieran más rápido?',
          text: 'Si sube la inflación, el futuro planificador de nidhi te mostrará si tus ahorros {highlight} podrían cubrir tus gastos y a partir de cuándo.',
          caption: 'Lo que puedes comprar con tus ahorros',
          upper: 'Los precios suben según lo previsto',
          lower: 'Los precios suben más rápido',
          effect: 'Si los precios suben más rápido, compras menos con los mismos ahorros.',
        },
      ],
      example: 'Ejemplo ilustrativo',
      previous: 'Ejemplo anterior',
      next: 'Ejemplo siguiente',
      count: '{n} de {total}',
      position: 'Ejemplo {n} de {total}.',
      controlsHint: 'Usa las flechas izquierda y derecha para cambiar de ejemplo. Al elegir uno, se detiene el avance automático.',
    },
    tools: {
      privacyLink: 'Qué hacen las herramientas con tus cifras',
    },
    planner: {
      badge: 'Beta gratuita prevista para el primer trimestre de 2027',
      timing: 'Todas las personas de la lista de espera tendrán acceso. La beta se ofrecerá primero en inglés y las invitaciones se enviarán por etapas.',
      /** A link to /beta/; the page adds the arrow. */
      heading: 'La beta del planificador',
    },
    /** The founder's note: its heading, the founder's words, and the links under it. */
    note: {
      label: 'Unas palabras de quien fundó nidhi',
      question: '¿Cómo planificas tu vida entre varios países?',
      /** The founder's own words. The founder is never given a gender in any language. */
      quote: 'Quería ver todo mi dinero en un solo lugar, aunque estuviera en distintas monedas. No encontré una herramienta que me lo permitiera, así que fundé nidhi. De mis propias preguntas nacieron las lecciones que puedes leer aquí. Siempre serán gratuitas.',
      signOff: 'Con cariño, desde Praga',
      trustLine: 'Las lecciones citan sus fuentes. nidhi no tiene anuncios ni vende tus datos.',
    },
    faq: {
      heading: 'La beta y otras preguntas frecuentes',
      currencies: {
        q: '¿Puedo usar nidhi si tengo dinero en distintas monedas?',
        a: 'Sí. Tanto el planificador como las herramientas gratuitas de nidhi se están desarrollando para trabajar con varias monedas. La calculadora gratuita de patrimonio neto ya te permite ingresar ahorros y deudas en su moneda original y ver tu patrimonio neto en la moneda que elijas para tus gastos. Las tasas de cambio de referencia pueden diferir de las de tu banco.',
        link: 'Probar la calculadora de patrimonio neto en varias monedas',
      },
      tools: {
        q: '¿Puede nidhi ver las cifras que ingreso en una herramienta gratuita?',
        a: 'No. Los cálculos se hacen en tu navegador. Si compartes un enlace, una hoja de cálculo o un PDF, quien lo reciba podría ver tus cifras.',
      },
      privacy: {
        q: '¿Qué datos recopila nidhi cuando uso este sitio?',
        a: 'Aunque elijas «No» en el aviso de cookies, PostHog EU, el servicio de analítica de nidhi, recibe datos como las páginas que visitas y la moneda que eliges. Nunca recibe las cantidades que ingresas en las herramientas gratuitas. Con «Sí» también registra los clics y usa un identificador de navegador para vincular tus visitas. Si te suscribes al boletín o te apuntas a la lista de espera, nidhi guarda en Google Workspace tu correo, la página de registro y la fecha y hora. nidhi no vende tus datos.',
        link: 'Leer el resumen de privacidad',
      },
      planner: {
        q: '¿Qué me mostrará el planificador que no pueda ver en la calculadora gratuita?',
        a: 'La calculadora gratuita muestra tu patrimonio neto actual y cómo se reparte entre monedas. El planificador usará tus ingresos y gastos para mostrar cómo podría cambiar con el tiempo. Podrás probar, por ejemplo, con un sueldo menor y ver cuándo podrían cubrir tus ahorros tus gastos según los supuestos que ingreses.',
      },
      bank: {
        q: '¿Tendré que conectar mi cuenta bancaria?',
        a: 'No. Tú ingresarás las cifras. El planificador no se conectará a tu banco, no hará seguimiento de tus gastos ni elegirá inversiones por ti.',
      },
      afterBeta: {
        q: '¿Qué pasa cuando termina la beta?',
        a: 'Quienes prueben la beta tendrán las funciones de pago gratis durante 12 meses tras el lanzamiento del planificador. No necesitarás tarjeta durante la beta ni ese año. Después podrás usar el plan gratuito o suscribirte a un precio con descuento.',
        link: 'Ver las condiciones de la beta',
      },
      lessons: {
        q: '¿Cómo encuentro una lección para mi situación?',
        a: 'Elige en el buscador de lecciones lo que quieres entender. Te sugiere lecciones y guías breves sobre ese tema. Puedes empezar por cualquiera. Las lecciones están en inglés.',
        link: 'Abrir el buscador de lecciones',
      },
      /**
       * Questions and answers. The same text is printed on the page and
       * published as FAQPage structured data, so it is written once here.
       */
      items: [
        {
          q: '¿Cuánto cuesta nidhi?',
          a: 'Las lecciones y las calculadoras son gratuitas y no requieren una cuenta. Las lecciones siempre serán gratuitas. La beta del planificador también es gratuita. Tras el lanzamiento habrá un plan gratuito y funciones de pago. Quienes prueben la beta tendrán esas funciones gratis durante los 12 meses siguientes al lanzamiento.',
        },
        {
          q: '¿Esto es asesoramiento financiero?',
          a: 'No. nidhi explica conceptos financieros y te permite explorar ejemplos con tus propias cifras. No es un asesor financiero autorizado. Para tomar decisiones importantes, consulta con un profesional cualificado.',
        },
      ],
    },
    toolCards: {
      netWorth: { question: '«¿Cuál es mi patrimonio neto?»', name: 'Calculadora de patrimonio neto', desc: 'Resta lo que debes de lo que tienes, incluso en distintas monedas.' },
      loanComparison: { question: '«¿Qué préstamo me saldrá más barato?»', name: 'Comparador de préstamos', desc: 'Compara las cuotas, las comisiones y el costo total de cada oferta.' },
      monteCarlo: { question: '«¿Cuánto podrían durarme los ahorros?»', name: 'Simulador Monte Carlo', desc: 'Mira cómo puede afectar a tus ahorros el orden en que se dan las rentabilidades del mercado.' },
      inflation: { question: '«¿Me subieron el sueldo tanto como subieron los precios?»', name: 'Calculadora de inflación', desc: 'Mira cómo cambia con la inflación lo que puedes comprar con tu sueldo.' },
      investOrPayOff: { question: '«¿Y si invirtiera el dinero que me sobra en vez de reducir mi deuda?»', name: 'Invertir o pagar deuda', desc: 'Compara ambas opciones en la misma fecha futura, descontando la inflación.' },
    },
  },

  ...learnEs,
  ...howToEs,
  tools: toolsEs,
};

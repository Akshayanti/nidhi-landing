import { toolsEs } from './tools/index.ts';
import { learnEs } from './learn.ts';
import { howToEs } from './howTo.ts';
import type { Dict } from './types.ts';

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
    defaultImageAlt: 'nidhi: el dinero, entendido. Herramientas de finanzas personales y educación financiera.',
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
      beliefs: 'En qué creo',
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
      beliefs: 'En qué creo',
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
    title: 'Opciones de cookies',
    // The space at the end of `textBefore` and the one at the start of
    // `textAfter` are part of the sentence. The opening ¿ sits in `textBefore`.
    textBefore:
      'Contamos las visitas a las páginas en cualquier caso, para ver qué resulta útil. ¿Podemos registrar también los ',
    textEmphasis: 'clics',
    textAfter:
      ' y guardar en tu navegador un ID de visitante que enlaza tus visitas, para detectar enlaces rotos y diseños que confunden a la gente? Sin anuncios y sin vender datos.',
    planner:
      'Tu respuesta también vale en el planificador de app.nidhi.today, salvo que tu navegador bloquee las cookies. Allí, un sí enlaza los eventos de uso con tu cuenta, para ver dónde se atasca la gente. Nunca grabamos tu pantalla.',
    privacyLink: 'Mira lo que recogemos de verdad →',
    decline: 'No, gracias',
    accept: 'Sí, me parece bien',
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
      title: 'Sobre nidhi: quién escribe y por qué confiar | nidhi',
      description:
        'Quién escribe nidhi, la formación que hay detrás de los textos y cómo se investiga y documenta cada lección de finanzas personales.',
    },
    schema: {
      name: 'Sobre nidhi',
      description:
        'Quién escribe nidhi, por qué puedes confiar en lo que escribe y cómo se investiga y documenta cada lección.',
      organization:
        'Educación en finanzas personales basada en la práctica y la investigación, en nidhi.today, sobre patrimonio neto, gestión del dinero en varias monedas e independencia financiera. Construye las herramientas descritas en las lecciones y cita sus fuentes en cada una.',
      knowsAbout: {
        personalFinance: 'Finanzas personales',
        financialLiteracy: 'Educación financiera',
        netWorthTracking: 'Seguimiento del patrimonio neto',
        multiCurrencyFinance: 'Finanzas en varias monedas',
        financialIndependence: 'Independencia financiera',
        moneyManagement: 'Gestión del dinero',
      },
      breadcrumbHome: 'Inicio',
      breadcrumbAbout: 'Acerca de',
    },
    title: 'Sobre nidhi',
    intro:
      'nidhi es el nombre que firma estos textos y el del proyecto al que pertenecen. Lo empecé yo, el nombre se quedó, y cuando lees las lecciones, me lees a mí.',
    sections: {
      whoIsWriting: 'Quién escribe',
      whyYouCanTrustIt: 'Por qué puedes confiar en ello',
      howPostsAreMade: 'Cómo se hacen las lecciones',
      whatNidhiKnowsAbout: 'De qué sabe nidhi',
    },
    body: {
      // No gendered subject for the one person behind the site, as in the English.
      whoIsWriting:
        'Cada lección de este sitio sale bajo un solo nombre: nidhi. Lo empecé porque no encontraba una herramienta financiera que sirviera para una vida corriente, con dinero en más de una moneda, deudas en otra y un futuro que cruzaba fronteras. Las lecciones salen de ese mismo lugar: preguntas reales que he tenido que responder, explicadas como me habría gustado que me las explicaran.',
      // "Suggested Reading" is the lessons' own English heading, so it is
      // quoted as it appears there and glossed in Spanish.
      whyYouCanTrustIt1:
        'La autoridad aquí viene de la práctica y de la investigación, no de una lista de títulos detrás de un nombre. nidhi construye las herramientas descritas en las lecciones, así que lo escrito se apoya en hacer los números, no en repetir frases hechas. Cuando una lección se apoya en un estudio o en un conjunto de datos, lo nombra, y los libros, las páginas de referencia y el material primario en que se basa aparecen en cada lección bajo «Suggested Reading» (para seguir leyendo).',
      sourcesCount:
        'En las {lessons} lecciones publicadas, las listas de lecturas recomendadas remiten a {sources} libros, artículos y páginas de referencia distintos. Las fuentes citadas solo dentro del texto de una lección no se cuentan aquí.',
      correctionsCount: {
        one: 'También he publicado 1 corrección en una lección, que se ve en la propia lección durante tres meses y aparece en ',
        few: 'También he publicado {count} correcciones en lecciones, cada una visible en la propia lección durante tres meses y recogida en ',
        other: 'También he publicado {count} correcciones en lecciones, cada una visible en la propia lección durante tres meses y recogida en ',
        link: 'la política editorial',
        after: '.',
      },
      whyYouCanTrustIt2:
        'Lo que esto no es: asesoramiento financiero con licencia. nidhi explica cómo funciona el dinero para que puedas tomar tus propias decisiones. No te dice qué fondo comprar, ni lo hará nunca. Para las decisiones que dependen de tu residencia fiscal concreta, tu situación legal o tu tolerancia al riesgo, lo adecuado es acudir a un profesional acreditado. Ese límite es deliberado, y es el mismo que figura en el pie de cada página.',
      howPostsAreMade: {
        before:
          'Cada lección parte de una pregunta concreta, se elabora con números reales y ejemplos resueltos, y se contrasta con referencias citadas antes de publicarse. Las herramientas de IA ayudan a investigar, redactar, editar y revisar las lecciones, lo que incluye cuestionar su razonamiento financiero, y a construir el sitio y sus herramientas gratuitas. Lo que produce la IA es un borrador, nunca una fuente: una persona interviene en cada etapa y lee y aprueba cada lección antes de publicarla. El proceso completo, los criterios sobre fuentes y cómo se gestionan las correcciones están en la ',
        link: 'página de política editorial',
        after: '.',
      },
      whatNidhiKnowsAbout: {
        before:
          'Los textos se centran en el patrimonio neto y cómo medirlo, la gestión del dinero entre monedas, el flujo de efectivo y el ahorro, las deudas y el camino hacia la independencia financiera. Si quieres conocer la visión del mundo que hay detrás de todo esto, lee ',
        link: 'en qué creo',
        after: '.',
      },
    },
    cta: {
      text: '¿Tienes preguntas, correcciones o simplemente quieres saludar?',
      email: 'Escribe a hello@nidhi.today',
      instagram: 'Instagram @nidhi.today',
    },
  },

  /**
   * The beliefs page keeps the English's warm, blunt first person plural.
   * The identity terms are "queer" (used as is in Spanish writing),
   * "neurodivergentes" and "racializadas" for "person of colour", which reads
   * as respectful and current across regions where "de color" can read as
   * dated. "Personas" carries them so no gender is marked.
   */
  beliefs: {
    meta: {
      title: 'En qué creo: herramientas financieras honestas | nidhi',
      description:
        'En qué creo al hacer nidhi: herramientas financieras honestas, educación financiera gratuita, sin anuncios ni venta de datos y lecciones gratis para siempre.',
    },
    schema: {
      name: 'En qué creo',
      description:
        'En qué creo al hacer nidhi: herramientas honestas de finanzas personales, educación financiera gratuita, sin anuncios y sin venta de datos.',
      organization: 'Herramientas de finanzas personales y educación financiera.',
      foundingLocation: 'Praga',
      knowsAbout: {
        personalFinance: 'Finanzas personales',
        financialLiteracy: 'Educación financiera',
        moneyManagement: 'Gestión del dinero',
        multiCurrencyFinance: 'Finanzas en varias monedas',
      },
      breadcrumbHome: 'Inicio',
      breadcrumbAbout: 'En qué creo',
    },
    title: 'En qué creo',
    intro:
      'Empecé nidhi porque no encontraba una herramienta financiera decente y me harté lo suficiente como para construir una',
    items: {
      frustration: {
        heading: 'Todo esto empezó por pura frustración',
        body: 'Quería algo que ayudara a cualquier persona a planificar su dinero, ver adónde va y tomar mejores decisiones con él. No existía nada así. Así que aquí estoy, construyéndolo por mi cuenta.',
      },
      noPlanner: {
        heading: 'Planificar tus finanzas no debería exigir un planificador financiero',
        body: 'Tanto si acabas de conseguir tu primer trabajo como si te faltan cinco años para jubilarte, mereces herramientas y orientación que de verdad tengan sentido. Sin jerga. Sin intentos de venderte más. Solo respuestas claras.',
      },
      accessibility: {
        heading: 'Hecho para todas las personas que la tecnología sigue olvidando',
        body: 'Muchas aplicaciones olvidan, muy oportunamente, que las herramientas de dinero deberían funcionar tanto si tienes daltonismo como si usas un lector de pantalla o procesas la información de otra manera, por ejemplo por TDAH o dislexia. Soy una persona queer, neurodivergente y racializada, así que nunca tuve ese lujo. Dejar a alguien fuera de su propio dinero me parece mezquino.',
      },
      freeForever: {
        heading: 'Las lecciones son gratis, para siempre',
        body: 'Sin muros de pago, sin tonterías de «suscríbete para ver lo bueno». Si algo que escribí te ayudó a tomar una mejor decisión, aunque nunca llegues a usar mi producto, de eso se trata. Cuéntamelo. Eso es lo que me mantiene en marcha.',
      },
      rulesOfThumb: {
        heading: 'No solo las reglas generales',
        body: 'Una regla general es un punto de partida, no una respuesta. Cuando una lección da una, también explica por qué existe, dónde falla y qué depende de ti: tu país, tus ingresos, tus deudas, con cuánta antelación planificas. Prefiero que entiendas el razonamiento a que sigas una regla que nunca se escribió para tu vida.',
      },
      noAds: {
        heading: 'Sin anuncios, sin venta de datos, sin letra pequeña',
        body: 'No pongo anuncios. No vendo tus datos. No hago eso tan inquietante de que busques «seguro de vida temporal» y luego te persigan anuncios de eso por todas partes durante una semana. Tus finanzas son asunto tuyo. Literalmente.',
      },
      madeInPrague: {
        heading: 'Hecho en Praga, impulsado por el boca a boca',
        body: 'Sin dinero de capital de riesgo. Sin equipo de crecimiento. Sin carteles en la autopista. Si nidhi te parece útil, cuéntaselo a alguien. Esa es mi principal estrategia de marketing.',
      },
    },
    /**
     * "In practice" notes under the beliefs that make a promise a reader can
     * check: one fixed label, at most two short sentences, then one link to the
     * page that holds the record. They state what is done and its limits, never a
     * guarantee, and carry no date.
     */
    inPractice: {
      label: 'En la práctica:',
      noPlanner: {
        text: 'Cada lección indica su nivel, para que empieces donde estás, y el glosario explica los términos que usan las lecciones.',
        link: 'Busca un término en el glosario',
      },
      accessibility: {
        text: 'Construyo pensando en el uso con teclado, el tamaño de texto de tu navegador, el movimiento reducido y los dos temas. Quedan barreras que conozco.',
        link: 'Mira qué funciona y qué sigue pendiente',
      },
      freeForever: {
        text: 'Hoy cada lección se abre sin cuenta y sin pago. Mantenerlo así es la promesa.',
        link: 'Abre la ruta de aprendizaje',
      },
      rulesOfThumb: {
        text: 'A cada lección le pido que diga por qué existe una regla, en qué evidencia se apoya, dónde falla y qué depende de ti.',
        link: 'Lee cómo se escriben y se corrigen las lecciones',
      },
      noAds: {
        text: 'Las analíticas que podrían enlazar tus visitas esperan a tu sí, y lo que escribes en una herramienta se queda en tu navegador.',
        link: 'Lee el aviso de privacidad y sus cambios con fecha',
      },
    },
    cta: {
      text: '¿Estás de acuerdo o lo ves de otra forma?',
      sub: 'Sea como sea, me encantará saber de ti',
      email: 'Escribe a hello@nidhi.today',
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
      title: 'Accesibilidad: qué funciona y qué todavía no | nidhi',
      description:
        'Qué ofrece nidhi a quienes usan teclado, lector de pantalla o tienen baja visión, cómo se revisó el sitio, qué barreras siguen abiertas y cómo avisar de una.',
    },
    schema: {
      name: 'Accesibilidad',
      description:
        'Qué ofrece nidhi a quienes usan teclado, lector de pantalla o tienen baja visión, cómo se revisó el sitio, qué barreras siguen abiertas y cómo avisar de una.',
      breadcrumbHome: 'Inicio',
      breadcrumbThis: 'Accesibilidad',
    },
    title: 'Accesibilidad',
    intro:
      'Quiero que nidhi te funcione sea cual sea tu manera de leer, ver, oír o moverte por una página. Todavía no lo consigue del todo. Esta página dice qué funciona hoy, qué sé que está roto y cómo contarme cualquier cosa que se interponga en tu camino.',
    sections: {
      works: 'Qué funciona hoy',
      reviewed: 'Cómo se revisó',
      barriers: 'Barreras que conozco',
      report: 'Cuéntame una barrera',
    },
    works: {
      textSize: 'El texto crece con el tamaño de texto de tu navegador y con el zoom.',
      keyboard: 'Los enlaces, los botones y los campos de los formularios están diseñados para llegar a ellos con el teclado, el elemento en el que estás aparece resaltado y cada página empieza con un enlace que salta al contenido principal. Cualquier excepción que conozca aparece en las barreras de abajo.',
      motion: 'Si tu dispositivo pide movimiento reducido, las animaciones y el desplazamiento suave se desactivan.',
      theme: 'Hay un tema claro y uno oscuro, que se elige con el selector de la parte superior de la página o se toma de tu dispositivo.',
      charts: 'En las herramientas gratuitas, las líneas de un gráfico se distinguen por su trazo además de por el color, y los gráficos se pueden leer con el teclado. El gráfico del saldo pendiente del comparador de préstamos tiene además un control deslizante y botones debajo, para avanzar por los años sin señalar el gráfico.',
      screenReader: 'En las herramientas gratuitas, un lector de pantalla oye el resultado en una frase breve cuando dejas de escribir, y la ayuda de cada campo al llegar a él.',
      lessons: 'Cada lección empieza con un resumen breve, dice cuánto se tarda en leerla e indica su nivel, para que puedas decidir qué leer antes de empezar.',
      languages: 'Las páginas propias del sitio están en cinco idiomas. Las lecciones están solo en inglés.',
    },
    reviewed: {
      scope: 'La última revisión completa fue el 10 de noviembre de 2026. Abarcó 62 páginas en cinco anchos de pantalla, en el tema claro y en el oscuro y en los cinco idiomas, con un comprobador automático y comprobaciones a mano, en un navegador de escritorio. Una segunda pasada miró el uso táctil, las conexiones lentas, la impresión, el modo de alto contraste y los correos, imitando cada uno en ese navegador.',
      limits: 'Es una revisión, no una garantía. No incluyó pruebas con personas con discapacidad, con un lector de pantalla, en un teléfono real ni en Windows High Contrast, así que no puede demostrar que el sitio funcione para todo el mundo.',
    },
    barriers: {
      intro: 'Esta lista está al día a 3 de diciembre de 2026. Un punto sale de la lista cuando se arregla, y entra uno nuevo cuando me entero de él.',
      none: 'Hoy no hay ninguna en la lista. Eso quiere decir que no conozco ninguna, no que el sitio no tenga ninguna: si algo te estorba, cuéntamelo abajo.',
    },
    report: {
      before: 'Escribe a ',
      between: ', envía un mensaje a ',
      afterInstagram: ' en Instagram o ',
      githubLink: 'abre una incidencia en GitHub',
      after: ', con la página y lo que intentabas hacer.',
      diagnosis: 'No hace falta que compartas ningún diagnóstico.',
      setting: 'Si algún ajuste en la página pudiera ayudarte, dime cuál.',
    },
  },

  /**
   * The editorial policy. The five step names match the lessons' own order:
   * the idea, why people use it, the evidence, where it breaks, what depends
   * on you. Headings quoted from English lessons ("Where to check locally",
   * "Suggested Reading", "Updated") stay in English with a gloss,
   * because that is what the reader will see on the lesson.
   */
  editorialPolicy: {
    meta: {
      title: 'Política editorial: cómo escribe nidhi sus lecciones | nidhi',
      description:
        'Cómo se escribe y revisa cada lección de nidhi: de dónde salen sus cifras, por qué sirve en cualquier país, cómo se usa la IA y dónde acaba la educación.',
    },
    schema: {
      name: 'Política editorial',
      description:
        'Cómo construye y revisa nidhi cada lección, sus criterios sobre fuentes, por qué las lecciones se escriben para cualquier país, cómo se usan las herramientas de IA, el límite con el asesoramiento y cómo se gestionan las correcciones.',
      breadcrumbHome: 'Inicio',
      breadcrumbThis: 'Política editorial',
    },
    title: 'Política editorial',
    intro:
      'Lo que se escribe sobre dinero debería ser fácil de comprobar y honesto sobre sus límites. Esta página explica cómo se construye, documenta, revisa y corrige cada lección de nidhi, cómo se usan las herramientas de IA en el proceso y dónde está la línea entre educación y asesoramiento.',
    sections: {
      howALessonIsBuilt: 'Cómo se construye una lección',
      anyCountry: 'Escrito para cualquier país',
      sourcesAndFigures: 'Fuentes y cifras',
      ai: 'Cómo se usa la IA',
      advice: 'Educación, no asesoramiento',
      corrections: 'Correcciones',
      whoIsBehind: 'Quién está detrás',
    },
    body: {
      builtIntro:
        'Cada lección parte de una pregunta que haría una persona real y la trabaja con números de verdad. Muchas personas que leen esto se acercan al dinero por primera vez, y una frase dicha con seguridad puede sonar a instrucción, así que las lecciones explican en lugar de decirte qué hacer. Cada idea, regla general o práctica habitual pasa por los mismos cinco pasos:',
      builtSteps: {
        idea: {
          lead: 'La idea',
          rest: ', en palabras sencillas, con la jerga definida la primera vez que aparece.',
        },
        why: {
          lead: 'Por qué se usa',
          rest: ': el problema que resuelve y por qué se extendió.',
        },
        evidence: {
          lead: 'La evidencia',
          rest: ', citada y con sus límites: de qué país son los datos, de qué años y qué deja fuera.',
        },
        breaks: {
          lead: 'Dónde falla',
          rest: ': las situaciones para las que no se pensó.',
        },
        depends: {
          lead: 'Qué depende de ti',
          rest: ': el país, lo estables que son tus ingresos, cuánto tiempo tienes, las deudas y los impuestos.',
        },
      },
      builtOutro:
        'Una regla general es un punto de partida, no una respuesta, así que las lecciones describen lo que hace mucha gente y evitan «siempre» y «nunca» salvo que la evidencia lo respalde. Antes de publicar una lección, se relee buscando dos cosas: si sus afirmaciones están respaldadas y si alguien que empieza podría seguirla sin un glosario. Si algo se escapa, consulta Correcciones más abajo.',
      anyCountry:
        'Las lecciones están escritas para quien lea desde cualquier lugar, no para un solo país. Las ideas que enseñan, como el patrimonio neto, la diversificación o cómo la inflación reduce el valor de los ahorros, funcionan igual en todas partes. Las reglas en torno a esas ideas no: los impuestos, la jubilación y las cuentas con ventajas fiscales, las pensiones y ayudas públicas, la puntuación de crédito, la protección de los depósitos y la legislación de protección al consumidor cambian de un país a otro, y a veces dentro de un mismo país. Las lecciones explican la idea general a propósito. Cuando una lección depende de reglas como estas, lo dice, y una nota «Where to check locally» (dónde consultarlo en tu país) al final de la lección indica los lugares habituales para comprobarlas allí donde vives, como tu autoridad fiscal, tu regulador financiero o un asesor local acreditado. Los ejemplos suelen estar en euros; es una elección de moneda, no una señal de que una regla sea europea. Cuando la evidencia viene de los datos de un solo país, como el historial de la bolsa de EE. UU., la lección también lo dice, junto con lo que quizá no te diga sobre otros mercados.',
      sourcesAndFigures:
        'Las afirmaciones se apoyan en fuentes primarias y en fuentes secundarias de prestigio: libros reconocidos, material de referencia acreditado y datos públicos. Cuando una lección se basa en fuentes concretas, aparecen en la propia lección bajo «Suggested Reading» (para seguir leyendo), para que puedas seguir la pista en lugar de fiarte de mi palabra. Las cifras con las que alguien podría tomar una decisión se dan con su fuente y con lo que abarcan, y las lecciones se comparan entre sí para que una misma magnitud tenga el mismo valor. Las reglas generales que no tienen una fuente única se presentan como reglas generales. Si encuentras una cifra sin fuente y sin esa indicación, o dos lecciones que no coinciden, consulta «Correcciones» más abajo. Los ejemplos resueltos usan números realistas, y cuando un número es ilustrativo y no una previsión, la lección lo dice. Los tipos de cambio de las herramientas gratuitas son tipos de referencia de bancos centrales y otras fuentes oficiales, con su fecha en pantalla.',
      aiUsed1:
        'nidhi usa herramientas de IA en su trabajo, entre ellas Claude, de Anthropic, y otros agentes de IA. Ayudan a investigar, redactar y editar las lecciones; a revisar las lecciones frente a esta página; a cuestionar el razonamiento financiero de una lección o de una herramienta desde el punto de vista de un asesor con experiencia; y a construir el sitio y sus herramientas gratuitas. Distintos agentes de IA se enfrentan a propósito al trabajo de los demás, para detectar lo que a uno se le escapa.',
      aiUsed2: {
        // Spanish keeps the space before the link; the English's missing
        // space is a known bug in that page only.
        before:
          'Lo que produce la IA es un borrador, nunca una fuente. Una persona interviene en cada etapa y lee y aprueba cada lección antes de publicarla. Un modelo de IA al que se le pide pensar como un asesor financiero sirve para comprobar el razonamiento, no ofrece el asesoramiento de un profesional con licencia. El propio sitio no envía a ningún servicio de IA nada de lo que escribes o haces; lo que recoge el sitio se describe en el ',
        link: 'aviso de privacidad',
        after: '.',
      },
      advice:
        'nidhi no es un servicio de asesoría financiera con licencia, y nada de lo que hay en el sitio es asesoramiento financiero personal, de inversión ni fiscal. Las lecciones no recomiendan productos, fondos ni valores concretos. La rentabilidad pasada de cualquier inversión no es indicativa de resultados futuros. Para las decisiones que dependen de tu residencia fiscal, tu situación legal o tu tolerancia al riesgo, un profesional acreditado puede aplicar estas ideas a tus circunstancias.',
      corrections: {
        before:
          'Si algo está mal, quiero corregirlo. Si ves un error, una cifra desactualizada o una afirmación que ya no se sostiene, escribe a ',
        after:
          '. Las correcciones de fondo se hacen en la lección y se reflejan en su fecha de «Updated» (actualizado), para que el cambio se vea en lugar de colarse en silencio. Los arreglos menores, como las erratas, se hacen sin cambiar la fecha.',
      },
      correctionsList:
        'Cuando corrijo algo que podría cambiar lo que entiendes o lo que decides, lo anoto en la lección durante tres meses y lo recojo aquí, donde se queda. Las erratas se corrigen sin aviso.',
      whoIsBehind: {
        before: 'Para saber quién escribe nidhi y la experiencia que hay detrás de los textos, consulta la ',
        aboutLink: 'página Sobre nidhi',
        middle: '. Para conocer la visión del mundo que guía lo que decido construir y publicar, lee ',
        beliefsLink: 'en qué creo',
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
      title: 'Ayuda a traducir nidhi: voluntariado | nidhi',
      description:
        'Si hablas español, checo, maratí o uno de los próximos idiomas de forma nativa o casi nativa, ayuda a aclarar las palabras de nidhi y a traducir las lecciones.',
    },
    title: 'Ayuda a traducir nidhi',
    lead:
      'nidhi se puede leer en cinco idiomas, con traducciones hechas con ayuda de IA. Busco personas que hablen su idioma de forma nativa o casi nativa, para que las palabras sean claras, naturales y precisas, y para ayudar a traducir las lecciones, que por ahora solo están en inglés. Si además sabes de finanzas, mejor aún.',
    nowHeading: 'Se necesita ayuda ya',
    nowNote: 'El hindi ya está cubierto.',
    cta: 'Abrir el formulario de voluntariado',
    note: { before: 'El formulario está en inglés y se abre en Google Forms. Qué recoge y cuánto tiempo se guarda: ', link: 'aviso de privacidad', after: '.' },
    nextHeading: 'Próximos idiomas',
    nextNote:
      '¿Hablas alguno de estos? Deja tu contacto en el mismo formulario y te escribiré cuando empiece el trabajo en tu idioma.',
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
      brag: { lead: 'Motivo de orgullo:', rest: ' alguien puede leer sobre dinero en su idioma gracias a ti.' },
    },
  },
  beta: {
    meta: {
      title: "Beta gratuita del planificador financiero personal | nidhi",
      description: "Beta gratuita de nidhi, solo por invitación desde la lista de espera. Quienes participan tienen gratis las funciones de pago 12 meses tras lanzarse el planificador.",
    },
    title: "La beta del planificador",
    lead: "Estoy creando un planificador para vidas reales. Muestra en un solo lugar lo que tienes, debes, ganas y prevés gastar, proyectado hacia el futuro con los supuestos a la vista.",
    opens: "La beta es gratuita. Está previsto que se abra en el primer trimestre de 2027. El acceso puede abrirse antes, por etapas. La fecha de lanzamiento del planificador aún no está fijada.",
    inHeading: "Qué incluye el planificador",
    in: {
      netWorth: "Tu patrimonio neto de hoy, en las monedas que elijas, y cuánto hay en cada moneda que tienes. Después, proyectado años hacia delante, con los supuestos a la vista.",
      stop: "El año en que tus ahorros podrían cubrir tus gastos, con los supuestos que indiques.",
      whatIf: "Qué pasaría si ahorras más, te bajan el sueldo, la inflación sube o la rentabilidad baja. Y los grandes planes: qué supone para todo lo demás una casa dentro de cinco años, unos estudios o una boda.",
      not: "Lo que no es: una app de presupuestos ni un asesor. Tú introduces tus cifras; no se conecta a tu banco, no registra tus gastos y no elige inversiones.",
    },
    language: "La beta se abre primero en inglés. Los demás idiomas se irán añadiendo uno a uno.",
    getHeading: "Qué reciben quienes prueban la beta",
    get: {
      during: { heading: "Durante la beta", text: "Las funciones de pago son gratuitas." },
      freeYear: { heading: "Durante 12 meses tras el lanzamiento del planificador", text: "Las funciones de pago siguen siendo gratuitas. Este es tu año gratuito." },
      after: { heading: "Después de tu año gratuito", text: "Tú eliges: conservar las funciones de pago a un precio de fundador o pasar al plan gratuito." },
      noCard: "No se pide tarjeta durante la beta ni durante tu año gratuito. No se cobra nada a menos que decidas suscribirte.",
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
      remind: "Una vez que tengas cuenta, te lo recordaré 30 días, 14 días y 1 día antes de que termine tu año gratuito, en el planificador y por correo. Entonces tendrás dos opciones.",
      keepHeading: "Conservar las funciones de pago",
      keep: "Por formar parte de la beta, puedes suscribirte al precio de fundador. La facturación es anual. Puedes elegirlo hasta 30 días después de que termine tu año gratuito. El precio no cambia mientras mantengas la suscripción.",
      cancel: "Si cancelas más adelante, el precio de fundador termina. Si vuelves, pagas el precio normal.",
      freeHeading: "Pasar al plan gratuito",
      free: "Tus datos se conservan y puedes exportarlos cuando quieras.",
    },
    undecidedHeading: "Aún sin decidir",
    undecided: "Los precios y la fecha de lanzamiento no están fijados. Los anunciaré antes del lanzamiento del planificador.",
    whyHeading: "Por qué unirte",
    why: {
      early: "Ves el planificador antes de que se abra a todo el mundo.",
      shape: "Lo que me cuentes da forma a lo que llegue a ser.",
      whole: "Las herramientas gratuitas responden a una pregunta cada vez. El planificador se está creando para reunir todo el panorama, para que puedas comparar decisiones antes de tomarlas.",
    },
    howHeading: "Cómo entrar en la beta",
    invite: "La beta es solo por invitación. Las invitaciones se envían por etapas, así que no todo el mundo podrá crear una cuenta enseguida.",
    how: {
      join: "Apúntate a la lista de espera de abajo.",
      email: "Mientras estés en la lista de espera, recibirás un solo correo cuando se abra tu acceso. Ese correo es tu invitación.",
      account: "Crea tu cuenta mientras la beta está abierta. Quien lo hace forma parte de la beta.",
      use: "Usa el planificador y cuéntame qué le falta.",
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
      'Los pequeños cambios que hago en este sitio, a medida que salen, lo más reciente primero. Sin hoja de ruta ni cuenta atrás: solo lo que ha cambiado de verdad. Las lecciones nuevas están en la ruta de aprendizaje; esta página es para todo lo demás.',
    feedTitle: 'Qué ha cambiado en nidhi',
    followRss: 'Sigue estos cambios por RSS',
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
    planner: { text: "Cada herramienta responde a una pregunta. El planificador se está construyendo para reunir la situación completa. Quienes prueben la beta reciben sus funciones de pago gratis durante 12 meses tras el lanzamiento.", link: "Cómo funciona la beta del planificador" },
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
        desc: 'Proyecta tus ahorros miles de veces con rentabilidades tomadas del historial a largo plazo de los mercados mundiales. Mira un resultado bajo, uno mediano y uno alto, y con qué frecuencia el dinero dura una vez que vives de él.',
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
      education: {
        strong: 'Educativas, no asesoramiento.',
        rest: ' Cada herramienta te muestra los cálculos que hay detrás del resultado y los supuestos que usa, para que puedas aplicar la misma lógica a tu situación. Para las decisiones importantes, consulta a un profesional acreditado.',
      },
    },
    footer: {
      before: '¿Quieres el razonamiento completo detrás de estas herramientas? Lee la ',
      blogLink: 'ruta de aprendizaje de nidhi',
      middle: ', el temario en el que se basan, o descubre ',
      beliefsLink: 'lo que creo sobre el dinero y la planificación',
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
    title: 'Privacidad, con franqueza',
    intro:
      'En pocas palabras: recopilamos lo menos posible, no vendemos nada y puedes deshacerte de lo que tenemos cuando quieras. El planificador aún no está en marcha. Lo que este aviso dice sobre cómo el planificador trata los datos se aplicará cuando esté en marcha.',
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
      withConsent: 'Solo si haces clic en «Sí, me parece bien» en el aviso de cookies:',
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
          'Eventos de interacción en la calculadora de invertir o pagar deuda: que se mostró una comparación, si copias el enlace para compartir, si exportas una hoja de cálculo o un PDF, si reinicias el formulario y si abres una vista compartida, con su fuente de campaña. A diferencia de las otras herramientas, ninguno lleva una elección tuya: ni el país, ni la moneda, ni la opción de rentabilidad, ni la fecha de comparación. Si aceptas el aviso de cookies, los clics dentro del formulario de la calculadora no se registran y los mapas de calor se pausan en esa página. Al elegir un país, su historia de inflación se carga desde el propio nidhi.today, nunca desde el Banco Mundial. ',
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
        'Mapas de calor de clics y eventos capturados automáticamente: básicamente, en qué elementos de una página se hace clic, incluidos los clics en cosas que no responden («clics muertos»). Lo usamos para detectar enlaces rotos y diseños que confunden a la gente. No registramos en absoluto mediciones de velocidad de página ni errores del navegador. Un clic se describe solo con la etiqueta que el sitio da al elemento (su data-attr), el tipo de elemento y su posición en la página: nunca con su texto, su etiqueta de accesibilidad ni ningún otro atributo, que podría contener lo que escribiste.',
      consentVisitorId:
        'Un ID de visitante aleatorio que PostHog guarda en tu navegador (localStorage), para enlazar tus visitas entre sí. No contiene nombre ni correo, pero como enlaza tus visitas a lo largo del tiempo, distingue tu navegador de los demás. Eso lo hace seudónimo, no anónimo, y por eso espera a tu sí. Si después dices que no, se elimina; a partir de ahí, el ID dura solo mientras estás en cada página, así que los eventos posteriores no se enlazan con los anteriores.',
      planner: {
        anonymous:
          'Salvo que digas que sí en el aviso de cookies: visitas a páginas y eventos de uso, como qué pantalla abriste o que añadiste una cuenta, calculaste una proyección o guardaste un escenario hipotético. Esos eventos registran las cantidades solo como rangos aproximados. No llevan nombre, correo ni ID de cuenta, y cualquier ID de cuenta o de elemento en la dirección de una página se sustituye antes de enviar nada. No se guarda nada en tu navegador para ellos.',
        consented:
          'Solo si dices que sí: los mismos eventos, enlazados con un código creado a partir de tu cuenta, para ver dónde se atasca una persona a lo largo de sus visitas. El código no contiene tu nombre, tu correo ni tu ID de cuenta y no se puede convertir de nuevo en ellos, pero podemos relacionarlo con tu cuenta cuando nos pidas encontrar o borrar tus eventos. Entonces PostHog guarda un ID de visitante aleatorio en tu navegador para unir tus visitas.',
      },
      consentChoice: {
        before: 'Desde el 6 de noviembre de 2026 se guarda en una cookie (',
        after:
          ') para nidhi.today y sus subdominios, entre ellos el planificador, durante un año, así que una sola respuesta vale para los dos. Solo contiene «accepted» o «declined», y tu navegador la envía con cada solicitud a los dos sitios.',
        older:
          'Una elección hecha antes de esa fecha sigue en el localStorage de tu navegador con el mismo nombre y vale solo en este sitio; el planificador pregunta por su cuenta. En cuanto este sitio ve una respuesta compartida, esa copia anterior se elimina, así que no puede volver aquí. Si tu navegador bloquea las cookies, tu respuesta se guarda en el localStorage de este sitio, vale solo en este sitio y dura hasta que borres los datos de tu navegador.',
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
      singleOptIn: 'No hace falta ningún correo de confirmación. Si te invitamos, el planificador registra el estado de la invitación, como se explica más abajo.',
      invites:
        'Para elegir a quién invitar a la beta del planificador, alguien con acceso de administración en nidhi lee esta lista desde las herramientas de administración del planificador. Esas herramientas llegan a la hoja mediante un enlace protegido, con una clave secreta que se queda en el servidor del planificador y que nunca recibe quien tiene acceso de administración. Esa lectura envía al planificador solo tu correo electrónico, la página desde la que te apuntaste y cuándo lo hiciste. Estar en la lista no invita a nadie por sí solo: una persona elige cada invitación. La lista de espera sigue enviándote un solo correo: tu invitación a la beta.',
      total:
        'El sitio puede mostrar cuántas personas esperan una invitación a la beta: las de esta lista de espera más las personas voluntarias que marcaron la casilla de la beta del planificador, y cada una cuenta una sola vez aunque esté en ambas. Ese número se calcula dentro de nuestra cuenta de Google y solo el número sale de ella. Por debajo de 20 no se muestra ningún número. Desde 20 se redondea hacia abajo, a un múltiplo de 5 hasta 49 y a un múltiplo de 10 desde 50. No se muestra ninguna dirección de correo. Alguien que ya tenga información sobre una inscripción concreta o la elección de la beta podría deducirla a partir de un cambio en el total.',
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
        'Si marcaste la casilla de la beta del planificador, alguien con acceso de administración en nidhi puede leer tu correo electrónico y cuándo enviaste el formulario desde las herramientas de administración del planificador, que usan el mismo tipo de enlace protegido, para elegir a quién invitar. Esa lectura envía al planificador solo esas dos cosas, y solo de las personas que marcaron la casilla; tus demás respuestas se quedan en la hoja. Marcar la casilla no invita a nadie por sí solo: una persona elige cada invitación, y la invitación es el único correo que sale de ello.',
      total:
        'Si marcaste la casilla de la beta del planificador, también cuentas en el total de personas que esperan una invitación a la beta que el sitio puede mostrar (descrito arriba, en la lista de espera), una sola vez aunque estés también en la lista de espera. Solo se muestra el número, nunca tu dirección. Aquí también existe la posibilidad de deducción descrita arriba.',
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
          '), para mostrarte un discreto indicador de «leída» la próxima vez y sugerirte tu siguiente lección en la página de inicio y en la ruta de aprendizaje, incluido el siguiente paso de cada recorrido de «¿Cuál se parece a tu caso?».',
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
          rest: ' (Fráncfort, Alemania): nuestro encargado del tratamiento para la analítica. La grabación de sesiones está desactivada. En este sitio usamos su producto estándar, sin propiedades personalizadas de persona que te identifiquen, salvo si te suscribes: en ese caso, el estado de tu suscripción pasa a ser una propiedad del registro de persona para el análisis del embudo. En el planificador, con tu sí, los eventos se enlazan con el código de cuenta descrito arriba.',
        },
        google: {
          name: 'Google Workspace',
          before: ' (regiones de Google Cloud en la UE): nuestras direcciones de correo (',
          middle: ' para contacto general y soporte, ',
          after:
            ' para correos automáticos del producto, como invitaciones a la beta y envíos del boletín) y la hoja de Google Sheets que guarda las suscripciones al boletín y las altas en la lista de espera (en pestañas separadas), y el formulario de Google para quienes se ofrecen a traducir, con la hoja donde se guardan sus respuestas. Esas hojas son privadas: quien tiene acceso de administración en nidhi puede leerlas directamente, y el servidor del planificador solo puede obtener los campos descritos en la lista de espera y en el formulario de voluntariado. El script de la lista de espera también abre la hoja de voluntariado, dentro de nuestra cuenta de Google, para calcular el total de personas que esperan una invitación a la beta; solo ese número sale de ella. Las copias de revisión del voluntariado también están en esta cuenta, pero no son privadas de esa manera: cualquier persona con el enlace de una copia puede abrirla y editarla, como se describe en el formulario de voluntariado. Los lotes guardados, nuestras notas sobre ellos y el registro de los textos publicados son privados.',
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
      imports: 'No importamos la lista del boletín a otras herramientas ni sistemas de envío de correos. Cuando lo pide alguien con acceso de administración, el planificador lee los datos limitados de la lista de espera y de la lista de personas voluntarias interesadas en la beta, descritos arriba, para ayudar a elegir a quién invitar. En su base de datos solo se guardan las direcciones que invita alguien con acceso de administración, junto con los registros de invitación.',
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
          ' si alguien con acceso de administración te invita desde cualquiera de las dos listas, el planificador guardará tu correo electrónico, cuándo se creó la invitación, su caducidad, si se retiró o se usó y qué cuenta la usó. Quien tiene acceso de administración puede añadir además una nota breve a la invitación, por ejemplo para quién es; solo la ven quienes administran nidhi, y se elimina con el registro. Los registros de invitaciones sin usar se eliminan 30 días después de que caduquen o se retiren. Una invitación sin fecha de fin se conserva hasta que se retire o se use. Los registros de invitaciones usadas se eliminan junto con la cuenta. Para que lo eliminemos antes, escríbenos a hello@nidhi.today: eso incluye tanto la entrada de la hoja como el registro del planificador.',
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
        lead: 'La cookie del aviso de cookies:',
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
        beliefsLink: 'En qué creemos',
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
        'Esa página no existe en nidhi. Puede que se haya movido, que la URL esté mal escrita o que el enlace esté desactualizado. Vuelve al inicio para continuar.',
    },
    heading: '404',
    body: 'La página que buscas no existe.',
    cta: 'Ir al inicio',
  },

  /** The newsletter box. See the English catalog for what it promises. */
  subscribe: {
    region: 'Suscripción al boletín',
    title: 'Recibe las lecciones nuevas directamente en tu correo',
    text: 'Un correo cuando hay algo nuevo. Sin spam, cancela cuando quieras.',
    inEnglish: 'Las lecciones y los correos están en inglés.',
    readers: '{n}+ personas reciben las lecciones nuevas por correo.',
    emailLabel: 'Correo electrónico',
    button: 'Suscribirme',
    privacyBefore: 'Doble confirmación. ',
    privacyLink: 'Aviso de privacidad',
    privacyAfter: '.',
    rssFollow: 'Seguir por RSS',
    alreadySubscribed: 'Ya me suscribí',
    notNow: 'Ahora no',
    successTitle: 'Revisa tu correo',
    successBefore: 'Un enlace de confirmación va de camino a ',
    successAfter: '. Haz clic en el botón de ese correo para completar la suscripción. Es un momento.',
    yourEmail: 'tu correo',
    hintBefore: '¿No te ha llegado nada en un minuto? Si esta dirección ya estaba suscrita, no cambia nada y no llega ningún correo nuevo. Si no, revisa el spam o ',
    hintRetry: 'prueba con otra dirección',
    hintAfter: '.',
    compactSentBefore: 'Enlace de confirmación enviado a ',
    compactSentAfter: '.',
    compactRetry: 'Usar otro correo',
    confirmPrompt: '¿Es correcta esta dirección?',
    confirmYes: 'Sí, suscribirme',
    confirmChange: 'Cambiarla',
    noScript: 'Para apuntarte hace falta JavaScript, que en este navegador está desactivado o bloqueado. También puedes escribir a hello@nidhi.today.',
    undo: 'Deshacer',
    dismissedPermanent: '¡Gracias por suscribirte! Este aviso no volverá a aparecer en este dispositivo.',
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
    heading: 'Consigue una invitación a la beta del planificador',
    waitingAtLeast: '{n}+ personas esperan una invitación a la beta.',
    beta: { before: "Quienes prueben la beta reciben las funciones de pago gratis durante 12 meses tras el lanzamiento. ", link: "Cómo funciona la beta" },
    inEnglish: 'La beta del planificador y el correo de invitación estarán primero en inglés. Los demás idiomas se irán añadiendo uno a uno.',
    emailLabel: 'Correo electrónico',
    cta: 'Unirme a la lista',
    privacyBefore: 'Un solo correo, con tu invitación, cuando se abra el acceso. ',
    privacyLink: 'Aviso de privacidad',
    privacyAfter: '.',
    successTitle: 'Ya estás en la lista',
    successBody: 'Tu invitación llegará por correo cuando se abra el acceso. Es el único correo que envía la lista de espera.',
    rememberedBody: 'Ya te apuntaste desde este navegador. Tu invitación llegará por correo cuando se abra el acceso, así que no hace falta apuntarse otra vez en otro dispositivo.',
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
      title: 'nidhi | Entiende tu dinero y planifica lo que viene',
      description:
        'Lecciones gratuitas de finanzas personales y herramientas privadas para entender tu dinero y planificar el futuro, de lo básico a las finanzas multimoneda.',
      // The brand line "Money, understood" is rendered "El dinero, entendido"
      // everywhere; lower case here only because it follows a colon.
      imageAlt:
        'nidhi: el dinero, entendido. Lecciones gratuitas de finanzas personales y herramientas privadas para entender tu dinero y planificar tu futuro.',
    },
    /** Structured data, not visible text. It still reads in the page's language. */
    schema: {
      slogan: 'El dinero, entendido',
      organization:
        'nidhi ayuda a personas corrientes a entender su dinero: lecciones gratuitas y estructuradas de finanzas personales, herramientas privadas que funcionan en el navegador y un planificador para su futuro financiero. Empieza por lo básico y sigue siendo útil a medida que las finanzas se complican, también cuando el dinero está repartido entre varias monedas y países.',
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
      site: 'El dinero, entendido. Aprende finanzas personales, entiende tu propio dinero y planifica tu futuro, desde lo básico hasta las finanzas que abarcan varias monedas y países.',
    },
    /**
     * The bar under the header that points to /volunteers/ while the call
     * runs. The whole bar is one link; `link` is drawn as a pill after `text`,
     * and the page adds the arrow.
     */
    volunteers: { text: '¿Hablas bien otro idioma?', link: 'Ayuda a traducir nidhi' },
    hero: {
      heading: 'Entiende tu dinero, paso a paso',
      lead: 'Lee una lección breve. Pruébala con tus propias cifras en una herramienta gratuita. Pronto podrás ver el panorama completo en el planificador.',
      /** Jumps to the planner section; the page adds the arrow. */
      plannerLink: 'Ver el planificador',
    },
    /** "Which sounds like you?": see the English catalog. */
    situations: {
      heading: '¿Cuál se parece a tu caso?',
      read: 'Lee',
      try: 'Prueba',
      plan: 'Planifica',
      soon: 'en el planificador, pronto',
      more: 'Muchas más preguntas como estas, en {lessons} lecciones y {tools} herramientas.',
      moreLink: 'Encuentra la tuya',
      items: {
        basics: { who: '«Las finanzas son nuevas para mí y busco un punto de partida claro»', lesson: '¿Qué es el patrimonio neto?', plan: 'Lo que tienes, lo que debes, lo que ganas y lo que gastas, todo junto' },
        currencies: { who: '«Tengo dinero en más de un país»', lesson: 'Gestionar el dinero en varias monedas' },
        loans: { who: '«Estoy comparando ofertas de préstamo»', lesson: 'Cómo comparar las condiciones de un préstamo' },
      },
    },
    /** The lessons section: the ways in, one line each. */
    lessons: {
      heading: 'Entiende la idea, con lecciones gratuitas',
      body: 'Lecciones breves, para cualquier país. La ruta 1 no da nada por sabido.',
      finderLink: '¿No lo tienes claro? Encuentra lecciones para lo que necesitas',
      routeN: 'Ruta {n}: ',
      foot: 'Ver todas las lecciones',
      /** A route whose lessons are still scheduled: shown, not linked. */
      comingSoon: '{level} · lecciones próximamente',
      comingSoonNoLevel: 'Más lecciones',
      levelCount: '{level} · {count} lecciones',
      severalLevels: 'Lecciones de varios niveles',
      // Followed by the route's first lesson title, like doorContinue.
      start: 'Empieza',
      /** Replaces `start` for a route the reader has already begun. */
      doorContinue: 'Continúa con ',
      /** Replaces it once every lesson on the route is read. */
      doorRead: 'Has leído la ruta. ',
      doorPath: 'Sigue en la ruta de aprendizaje',
      inclusiveGo: 'Explorar',
    },
    tools: {
      heading: 'Pruébalo con tus propias cifras, con herramientas gratuitas',
      body: 'Sin cuenta. Las herramientas funcionan en tu navegador: lo que escribes se queda en tu dispositivo.',
      privacyLink: 'Qué hacen las herramientas con tus cifras',
    },
    planner: {
      badge: 'Beta en el primer trimestre de\u00a02027',
      heading: 'Míralo todo junto, en el planificador',
      body: "Cada herramienta responde a una pregunta. El planificador mantiene la situación completa en un solo lugar: lo que tienes, lo que debes, lo que ganas y lo que gastas, con los supuestos a la vista.",
      questions: {
        loan: '«¿Cómo cambiaría un préstamo nuevo lo que puedo ahorrar?»',
        currencies: '«¿Cuánto suman mis cuentas en distintas monedas?»',
      },
    },
    /** The founder's note: its heading, the founder's words, and the links under it. */
    note: {
      label: '¿Por qué nidhi? Una nota de quien lo fundó',
      quote: '«Muchos consejos sobre dinero acaban invitándote a comprar una inversión. En nidhi, nada acaba así. Creo que la educación financiera es un derecho de todas las personas. Las lecciones, gratuitas para siempre, explican con palabras sencillas cómo funciona cada idea y dónde falla. Así, tus decisiones son elecciones informadas, no conjeturas.»',
      signOff: 'Con cariño, desde Praga',
      trustLine: 'Sin anuncios. Sin venta de datos. Con fuentes citadas.',
    },
    helpCard: {
      eyebrow: 'Se busca ayuda voluntaria',
      heading: 'Ayuda a traducir nidhi',
      body: 'La interfaz está en cinco idiomas, traducida con ayuda de IA. Revisa una traducción o ayuda a traducir las lecciones que solo están en inglés.',
      link: 'Más información',
    },
    faq: {
      heading: 'Preguntas frecuentes',
      items: [
        {
          q: '¿Cuánto cuesta nidhi?',
          a: 'Las lecciones y las herramientas gratuitas no cuestan nada y no necesitan cuenta. Las lecciones seguirán siendo gratuitas, sin muro de pago. La beta del planificador también es gratuita. Tras el lanzamiento, el planificador tendrá un plan gratuito y funciones de pago, y quienes prueben la beta reciben las funciones de pago gratis durante 12 meses.',
        },
        {
          q: '¿Esto es asesoramiento financiero?',
          a: 'No. nidhi es educativo: explica cómo funciona el dinero y te permite modelar tu propia situación. No es un servicio de asesoría financiera con licencia. Para las decisiones importantes, consulta a un profesional acreditado.',
        },
      ],
    },
    levels: {
      discovery: 'Descubrimiento',
      building: 'Construcción',
      psychology: 'Psicología',
      optimizing: 'Optimización',
      mastery: 'Dominio',
    },
    startingPoints: {
      basics: {
        audience: 'Desde cero',
        situation: 'Empiezo desde el principio.',
        detail: 'Sabes que te convendría entender mejor tu dinero, pero no por dónde empezar. Empieza por las ideas sobre las que se construye todo lo demás.',
      },
      'no-plan': {
        audience: 'Algo de experiencia',
        situation: 'Tengo algunos ahorros, pero ningún plan.',
        detail: 'El dinero se va acumulando y no tienes claro qué debería estar haciendo ese dinero. Aprende para qué sirve cada cosa: el ahorro, la inversión y los objetivos.',
      },
      habits: {
        audience: 'Conoces la teoría',
        situation: 'Sé lo que tengo que hacer, pero no siempre lo hago.',
        detail: 'La mayoría de los errores con el dinero no tienen que ver con el conocimiento. Mira cómo la atención, los hábitos y las emociones moldean las decisiones que tomas.',
      },
      complex: {
        audience: 'Con experiencia',
        situation: 'Mis finanzas se han complicado.',
        detail: 'Proyecciones, escenarios hipotéticos, flujo de efectivo, comisiones e impuestos: las mismas ideas, con más piezas en juego.',
      },
    },
    toolCards: {
      netWorth: { question: '«¿Dónde estoy, sumando todas mis monedas?»', name: 'Calculadora de patrimonio neto', desc: 'Una moneda o varias.' },
      loanComparison: { question: '«¿Qué préstamo me sale más barato?»', name: 'Comparador de préstamos', desc: 'Ofertas de préstamo, una al lado de otra.' },
      monteCarlo: { question: '«¿Qué abanico de resultados podría tener mi plan?»', name: 'Simulador Monte Carlo', desc: 'Un abanico de resultados, no una sola línea.' },
      inflation: { question: '«¿Mi dinero sigue el ritmo de los precios?»', name: 'Calculadora de inflación', desc: 'Pasado, futuro y tu subida salarial, descontada la inflación.' },
      investOrPayOff: { question: '«¿Invierto o pago primero mi deuda?»', name: 'Invertir o pagar deuda', desc: 'Dos caminos, la misma fecha, descontada la inflación.' },
    },
  },

  ...learnEs,
  ...howToEs,
  tools: toolsEs,
};

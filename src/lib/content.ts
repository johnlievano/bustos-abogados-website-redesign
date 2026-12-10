export const contact = {
  email: 'contacto@bustosabogados.com',
  phone: '+57 310 523 4507',
  tel: '+573105234507',
  whatsapp: 'https://api.whatsapp.com/send/?phone=573105234507&text=Hola%2C+quisiera+consultar+con+Bustos+Abogados',
  usPhone: '+1 754 274 9490',
  usTel: '+17542749490',
};

export const officialLinks = {
  payments: 'https://bustosabogados.com/pagos-gracias-por-su-negocio/',
  sitemap: 'https://bustosabogados.com/mapa-del-sitio/',
};

export const clientStories = [
  { initials: 'AD', name: 'Antonio Díaz', role: 'Manager · Hawk Express', story: 'Cuenta que obtuvo el registro estadounidense de la marca de su empresa para servicios logísticos ante la USPTO. Destaca la rapidez del trámite y el acompañamiento del equipo.' },
  { initials: 'MC', name: 'Marcela Cadena', role: 'Emprendedora · Tejidos Cadena', story: 'Solicitó el registro directamente y recibió una objeción de la SIC. Valora que la firma la asesorara con agilidad y cuenta que finalmente registró su marca.' },
  { initials: 'AR', name: 'Andrea Ramírez', role: 'Gerente · Eccosis Ingeniería', story: 'Destaca la representación en litigios tributarios y la asesoría en propiedad intelectual. Atribuye a ese acompañamiento valor y ahorro para su empresa.' },
];

export const offices = [
  { city: 'Bogotá, Colombia', address: 'Calle 127A # 53A-45', map: 'https://www.google.com/maps/place/Cl+127+A+%2353a-45,+Bogot%C3%A1/@4.7095169,-74.0650256,17z/data=!3m1!4b1!4m6!3m5!1s0x8e3f853253a2e32f:0xb152779cc10dd11a!8m2!3d4.7095169!4d-74.0624507!16s%2Fg%2F11j3jp2lft' },
  { city: 'Fort Lauderdale, EE. UU.', address: '1 E Broward Blvd #700', map: 'https://www.google.com/maps/search/?api=1&query=1%20E%20Broward%20Blvd%20%23700%2C%20Fort%20Lauderdale%2C%20FL' },
];

export type Practice = {
  slug: string;
  number: string;
  title: string;
  short: string;
  heading: string;
  intro: string;
  audience: string;
  services: string[];
  prepare: string[];
  related: string[];
  icon: string;
  source: string;
};

export const practices: Practice[] = [
  {
    slug: 'marcas',
    number: '01',
    title: 'Marcas y signos distintivos',
    short: 'Busque, registre y gestione el nombre, el logotipo o el lema que identifica sus productos o servicios.',
    heading: 'Del nombre elegido a una marca protegida',
    intro: 'La búsqueda de antecedentes ayuda a decidir si conviene solicitar un signo y cómo definir los productos o servicios que amparará. La firma orienta la estrategia para Colombia y Estados Unidos conforme al mercado y al titular de la marca.',
    audience: 'Emprendedores que preparan un lanzamiento y empresas que necesitan gestionar o ampliar su portafolio de marcas.',
    services: [
      'Búsqueda de signos similares y opinión sobre registrabilidad.',
      'Definición de clases y preparación de solicitudes de marcas o lemas comerciales.',
      'Seguimiento de solicitudes y respuesta a objeciones u oposiciones.',
      'Vigilancia, renovaciones y gestión de licencias de marca.',
    ],
    prepare: ['El nombre, logotipo o lema que quiere proteger.', 'Los productos o servicios que identificará con el signo.', 'Los países donde lo usa o planea comercializar.'],
    related: ['litigios', 'derechos-de-autor', 'patentes-y-secretos'],
    icon: 'registered',
    source: 'https://bustosabogados.com/propiedad-intelectual-colombia-latinoamerica/abogados-expertos-registros-marcas/',
  },
  {
    slug: 'patentes-y-secretos',
    number: '02',
    title: 'Patentes, diseños y secretos',
    short: 'Evalúe cómo proteger una solución técnica, la apariencia de un producto o información empresarial confidencial.',
    heading: 'Qué proteger antes de divulgar una innovación',
    intro: 'Una invención, un diseño industrial y un secreto empresarial protegen aspectos distintos de un desarrollo. La firma analiza qué parte aporta valor, si se ha divulgado y qué medidas corresponden para protegerla en el mercado de interés.',
    audience: 'Inventores, equipos de investigación y empresas que desarrollan productos, procesos o conocimiento reservado.',
    services: [
      'Búsqueda de antecedentes técnicos y evaluación de patentabilidad.',
      'Preparación y seguimiento de solicitudes de patentes, modelos de utilidad y diseños industriales.',
      'Acuerdos de confidencialidad, clasificación de información y protocolos de acceso.',
      'Seguimiento y mantenimiento de derechos de propiedad industrial.',
    ],
    prepare: ['Una descripción general y no confidencial del desarrollo.', 'El estado del prototipo y las fechas de cualquier divulgación.', 'Los países donde se fabricará, comercializará o usará.'],
    related: ['litigios', 'derechos-de-autor', 'tributario'],
    icon: 'spark',
    source: 'https://bustosabogados.com/propiedad-intelectual-colombia-latinoamerica/patentes/',
  },
  {
    slug: 'derechos-de-autor',
    number: '03',
    title: 'Derechos de autor y entretenimiento',
    short: 'Proteja obras, software y contenidos, y aclare los permisos para producirlos, publicarlos o distribuirlos.',
    heading: 'Quién creó la obra y cómo puede utilizarse',
    intro: 'La firma acompaña el registro de obras en Colombia y Estados Unidos y revisa la titularidad y los permisos de uso. En proyectos con varios creadores, una revisión de los acuerdos ayuda a determinar quién puede autorizar la publicación, adaptación o distribución.',
    audience: 'Autores, desarrolladores, productoras, artistas y empresas que crean o incorporan contenidos de terceros.',
    services: [
      'Asesoría para el registro de obras y software.',
      'Revisión de cesiones, licencias y demás autorizaciones de uso.',
      'Evaluación de derechos sobre materiales incorporados en producciones y contenidos digitales.',
      'Orientación sobre reclamaciones por usos de obras en plataformas digitales.',
    ],
    prepare: ['El tipo de obra, su etapa y los nombres de quienes participaron.', 'Los permisos, licencias o acuerdos que ya existen.', 'Los medios y territorios donde se divulgará o usará.'],
    related: ['litigios', 'tributario', 'marcas'],
    icon: 'copyright',
    source: 'https://bustosabogados.com/derechos-de-autor-colombia-y-usa/',
  },
  {
    slug: 'litigios',
    number: '04',
    title: 'Litigios de propiedad intelectual',
    short: 'Evalúe una reclamación, preserve evidencia y defina cómo responder a una controversia sobre propiedad intelectual.',
    heading: 'Cómo actuar ante una disputa por sus derechos',
    intro: 'Ante una presunta infracción o una reclamación, la firma revisa el derecho invocado, la conducta en disputa, las pruebas y la autoridad competente. Ese análisis permite decidir si corresponde responder, negociar o acudir a un procedimiento administrativo o judicial.',
    audience: 'Titulares que detectaron un uso no autorizado y personas o empresas que recibieron una oposición, reclamación o demanda de propiedad intelectual.',
    services: [
      'Análisis de infracciones y de la evidencia disponible.',
      'Revisión y respuesta a requerimientos de cese y desistimiento.',
      'Representación en procedimientos administrativos y judiciales de propiedad intelectual.',
      'Negociación y evaluación de acuerdos para resolver la controversia.',
    ],
    prepare: ['Una cronología de los hechos y los plazos de respuesta.', 'Los datos del derecho invocado, como su titular o número de registro.', 'Una lista de las comunicaciones y evidencias disponibles.'],
    related: ['marcas', 'derechos-de-autor', 'patentes-y-secretos'],
    icon: 'shield',
    source: 'https://bustosabogados.com/propiedad-intelectual-colombia-latinoamerica/representacion-judicial-propiedad-intelectual/',
  },
  {
    slug: 'tributario',
    number: '05',
    title: 'Derecho tributario e intangibles',
    short: 'Revise las obligaciones fiscales de su actividad y el tratamiento de ingresos asociados a regalías y otros intangibles.',
    heading: 'Impuestos, regalías y actuaciones de la autoridad',
    intro: 'El equipo jurídico y contable revisa las consecuencias tributarias de operaciones y contratos, incluidos los ingresos por licencias o regalías. También acompaña a contribuyentes que necesitan responder una actuación de la DIAN o de una autoridad municipal.',
    audience: 'Contribuyentes, empresas, artistas y productoras con preguntas fiscales o actuaciones de una autoridad tributaria.',
    services: [
      'Consultoría y planeación tributaria.',
      'Análisis del tratamiento fiscal de regalías y contratos vinculados a intangibles.',
      'Atención de requerimientos y litigios ante autoridades tributarias.',
      'Asesoría en obligaciones y sanciones relacionadas con información exógena.',
    ],
    prepare: ['El impuesto, la entidad y los períodos involucrados.', 'El tipo de operación o ingreso que se quiere consultar.', 'La fecha de notificación y el plazo de respuesta, si existe una actuación.'],
    related: ['civil-comercial', 'derechos-de-autor', 'marcas'],
    icon: 'layers',
    source: 'https://bustosabogados.com/propiedad-intelectual-colombia-latinoamerica/bustos-abogados-derecho-tributario/',
  },
  {
    slug: 'civil-comercial',
    number: '06',
    title: 'Derecho civil y comercial',
    short: 'Revise contratos, resuelva controversias civiles o comerciales y consulte sobre procesos de contratación estatal.',
    heading: 'Contratos, acuerdos y controversias empresariales',
    intro: 'La firma revisa obligaciones contractuales y acompaña conflictos civiles, comerciales y administrativos. Según el asunto, la consulta puede centrarse en prevenir una disputa, preparar una conciliación o revisar las condiciones para participar en un proceso de contratación pública.',
    audience: 'Personas y empresas que negocian un contrato, enfrentan un conflicto por su cumplimiento o evalúan una oportunidad de contratación estatal.',
    services: [
      'Revisión de acuerdos civiles y comerciales y de las obligaciones de las partes.',
      'Asesoría para conciliaciones y otras vías de solución de controversias.',
      'Representación en asuntos civiles, comerciales y administrativos.',
      'Orientación sobre requisitos de contratación estatal.',
    ],
    prepare: ['El tipo de contrato, conflicto o convocatoria que quiere revisar.', 'Las partes involucradas y las obligaciones discutidas.', 'Las fechas de cumplimiento, audiencia o presentación de ofertas.'],
    related: ['litigios', 'tributario', 'marcas'],
    icon: 'briefcase',
    source: 'https://bustosabogados.com/bustos-abogados-propiedad-intelectual/',
  },
];

export const articles = [
  { slug:'registrar-marca-colombia', category:'MARCAS · COLOMBIA', title:'¿Cómo se registra una marca en Colombia?', description:'Una guía general de las etapas ante la Superintendencia de Industria y Comercio y las preguntas que conviene hacerse antes de solicitar el registro.', source:'https://bustosabogados.com/2026/05/07/como-registrar-una-marca-en-colombia/', read:'5 min', body:['En Colombia, las solicitudes de registro de marca se presentan ante la Superintendencia de Industria y Comercio (SIC). Antes de presentar una solicitud conviene identificar el signo que se quiere proteger y los productos o servicios que distinguirá.','Una búsqueda de antecedentes ayuda a conocer marcas anteriores que podrían presentar conflictos. No garantiza la concesión del registro, pero aporta información útil para decidir cómo avanzar.','Durante el trámite pueden surgir requerimientos u oposiciones de terceros. Cada caso requiere revisar sus circunstancias y responder dentro de los términos aplicables.'] },
  { slug:'marca-y-camara-de-comercio', category:'MARCAS · PREGUNTAS FRECUENTES', title:'Registrar su empresa no es lo mismo que registrar su marca', description:'La matrícula mercantil y el registro marcario cumplen propósitos diferentes. Conozca por qué importa distinguirlos.', source:'https://bustosabogados.com/2026/08/22/registrar-mi-empresa-en-camara-de-comercio-protege-mi-marca/', read:'3 min', body:['La inscripción de una empresa en la Cámara de Comercio y el registro de una marca son trámites distintos. La primera se relaciona con la actividad mercantil; el segundo busca proteger un signo que identifica productos o servicios.','Si el nombre de su negocio es importante para su actividad, vale la pena revisar si puede solicitarse como marca y en qué clases de productos o servicios.','La conveniencia y el alcance de una solicitud dependen de cada caso; una revisión de antecedentes puede ayudarle a tomar una decisión informada.'] },
  { slug:'marca-estados-unidos', category:'MARCAS · ESTADOS UNIDOS', title:'Marcas en Estados Unidos: por dónde empezar', description:'Un primer vistazo al alcance territorial de las marcas y a las decisiones previas a una solicitud ante la USPTO.', source:'https://bustosabogados.com/2026/06/16/2026-06-16-como-registrar-marca-estados-unidos/', read:'4 min', body:['Los derechos marcarios tienen un componente territorial. Si su actividad comercial se dirige a Estados Unidos, puede ser relevante evaluar la protección de su marca en ese país.','La solicitud federal se tramita ante la United States Patent and Trademark Office (USPTO). Identificar el signo, los productos o servicios y la base de presentación son pasos importantes antes de iniciar.','Una búsqueda preliminar puede mostrar posibles conflictos. Las condiciones y requisitos dependen de la situación concreta de la marca y de su uso previsto.'] },
];

export const faqs = [
  { q:'¿Qué es una marca?', a:'Una marca es un signo que distingue los productos o servicios de un negocio de los de otros en el mercado. Puede presentarse, por ejemplo, como un nombre, un logotipo o una combinación de los dos.' },
  { q:'¿Debo registrar mi marca?', a:'Puede usar un nombre en el comercio sin haberlo registrado. Si quiere obtener la protección que concede el registro, conviene evaluar una solicitud en los países donde opera o planea ofrecer sus productos o servicios.' },
  { q:'¿Se pueden registrar palabras y logotipos?', a:'Sí. Una marca puede consistir en una palabra, un elemento gráfico o una combinación. La autoridad evalúa si el signo distingue los productos o servicios solicitados y si existen impedimentos, como el riesgo de confusión con derechos anteriores.' },
  { q:'¿Ante qué entidad se registra una marca en Colombia, la Unión Europea y Estados Unidos?', a:'En Colombia, la solicitud se presenta ante la Superintendencia de Industria y Comercio (SIC). Para obtener una marca de la Unión Europea se acude a la EUIPO, mientras que la protección en un solo país puede tramitarse ante su oficina nacional. En Estados Unidos, el registro federal se solicita ante la USPTO.' },
  { q:'¿Por qué registrar una marca?', a:'El registro otorga a su titular el derecho exclusivo de usar la marca para los productos o servicios amparados y en el territorio correspondiente. También facilita su licenciamiento y ofrece herramientas para actuar ante usos que puedan generar confusión.' },
  { q:'¿Por qué hacer una búsqueda de antecedentes marcarios?', a:'Buscar antecedentes ayuda a detectar signos iguales o parecidos en productos o servicios relacionados y a valorar ajustes antes de invertir en la marca. El resultado orienta la decisión y no garantiza la aprobación.' },
  { q:'¿Cuál es el proceso para registrar una marca en Colombia?', a:'Se identifica el signo, el titular y las clases de productos o servicios. Después se radica la solicitud y se paga la tasa correspondiente. La SIC revisa los requisitos formales, publica la solicitud para que terceros puedan presentar oposiciones y examina si procede conceder el registro.' },
];

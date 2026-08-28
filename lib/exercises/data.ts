import { Exercise } from "./types";

export const EXERCISES: Exercise[] = [
  // ───────────────────────── Sección A ─────────────────────────
  {
    id: "A1",
    orden: 1,
    seccion: "A",
    titulo: "El evento del sábado",
    enunciado:
      "Jueves 18:00. Lanzamiento de una marca premium este sábado. La influencer principal acaba de anunciar por Instagram que no irá, un medio ya publicó que “el evento se cae” y el cliente te llama furioso.",
    tipo: "texto_abierto",
    evaluacion: "ia",
    editableAdmin: false,
    competencias: [
      { competencia: "cliente", peso: 0.5 },
      { competencia: "resiliencia", peso: 0.5 },
    ],
    config: {
      campos: [
        { id: "mensaje_cliente", label: "Escribe el mensaje que le envías al cliente esta noche", maxPalabras: 120 },
        { id: "accion_1", label: "Primera acción que ejecutas", maxPalabras: 25 },
        { id: "accion_2", label: "Segunda acción que ejecutas", maxPalabras: 25 },
        { id: "accion_3", label: "Tercera acción que ejecutas", maxPalabras: 25 },
      ],
      rubrica: [
        "Se hace cargo sin excusas ni culpar a terceros",
        "Tono calmado y profesional",
        "Plan concreto y ordenado",
        "No promete lo que no controla",
        "Redacción limpia",
      ],
    },
  },
  {
    id: "A2",
    orden: 2,
    seccion: "A",
    titulo: "Ese mensaje",
    enunciado: "Recibes este WhatsApp del cliente, sin contexto adicional:",
    tipo: "texto_abierto",
    evaluacion: "ia",
    editableAdmin: false,
    competencias: [
      { competencia: "cliente", peso: 0.5 },
      { competencia: "criterio", peso: 0.25 },
      { competencia: "resiliencia", peso: 0.25 },
    ],
    config: {
      contexto: [{ titulo: "WhatsApp del cliente", valor: "Oye, no sé si esto está funcionando. Lo hablamos el lunes." }],
      campos: [
        { id: "hipotesis", label: "¿Qué crees que está pasando realmente?", maxPalabras: 80 },
        { id: "respuesta", label: "¿Qué respondes hoy? Escribe el mensaje tal cual lo enviarías.", maxPalabras: 150 },
      ],
      rubrica: [
        "Lee contexto antes de reaccionar",
        "Formula hipótesis en vez de asumir culpa o atacar",
        "Respuesta breve, cálida, que abre conversación sin sonar defensiva",
      ],
    },
  },
  {
    id: "A3",
    orden: 3,
    seccion: "A",
    titulo: "Cómo trabajas",
    enunciado: "Indica tu grado de acuerdo con cada afirmación y luego responde la pregunta.",
    tipo: "compuesto",
    evaluacion: "mixta",
    editableAdmin: false,
    competencias: [{ competencia: "resiliencia", peso: 1.0 }],
    partes: [
      {
        id: "escala",
        label: "Afirmaciones",
        parte: {
          tipo: "likert",
          config: {
            scaleMin: 1,
            scaleMax: 5,
            items: [
              { id: "l1", label: "Tiendo a recuperarme rápido después de un mal resultado.", invertido: false },
              { id: "l2", label: "Me cuesta salir adelante cuando un proyecto se complica.", invertido: true },
              { id: "l3", label: "No me toma mucho tiempo recuperarme de una situación estresante.", invertido: false },
              { id: "l4", label: "Cuando algo sale mal me cuesta volver a la normalidad.", invertido: true },
              { id: "l5", label: "Suelo atravesar los momentos difíciles sin mayor problema.", invertido: false },
              { id: "l6", label: "Me demoro mucho en superar los tropiezos.", invertido: true },
            ],
          },
        },
      },
      {
        id: "conductual",
        label: "Pregunta",
        parte: {
          tipo: "texto_abierto",
          config: {
            campos: [
              {
                id: "relato",
                label:
                  "Cuéntanos un proyecto que salió mal por responsabilidad tuya. ¿Qué hiciste esa misma semana y qué cambiaste después?",
                maxPalabras: 200,
              },
            ],
            rubrica: [
              "Hay responsabilidad real y propia (no un fracaso ajeno disfrazado)",
              "Acción concreta en el corto plazo",
              "Aprendizaje aplicado, no genérico",
            ],
          },
        },
      },
    ],
  },

  // ───────────────────────── Sección B ─────────────────────────
  {
    id: "B1",
    orden: 4,
    seccion: "B",
    titulo: "Tu lunes a las 9:00",
    enunciado: "Estos son los 9 ítems que tienes. Ordénalos según cómo los atacarías y marca cuáles delegarías.",
    tipo: "ranking",
    evaluacion: "auto",
    editableAdmin: false,
    competencias: [
      { competencia: "orden", peso: 0.7 },
      { competencia: "criterio", peso: 0.3 },
    ],
    config: {
      timeLimitSeconds: 480,
      delegable: true,
      items: [
        { id: 1, label: "Reporte mensual que el cliente pidió para las 11:00." },
        { id: 2, label: "Influencer que no publicó lo pactado ayer." },
        { id: 3, label: "Periodista pide una declaración del cliente antes de mediodía." },
        { id: 4, label: "Cotización de proveedor de evento que vence hoy." },
        { id: 5, label: "Feedback creativo pendiente que el equipo espera hace dos días." },
        { id: 6, label: "Reunión interna semanal de estado." },
        { id: 7, label: "Cliente pide cambiar la fecha de un evento en tres semanas." },
        { id: 8, label: "Factura rechazada por finanzas del cliente." },
        { id: 9, label: "Correo de un cliente potencial que pide reunión." },
      ],
      clave: [3, 1, 2, 4, 5, 8, 9, 6, 7],
      delegablesEsperados: [4, 6, 8],
      noDelegablesEsperados: [1, 3, 9],
    },
  },
  {
    id: "B2",
    orden: 5,
    seccion: "B",
    titulo: "Antes de enviarlo",
    enunciado:
      "Lee este brief antes de que salga al cliente:\n\n" +
      "“Activación Hendricks en el festival, evento el 31 de junio. El presupuesto total es de $18 millones para toda la producción. " +
      "Trabajaremos con 20 influencers con alcance total de 15.000 seguidores, coordinados por Carolina (contacto de prensa). " +
      "Detalle de costos: producción $9.500.000, talentos $6.700.000 y logística $1.800.000. " +
      "La marca Hendrick's estará presente en toda la señalética del recinto y en la carpa principal. " +
      "Cualquier consulta de prensa dirigirla a Catalina, quien coordinará las entrevistas del día del evento.”",
    tipo: "deteccion",
    evaluacion: "auto",
    editableAdmin: false,
    competencias: [{ competencia: "orden", peso: 1.0 }],
    config: {
      timeLimitSeconds: 360,
      maxLineas: 8,
      brief: "(ver enunciado)",
      erroresPlantados: [
        "El evento está fechado el 31 de junio, un día que no existe (junio tiene 30 días).",
        "El presupuesto total dice $18 millones en el texto pero la suma de la tabla de costos da $18.000.000... revisar: en realidad el texto dice $18 millones y luego se detalla $1.800.000 como parte de logística, hay una inconsistencia de escala entre las cifras mencionadas.",
        "La marca aparece escrita como 'Hendricks' (sin apóstrofe) en la primera mención y como 'Hendrick's' (con apóstrofe) más adelante.",
        "Se dice '20 influencers con alcance total de 15.000 seguidores', una cifra de alcance total inconsistente con la cantidad de influencers involucrados.",
        "El contacto de prensa se llama 'Carolina' en la primera mención y 'Catalina' en la segunda.",
      ],
    },
  },

  // ───────────────────────── Sección C ─────────────────────────
  {
    id: "C1",
    orden: 6,
    seccion: "C",
    titulo: "Del brief interno al cliente",
    enunciado:
      "Este es el brief interno que te pasó el equipo de cuentas, tal cual, para la activación de una marca de cerveza en un festival de música:\n\n" +
      "“Ok entonces la wea es así, tenemos que armar la activación de la marca en el festival, el escenario secundario nosotros lo vamos a brandear completo con el step and repeat " +
      "y ojo que el cliente quiere que quede como el del festival del año pasado pero mejorado, ah y también hay que ver el tema de los promotores porque RRHH todavía no confirma cuántos van a ser, " +
      "por otro lado hay que mandar el brief a producción antes del viernes porque si no no llegamos con los tiempos de fabricación del stand, el cliente también preguntó por el tema de las activaciones digitales " +
      "pero eso lo va a ver directamente con el equipo de digital así que no es prioridad nuestra ahora, lo urgente en realidad es cerrar el layout del stand y la cantidad de cheers de cerveza que vamos a regalar " +
      "porque eso también depende de permisos municipales que hay que tramitar esta semana sí o sí, y dato importante: el festival se mueve de fecha, ya no es el 14 sino el 21, así que hay que avisarle a todos los proveedores.",
    tipo: "texto_abierto",
    evaluacion: "ia",
    editableAdmin: false,
    competencias: [
      { competencia: "lenguaje", peso: 0.8 },
      { competencia: "orden", peso: 0.2 },
    ],
    config: {
      timeLimitSeconds: 600,
      campos: [{ id: "correo", label: "Conviértelo en un correo al cliente de máximo 5 líneas con los próximos pasos.", maxPalabras: 120 }],
      rubrica: [
        "Claridad",
        "Jerarquía de información (lo importante primero)",
        "Ortografía y puntuación",
        "Cero relleno ni jerga interna",
        "Cierre con acción clara",
      ],
    },
  },
  // ───────────────────────── Sección D ─────────────────────────
  {
    id: "D2",
    orden: 9,
    seccion: "D",
    titulo: "Los próximos 12 meses",
    enunciado:
      "¿Qué comportamiento de consumo o cultural deberían capitalizar las marcas premium en Chile en los próximos 12 meses? Responde en tres partes.",
    tipo: "texto_abierto",
    evaluacion: "ia",
    editableAdmin: false,
    competencias: [
      { competencia: "actualidad", peso: 0.5 },
      { competencia: "criterio", peso: 0.25 },
      { competencia: "creatividad", peso: 0.25 },
    ],
    config: {
      campos: [
        { id: "tendencia", label: "Una tendencia", maxPalabras: 60 },
        { id: "argumento", label: "Un argumento", maxPalabras: 60 },
        { id: "idea", label: "Una idea de activación", maxPalabras: 60 },
      ],
      rubrica: [
        "La tendencia es observable y específica",
        "El argumento conecta con el consumidor premium",
        "La idea es ejecutable y coherente con la tendencia",
      ],
    },
  },

  // ───────────────────────── Sección E ─────────────────────────
  {
    id: "E1",
    orden: 10,
    seccion: "E",
    titulo: "El influencer del millón de seguidores",
    enunciado: "El cliente insiste en contratar a un influencer con 1.000.000 de seguidores porque “es el más grande”. Estos son los datos que tienes:",
    tipo: "texto_abierto",
    evaluacion: "ia",
    editableAdmin: false,
    competencias: [
      { competencia: "criterio", peso: 0.6 },
      { competencia: "cliente", peso: 0.4 },
    ],
    config: {
      contexto: [
        { titulo: "Engagement", valor: "0,4%" },
        { titulo: "Audiencia fuera de Chile", valor: "58%" },
        { titulo: "Tarifa vs. promedio de categoría", valor: "3 veces el promedio" },
      ],
      campos: [
        { id: "respuesta_cliente", label: "¿Qué le dices al cliente?", maxPalabras: 120 },
        { id: "propuesta", label: "¿Qué propones en su lugar?", maxPalabras: 80 },
      ],
      rubrica: [
        "Usa los tres datos",
        "Contradice al cliente con respeto y sin condescendencia",
        "Ofrece alternativa concreta",
        "No cede ni se pone rígido",
      ],
    },
  },
  {
    id: "E2",
    orden: 11,
    seccion: "E",
    titulo: "Cinco situaciones",
    enunciado: "En cada escenario, elige la MEJOR y la PEOR opción entre las cuatro alternativas.",
    tipo: "juicio_situacional",
    evaluacion: "auto",
    editableAdmin: true,
    competencias: [
      { competencia: "criterio", peso: 0.7 },
      { competencia: "cliente", peso: 0.3 },
    ],
    config: {
      escenarios: [
        {
          id: "s1",
          situacion: "El cliente te pide publicar un comunicado con un dato que sabes que es falso.",
          opciones: [
            "Publicas el comunicado tal cual lo pidió el cliente, sin comentarios.",
            "Le explicas al cliente por qué ese dato es un problema y propones una versión corregida antes de publicar.",
            "Publicas el comunicado, pero avisas por escrito que tú no estás de acuerdo, por si acaso.",
            "Te niegas a publicar nada y dejas de responder al cliente hasta que decida.",
          ],
          mejor: 1,
          peor: 0,
        },
        {
          id: "s2",
          situacion: "Un periodista te llama pidiendo confirmar un rumor sobre el cliente.",
          opciones: [
            "Confirmas lo que sabes off the record para mantener buena relación con el periodista.",
            "Le cuelgas el teléfono sin responder nada.",
            "Le agradeces la consulta, no confirmas ni desmientes, y le ofreces volver con una respuesta oficial en un plazo acotado.",
            "Le dices que no tienes idea de qué está hablando, aunque sí sabes algo.",
          ],
          mejor: 2,
          peor: 0,
        },
        {
          id: "s3",
          situacion: "Un influencer publica algo polémico ajeno a la marca el mismo día de la campaña.",
          opciones: [
            "Ignoras la publicación del influencer y sigues con la campaña como si nada.",
            "Evalúas rápido el riesgo real para la marca, y solo si hay riesgo real, ajustas el plan del día (pausar, distanciar mensajes, o seguir).",
            "Cancelas toda la campaña de inmediato, por si acaso.",
            "Le pides públicamente al influencer que borre su publicación polémica.",
          ],
          mejor: 1,
          peor: 2,
        },
        {
          id: "s4",
          situacion: "El cliente quiere copiar casi literal una activación reciente de la competencia.",
          opciones: [
            "Lo ejecutas tal cual lo pide, es el cliente quien decide.",
            "Le dices que no se puede y no ofreces alternativa.",
            "Le explicas el riesgo de copiar y le propones una versión propia que capture la misma oportunidad de forma distinta.",
            "Ejecutas la idea pero cambiando solo el logo, para cubrirte.",
          ],
          mejor: 2,
          peor: 3,
        },
        {
          id: "s5",
          situacion: "Un miembro de tu equipo te cuenta que el cliente le habló de forma irrespetuosa.",
          opciones: [
            "Le dices que son cosas que pasan con los clientes y que lo deje pasar.",
            "Escuchas a tu equipo, validas lo que sintió, y planteas el tema directamente con el cliente de forma profesional.",
            "Vas inmediatamente a reclamarle al cliente de forma agresiva, defendiendo a tu equipo.",
            "Cambias a esa persona del proyecto sin hablar del tema con el cliente.",
          ],
          mejor: 1,
          peor: 0,
        },
      ],
    },
  },

  // ───────────────────────── Sección F ─────────────────────────
  {
    id: "F1",
    orden: 12,
    seccion: "F",
    titulo: "Las 16:00 de hoy",
    enunciado:
      "Tu equipo: un creativo brillante que siempre entrega tarde; una ejecutiva junior muy ordenada pero sin criterio propio; un productor excelente que choca con el cliente. " +
      "Son las 16:00 y el cliente pidió un cambio importante para mañana a las 10:00.",
    tipo: "texto_abierto",
    evaluacion: "ia",
    editableAdmin: false,
    competencias: [
      { competencia: "equipos", peso: 0.8 },
      { competencia: "cliente", peso: 0.2 },
    ],
    config: {
      campos: [
        { id: "asignacion", label: "¿Quién hace qué esta tarde?", maxPalabras: 100 },
        { id: "conversacion_creativo", label: "¿Qué le dices al creativo?", maxPalabras: 50 },
        { id: "conversacion_junior", label: "¿Qué le dices a la ejecutiva junior?", maxPalabras: 50 },
        { id: "conversacion_productor", label: "¿Qué le dices al productor?", maxPalabras: 50 },
      ],
      rubrica: [
        "Asigna según fortalezas reales, no por igual",
        "Adapta el tono y el mensaje a cada persona",
        "Protege al cliente del roce con el productor sin castigar al productor",
        "No lo hace todo él/ella",
      ],
    },
  },

  // ───────────────────────── Sección G ─────────────────────────
  {
    id: "G1",
    orden: 13,
    seccion: "G",
    titulo: "Sin presupuesto extra",
    enunciado: "Un cliente de retail quiere notoriedad en prensa en dos semanas. Presupuesto adicional: cero. Dame 3 ideas, una línea cada una.",
    tipo: "texto_abierto",
    evaluacion: "ia",
    editableAdmin: false,
    competencias: [
      { competencia: "creatividad", peso: 0.8 },
      { competencia: "actualidad", peso: 0.2 },
    ],
    config: {
      campos: [
        { id: "idea_1", label: "Idea 1", maxPalabras: 30 },
        { id: "idea_2", label: "Idea 2", maxPalabras: 30 },
        { id: "idea_3", label: "Idea 3", maxPalabras: 30 },
      ],
      rubrica: ["Originalidad", "Viabilidad sin presupuesto adicional"],
    },
  },
  {
    id: "G2",
    orden: 14,
    seccion: "G",
    titulo: "Cruce de marcas",
    enunciado:
      "Diseña una activación conjunta entre {marca_1} y {marca_5}. Concepto en una línea, mecánica en tres líneas.",
    tipo: "texto_abierto",
    evaluacion: "ia",
    editableAdmin: false,
    competencias: [
      { competencia: "creatividad", peso: 0.7 },
      { competencia: "criterio", peso: 0.3 },
    ],
    config: {
      campos: [
        { id: "concepto", label: "Concepto (una línea)", maxPalabras: 20 },
        { id: "mecanica", label: "Mecánica (tres líneas)", maxPalabras: 60 },
      ],
      rubrica: [
        "El concepto tiene sentido para ambas marcas",
        "La mecánica es ejecutable",
        "Logra trabajar con la marca que le es menos afín sin trivializarla",
      ],
    },
  },
];

export const EXERCISE_IDS = EXERCISES.map((e) => e.id);

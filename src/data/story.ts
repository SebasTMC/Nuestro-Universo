export type EventStar = { id: string; name: string; text: string; date?: string; quote?: string }
export type Chapter = {
  id: string
  name: string
  year: string
  subtitle: string
  color: string
  stars: EventStar[]
}
const firstMessageDate = '2023-12-18'
export const firstHello = {
  iso: firstMessageDate,
  date: new Date(firstMessageDate).toLocaleDateString('es-MX', { dateStyle: 'long', timeZone: 'UTC' }),
  quote: 'Holisssssssss',
}
export const chapters: Chapter[] = [
  {
    id: 'genesis',
    name: 'Génesis',
    year: '2023',
    subtitle: 'Todo empezó con unas guías',
    color: '#96ceff',
    stars: [
      {
        id: 'guias',
        name: 'Unas guías de circuitos',
        text: 'Allá por 2023, en la escuela, te acercaste a pedirme unas guías de circuitos. Todavía no sabía que esa plática tan sencilla iba a dar para tantos años de historias.',
      },
      {
        id: 'curiosidad',
        name: 'Mi primera impresión',
        text: 'Me dabas curiosidad, Danna. Me parecías una persona seria y, al mismo tiempo, muy amable. Qué chistoso pensar en eso ahora que te digo Solecito.',
      },
      {
        id: 'hola',
        name: 'El primer mensaje que guardo',
        date: firstHello.date,
        quote: firstHello.quote,
        text: 'Así empieza el pedacito de nuestra conversación que conservo. Para entonces ya nos conocíamos de la escuela.',
      },
    ],
  },
  {
    id: 'aurora',
    name: 'Aurora',
    year: '2024',
    subtitle: 'De compañeros a mejores amigos',
    color: '#ecbaff',
    stars: [
      {
        id: 'escuela',
        name: 'Poco a poquito',
        text: 'Entre la escuela y las amistades que teníamos en común, se fueron haciendo más frecuentes los ratitos en los que coincidíamos.',
      },
      {
        id: 'zamudio',
        name: 'Tres horas con Zamudio',
        text: 'Tres horas de clase suenan larguísimas. Hoy pienso en esas clases con Zamudio y me da gusto que nos haya tocado compartirlas.',
      },
      {
        id: 'equipo',
        name: 'Un cambio de equipo',
        text: 'Cambió la gente del equipo y acabamos conviviendo más. Entre prácticas, tareas y entregas fui conociendo a la Danna de la que me hice tan amigo.',
      },
      {
        id: 'tepeyac',
        name: 'Nuestra primera salida',
        text: 'Fuimos al cine en Parque Tepeyac a ver un reestreno de Harry Potter. Me gusta que ésa haya sido nuestra primera aventura fuera de la escuela.',
      },
      {
        id: 'solecito',
        name: 'Nace Solecito',
        date: '23 de mayo de 2024 · Primer registro',
        quote: 'Solecito',
        text: 'Así te empecé a decir porque me iluminabas los días. Si te preguntas cómo se ve eso para mí, por eso hay un sol en el centro de este universo.',
      },
      {
        id: 'tovi',
        name: 'Y luego, Tovi',
        date: '13 de junio de 2024 · Primer registro',
        quote: 'Tovi',
        text: 'De una manera cariñosa de hacer chiquito mi apellido salió un nombre que me encanta. Me da mucha ternura que de algo tan mío saliera algo tan nuestro.',
      },
      {
        id: 'diario',
        name: 'Las pláticas de diario',
        text: 'Empezamos a platicar todos los días, a intercambiar detallitos y a confiarnos secretos. Esos se quedan entre tú y yo.',
      },
    ],
  },
  {
    id: 'infinito',
    name: 'Infinito',
    year: '2025',
    subtitle: 'Un año que apenas cabe en un álbum',
    color: '#ffdc9a',
    stars: [
      {
        id: 'graduacion',
        name: 'Mi graduación',
        date: '21 de julio de 2025',
        text: 'Tú de vestido verde y yo de traje. Entre todo lo que significó graduarme, hay algo que guardo con especial cariño. Ahí estabas, Dannita, compartiendo ese día conmigo.',
        quote: 'Eso Tovii',
      },
      {
        id: 'cumples',
        name: 'Cumpleaños',
        text: 'Entre los días que guardo de 2025 también están los cumpleaños. Qué bonito poder celebrar un año más de vida y coincidir en él.',
      },
      {
        id: 'cine',
        name: 'Otra vez al cine',
        text: 'A nuestra primera salida le siguieron más idas al cine. Ahora cuando pienso en ese año, también lo recuerdo a oscuras, frente a una pantalla.',
      },
      {
        id: 'conciertos',
        name: 'Los conciertos',
        text: 'Kevin Kaarl, Imagine Dragons y José José. Tres nombres que para mí quedaron ligados a los recuerdos de conciertos que compartimos.',
      },
      {
        id: 'regalos',
        name: 'Historias para llevar',
        text: 'Los libros de Harry Potter y una pulsera de charms ocupan un lugar especial entre los regalos que forman parte de nuestra historia.',
      },
      {
        id: 'album',
        name: 'El álbum de aventuras',
        date: 'Diciembre de 2025',
        text: 'Te regalé un álbum con fotos y descripciones de nuestros días juntos. Me encantó ir juntando pedacitos de ese año y darme cuenta de cuánto habíamos compartido.',
      },
    ],
  },
  {
    id: 'evolucion',
    name: 'Evolución',
    year: '2026',
    subtitle: 'Aprender a querer bonito',
    color: '#90ebdc',
    stars: [
      {
        id: 'cambios',
        name: 'Un ritmo diferente',
        text: '2026 fue diferente, mi Solecito. Nuestras vidas cambiaron y aquello que antes parecía tan sencillo, como compartir un ratito juntos, comenzó a ser un poco más complicado.',
      },
      {
        id: 'espacio',
        name: 'Darnos espacio',
        text: 'Pero también entendí que querer bonito a alguien significa respetar sus tiempos, sus espacios y su manera de vivir.',
      },
      {
        id: 'aprender',
        name: 'Lo que quiero aprender',
        text: 'Quiero aprender a decirte mejor lo que siento, preguntar antes de suponer y hacer menos reclamos. Me toca escuchar con calma y respetar tu espacio.',
      },
      {
        id: 'helado',
        name: 'Un helado contigo',
        date: 'Diciembre de 2026',
        text: 'Después de más de ocho meses sin vernos, volvimos a compartir un ratito por un helado. Me hizo muy feliz verte otra vez, Solecito. Gracias por seguir formando parte de mi historia.',
      },
    ],
  },
  {
    id: 'horizonte',
    name: 'Horizonte',
    year: '2027',
    subtitle: 'Lo que todavía está por escribirse',
    color: '#ffccac',
    stars: [
      {
        id: 'calma',
        name: 'Tranquilidad',
        text: 'Que tengas ratitos de paz hasta en las semanas más movidas.',
      },
      {
        id: 'descanso',
        name: 'Descanso',
        text: 'Que encuentres tardes para descansar a gusto, sin sentir que te falta hacer algo.',
      },
      {
        id: 'alegria',
        name: 'Felicidad',
        text: 'Que te pasen cosas que te den tanta risa que te cueste trabajo contarlas.',
      },
      {
        id: 'crecer',
        name: 'Crecer a tu ritmo',
        text: 'Que lo que aprendas dentro y fuera de la escuela te acerque a la vida que tú quieres.',
      },
      {
        id: 'escuchar',
        name: 'Escucharnos',
        text: 'Que podamos platicar con más calma y decir lo que sentimos con confianza y cariño.',
      },
      {
        id: 'aventuras',
        name: 'Nuevas aventuras',
        text: 'Que descubras lugares y libros a los que siempre te den ganas de volver.',
      },
      {
        id: 'tiempo',
        name: 'Otro ratito',
        text: 'Y si se da, qué bonito sería compartir otra ida al cine, un helado o una buena plática.',
      },
    ],
  },
]
export const allStars = chapters.flatMap((c) => c.stars)
export const reflections = [
  {
    title: 'De la nada',
    question:
      '¿En qué momento pasaste de pensar «me cae mal» a decir «es mi mejor amigo, mi confidente»? ¿Qué pasó para que te dieras cuenta de que querías una amistad así conmigo?',
    answer:
      'Mmmmm… Me di cuenta cuando, de la nada, empezamos a estar juntos y a hablar diario.\n\nYa no hablábamos solo de la escuela. Nuestras pláticas se fueron haciendo más personales.',
  },
  {
    title: 'Un gusto en común',
    question:
      'Si pudieras revivir un día o una aventura que hayamos compartido, tal y como pasó, ¿cuál elegirías y por qué?',
    answer:
      'Sería el concierto de Imagine Dragons, porque es un gusto que tenemos en común (algo raro, jaja).\n\nY pues… fue mi primer concierto y fue lindo que haya sido contigo.',
    photo: '4c24ef29795bafc2989b',
  },
  {
    title: 'Al día de hoy',
    question:
      'Ya sé que soy encantador contigo, que te doy regalos y qué sé yo… Pero, además de lo obvio, ¿por qué me amas? ¿Qué es eso que te hace decir «por esto amo a Tovi»?',
    answer:
      'Porque estás presente.\n\nEstás para mí cuando me siento triste y cuando estoy feliz. Cuando tuve temitas complicados, estuviste. Y al día de hoy sigues aquí.\n\nEso siempre te lo voy a agradecer.',
  },
]
export const hiddenLetter = {
  text: 'Yo nunca recibí mi carta de Hogwarts, pero un día llegaste tú a pedirme unas guías de la escuela y, sin saberlo, ahí comenzó una de las cosas más mágicas que me han pasado.',
  closing: 'Siempre, Solecito.',
}
export const refugio = [
  [
    'Gracias por estar en mi vida',
    'Dannita, cuando pienso en todas las cosas que pudieron pasar aquel día en la escuela, me alegra un montón que te hayas acercado a pedirme las guías. Gracias por la confianza de contarme tus cosas y por hacerme un lugar en tantos días tuyos.',
  ],
  [
    'Para cuando tengas un mal día',
    'Ay, Solecito. Ojalá hoy puedas hacerte un huequito para respirar. Si algo salió mal, se vale estar triste o enojada. No tienes que encontrarle el lado bonito ahorita. Aquí te dejo un ratito de compañía, aunque sea en letras.',
  ],
  [
    'Para cuando necesites un abachito',
    'Va un abachito de esos en los que uno se queda calladito un rato. Dura lo que tú quieras, Dannita. Y como aquí no se me acaban, te dejo otro guardadito para después.',
  ],
  [
    'Para cuando dudes de ti',
    'Me acuerdo de nosotros con las prácticas, las tareas y las entregas. Había que resolver cada cosa por partes. A veces hace falta ver todo lo que ya resolviste para darte un poquito de crédito. Yo sí estoy bien orgulloso de ti.',
  ],
  [
    'Todo lo que admiro de ti',
    'Desde que te conocí me llamó la atención tu amabilidad. Con el tiempo conocí también esa manera tuya de hacer especial algo tan sencillo como decir mi apellido. Admiro el cariño que cabe en tus detallitos.',
  ],
  [
    'Para cuando extrañes aquellos tiempos',
    '¿Te acuerdas de las tres horas con Zamudio? Quién me iba a decir que un día me iba a dar nostalgia pensar en esas clases. A mí también me gusta volver de vez en cuando. Hay recuerdos que todavía me sacan una sonrisa.',
  ],
  [
    'Mis deseos para tu futuro',
    'Deseo que te guste la persona en la que te vas convirtiendo. Que encuentres algo que te emocione estudiar, gente con quien puedas ser tú y tiempo para perderte a gusto en un buen libro. Te quiero mucho, Solecito.',
  ],
]
export const treasures = [
  ['Sol', 'Porque así se sentía coincidir contigo hasta en un día lleno de tareas.'],
  ['Entrada de cine', 'Por la primera salida a Parque Tepeyac y todas las historias que siguieron.'],
  ['Libro', 'Por los libros de Harry Potter y por ese álbum que escribimos a base de días compartidos.'],
  ['Helado', 'Por ese ratito de diciembre que guardo con tanto cariño.'],
  ['Estrella', 'Por cada aventura que todavía te emociona imaginar.'],
]
export const library = [
  [
    'Entre hechizos',
    'Harry Potter me lleva a dos recuerdos distintos. Aquella primera salida al cine y los libros que significan tanto en nuestra historia.',
  ],
]

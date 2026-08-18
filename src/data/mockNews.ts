import { Article, LiveProgram, TeacherConductor, Quote, WeatherData } from "../types";

export const mockArticles: Article[] = [
  {
    id: "art-1",
    title: "Inversión histórica: Avanza la obra del nuevo acueducto metropolitano en Paraná",
    slug: "obra-nuevo-acueducto-metropolitano-parana",
    subtitle: "La obra abastecerá de agua potable a Paraná, Oro Verde, San Benito y Colonia Avellaneda por los próximos 30 años.",
    category: "Entre Ríos",
    image: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=1200",
    content: "Con un ritmo sostenido de trabajo, avanza la megaproducción sanitaria que cambiará el suministro de agua para más de 300.000 entrerrianos. Personal técnico de la provincia y de las distintas constructoras aceleraron el tendido de cañerías troncales y la cimentación de la nueva planta potabilizadora en las inmediaciones del río Paraná.\n\nEl gobernador destacó que esta obra representa un hito en infraestructura básica para la región metropolitana, solucionando los históricos problemas de presión y escasez durante la temporada de verano en los municipios aledaños. Se estima una finalización de la etapa troncal de bombeo para finales de este año, permitiendo las primeras pruebas de caudal hidráulico.",
    date: "2026-05-20T18:30:00Z",
    views: 12450,
    isFeatured: true,
    isHero: true,
    author: "Elena Ferreyra",
    readTime: "4 min",
    seoDescription: "Detalles y avances sobre la obra del acueducto metropolitano de Paraná que abastecerá a cuatro localidades de Entre Ríos.",
    seoKeywords: "acueducto parana, agua potable entre rios, obra publica parana"
  },
  {
    id: "art-2",
    title: "Turismo termal récord: Federación superó el 95% de ocupación este fin de semana",
    slug: "turismo-termal-record-federacion-ocupacion-alta",
    subtitle: "Miles de visitantes de todo el país y de Uruguay colmaron los complejos y la costanera entrerriana.",
    category: "Turismo",
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=800",
    content: "Las termas de Federación volvieron a posicionarse como el destino predilecto de la región litoraleña. Movilizados por las templadas temperaturas de la temporada, familias y contingentes saturaron el polo termal y colmaron la oferta hotelera local, que llegó a rozar el lleno total.\n\nLa Dirección de Turismo local confirmó que el gasto promedio diario se incrementó notablemente, beneficiando a la gastronomía con platos típicos a base de pescado de río y repostería artesanal. 'La conectividad de la Autovía 14 y la belleza natural del lago Salto Grande continúan siendo nuestras mayores fortalezas', señalaron las autoridades.",
    date: "2026-05-20T17:15:00Z",
    views: 8900,
    isFeatured: true,
    isHero: false,
    author: "Federico Rossi",
    readTime: "3 min",
    seoDescription: "Federación registra niveles récord de ocupación hotelera impulsado por el turismo termal y visitantes de Uruguay.",
    seoKeywords: "termas federacion, turismo entre rios, salto grande, costanera"
  },
  {
    id: "art-3",
    title: "Patronato se impuso con autoridad ante Colón y es escolta en la Primera Nacional",
    slug: "patronato-vencio-colon-escolta-primera-nacional",
    subtitle: "Con un gol agónico de tiro libre en el Grella, el equipo rojinegro desató la fiesta en Paraná.",
    category: "Deportes",
    image: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800",
    content: "En un Presbítero Bartolomé Grella colmado, Patronato venció 1 a 0 a Colón de Santa Fe en el clásico regional de la categoría. En un partido físico, disputado en la mitad de la cancha y cargado de nerviosismo, el desahogo llegó a los 88 minutos gracias a una obra de arte del mediocampista que colocó el balón en el ángulo superior izquierdo de la portería sabalera.\n\nCon esta victoria vital, el conjunto dirigido por la dupla técnica local alcanza los 24 puntos y se ubica firmemente en los puestos de clasificación, encendiendo la ilusión de los hinchas paranaenses por retornar rápidamente a la elite del fútbol argentino.",
    date: "2026-05-20T16:00:00Z",
    views: 15120,
    isFeatured: true,
    isHero: false,
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Template placeholder video for sports summary
    author: "Martín Pautasso",
    readTime: "5 min",
    seoDescription: "Crónica de la victoria de Patronato frente a Colón de Santa Fe en el estadio Grella de Paraná por la Primera Nacional.",
    seoKeywords: "patronato colon, primera nacional parana, estadio grella, futbol entrerriano"
  },
  {
    id: "art-4",
    title: "Concordia exporta toneladas de arándanos frescos a mercados de Europa y Asia",
    slug: "concordia-exporta-arandanos-europa-asia",
    subtitle: "La temporada productiva cerró con balanzas sumamente positivas e incorporación de mano de obra local.",
    category: "Economía",
    image: "https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?auto=format&fit=crop&q=80&w=800",
    content: "La producción de frutos rojos en el norte entrerriano sigue cosechando mercados de exportación exigentes. Un nuevo cargamento aéreo de arándanos de alta calidad despegó con destino a Frankfurt y Shanghái, consolidando un clúster exportador que da sustento directo a miles de familias concordienses.\n\nLos productores destacaron las mejoras tecnológicas implementadas para el empaque y conservación en frío que extienden la frescura del fruto, asegurando que Entre Ríos mantiene una tasa de competitividad sobresaliente pese a los vaivenes cambiarios.",
    date: "2026-05-20T14:45:00Z",
    views: 5600,
    isFeatured: false,
    isHero: false,
    author: "Gabriela Sica",
    readTime: "3 min",
    seoDescription: "Exitoso cierre de exportaciones de arándanos cítricos en Concordia hacia mercados internacionales de Europa y Asia.",
    seoKeywords: "arandanos concordia, exportacion entre rios, economia citrica, campo entrerriano"
  },
  {
    id: "art-5",
    title: "Crespo palpita una nueva edición de la Fiesta Nacional de la Avicultura",
    slug: "crespo-fiesta-nacional-avicultura-preparativos",
    subtitle: "Habrá muestras industriales, espectáculos folclóricos y el tradicional concurso de pollo al disco.",
    category: "Cultura",
    image: "https://images.unsplash.com/photo-1464979681340-b287359678e7?auto=format&fit=crop&q=80&w=800",
    content: "Crespo, reconocida a nivel nacional como el epicentro de la producción avícola, se prepara para abrir sus puertas en el Complejo Polideportivo Municipal. El evento, declarado de interés nacional, conjugará stands con los últimos avances en tecnología de criaderos agrícolas, charlas técnicas dictadas por el INTA, y un impresionante escenario que albergará artistas locales de gran proyección.\n\nEl intendente local invitó a todo el país a disfrutar de los sabores típicos de la región y a presenciar la clásica competencia de cocina al aire libre.",
    date: "2026-05-19T21:00:00Z",
    views: 7420,
    isFeatured: false,
    isHero: false,
    author: "Elena Ferreyra",
    readTime: "4 min",
    seoDescription: "La ciudad de Crespo se alista para la Fiesta Nacional de la Avicultura con muestras, gastronomía y recitales en vivo.",
    seoKeywords: "fiesta avicultura crespo, pollo al disco crespo, eventos entre rios"
  },
  {
    id: "art-6",
    title: "Alerta vial en el Tunel Subfluvial por tareas de mantenimiento nocturno",
    slug: "alerta-vial-tunel-subfluvial-mantenimiento-nocturno",
    subtitle: "Se realizarán cortes parciales programados entre las 23:00 y las 04:00 de la madrugada.",
    category: "Policiales",
    image: "https://images.unsplash.com/photo-1519003722824-192d992a6058?auto=format&fit=crop&q=80&w=800",
    content: "La comisión administradora del Ente Interprovincial Túnel Subfluvial 'Raúl Uranga - Carlos Sylvestre Begnis' informó que se llevarán adelante recambios técnicos de luminarias LED e inspección estructural preventiva de las juntas de dilatación. El cruce estará coordinado por banderilleros viales y el tránsito se alternará en sentido único por turnos de 15 minutos.\n\nSe solicita a los conductores extremar las precauciones de distancia y velocidad máxima para evitar contratiempos.",
    date: "2026-05-19T11:20:00Z",
    views: 9330,
    isFeatured: false,
    isHero: false,
    author: "Federico Rossi",
    readTime: "2 min",
    seoDescription: "Cronograma de cortes en el Túnel Subfluvial Paraná-Santa Fe por trabajos de mantenimiento eléctrico y estructural.",
    seoKeywords: "tunel subfluvial, cortes transito parana, transitabilidad santa fe parana"
  }
];

export const mockPrograms: LiveProgram[] = [
  {
    id: "prog-1",
    title: "Buen Día Litoral",
    host: "Susana Heffel y Evangelina Ramallo",
    time: "07:00 - 09:00",
    days: "Lunes a Viernes",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400",
    current: false,
    description: "Toda la información del amanecer con el clima, transporte, reportes policiales y entrevistas exclusivas para empezar tu día completamente informado.",
    destinationUrl: "https://www.canal9litoral.tv/seccion/buen-dia-litoral"
  },
  {
    id: "prog-2",
    title: "Mediodía de Noticias",
    host: "Sonia Fernández y Nicolás Blanco",
    time: "12:00 - 14:00",
    days: "Lunes a Viernes",
    image: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&q=80&w=400",
    current: true,
    description: "El panorama completo y el reporte al minuto de la actualidad de Entre Ríos, móviles en vivo y columnas de opinión especializadas.",
    destinationUrl: "https://www.canal9litoral.tv/seccion/noticias"
  },
  {
    id: "prog-3",
    title: "Aptitud Litoral",
    host: "Facundo Galanti",
    time: "14:00 - 16:30",
    days: "Lunes a Viernes",
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=400",
    current: false,
    description: "Magazine vespertino para distenderte con humor, música, tendencias de redes sociales, tecnología y visitas de personalidades locales.",
    destinationUrl: "https://www.youtube.com/@Canal9LitoralOficial/search?query=Aptitud"
  },
  {
    id: "prog-4",
    title: "Telediario Noche",
    host: "Andrés Martino y Paola Netto",
    time: "20:00 - 21:30",
    days: "Lunes a Viernes",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400",
    current: false,
    description: "El resumen de mayor audiencia y análisis del día. Entrevistas profundas a líderes políticos y sociales, deportes, cultura y espectáculos.",
    destinationUrl: "https://www.youtube.com/@Canal9LitoralOficial/streams"
  },
  {
    id: "prog-5",
    title: "El Nueve Gourmet",
    host: "Chano Maria",
    time: "11:30 - 13:00",
    days: "Sábados",
    image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=400",
    current: false,
    description: "Secretos, recetas litoraleñas y el asado perfecto cocinado a la leña junto al majestuoso río Paraná con invitados especiales.",
    destinationUrl: "https://www.youtube.com/hashtag/elnuevegourmet"
  }
];

export const mockConductors: TeacherConductor[] = [
  {
    id: "cond-1",
    name: "Sonia Fernández",
    role: "Periodista y Conductora Principal",
    program: "Mediodía de Noticias / Telediario",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=300",
    bio: "Más de 15 años de trayectoria informando en la pantalla de Canal 9 Litoral. Apasionada por el periodismo de investigación de cercanía con los vecinos entrerrianos."
  },
  {
    id: "cond-2",
    name: "Facundo Galanti",
    role: "Conductor y Productor",
    program: "Aptitud Litoral",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300",
    bio: "Especialista en formatos de entretenimiento y producción audiovisual interactiva. Aporta dinamismo, frescura y humor cada tarde en la pantalla."
  },
  {
    id: "cond-3",
    name: "Andrés Martino",
    role: "Periodista Deportivo y Presentador",
    program: "Telediario Noche",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300",
    bio: "Voz referente de la cobertura de la liga local, el trayecto de Patronato, el básquet entrerriano y los torneos náuticos históricos del río Paraná."
  },
  {
    id: "cond-4",
    name: "Paola Netto",
    role: "Conductora y Columnista de Cultura",
    program: "Telediario Noche",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300",
    bio: "Enfocada en difundir las expresiones artísticas entrerrianas, literatura, festivales regionales e iniciativas solidarias de Paraná y alrededores."
  }
];

export const mockQuotes: Quote[] = [
  { name: "Dólar Blue", value: "$ 1.250,00", change: "+$15,00", changePercent: "+1.2%", symbol: "USD_BU", up: true },
  { name: "Dólar Oficial", value: "$ 915,50", change: "+$1,50", changePercent: "+0.16%", symbol: "USD_OF", up: true },
  { name: "Dólar MEP", value: "$ 1.215,20", change: "-$8,40", changePercent: "-0.68%", symbol: "USD_MEP", up: false },
  { name: "Euro oficial", value: "$ 1.010,00", change: "+$2,00", changePercent: "+0.2%", symbol: "EUR", up: true },
  { name: "Bitcoin", value: "$ 68.420", change: "+$1.150", changePercent: "+1.71%", symbol: "BTC", up: true },
  { name: "Ethereum", value: "$ 3.250", change: "-$42", changePercent: "-1.28%", symbol: "ETH", up: false }
];

export const mockWeatherData: WeatherData = {
  temp: 18.5,
  status: "Parcialmente Nublado",
  icon: "cloud-sun",
  humidity: "72%",
  wind: "14 km/h Sudoeste",
  city: "Paraná, Entre Ríos",
  forecast: [
    { day: "Hoy", tempMin: 14, tempMax: 22, status: "Soleado", icon: "sun", pop: "5%" },
    { day: "Vie", tempMin: 15, tempMax: 24, status: "Despejado", icon: "sun", pop: "0%" },
    { day: "Sáb", tempMin: 16, tempMax: 25, status: "Parcialmente Nublado", icon: "cloud-sun", pop: "15%" },
    { day: "Dom", tempMin: 12, tempMax: 19, status: "Chaparrones", icon: "cloud-rain", pop: "80%" },
    { day: "Lun", tempMin: 10, tempMax: 17, status: "Nublado", icon: "cloud", pop: "20%" },
    { day: "Mar", tempMin: 11, tempMax: 20, status: "Parcialmente Nublado", icon: "cloud-sun", pop: "10%" }
  ]
};

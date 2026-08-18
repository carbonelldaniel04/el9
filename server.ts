import express from "express";
import path from "path";
import dns from "dns";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, collection, getDocs, setDoc, deleteDoc, updateDoc, getDoc, onSnapshot } from "firebase/firestore";
import fs from "fs";

dotenv.config();

// Ensure resolving localhost doesn't stall
dns.setDefaultResultOrder('ipv4first');

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Firestore Database connection
let db: any = null;
try {
  const firebaseConfigPath = path.join(process.cwd(), "firebase-applet-config.json");
  if (fs.existsSync(firebaseConfigPath)) {
    const firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, "utf8"));
    const fbApp = initializeApp(firebaseConfig);
    if (firebaseConfig.firestoreDatabaseId) {
      db = getFirestore(fbApp, firebaseConfig.firestoreDatabaseId);
    } else {
      db = getFirestore(fbApp);
    }
    console.log("Firebase Firestore initialized successfully inside server.ts");
  } else {
    console.warn("firebase-applet-config.json NOT found, skipping Firestore sync.");
  }
} catch (err) {
  console.error("Failed to initialize Firebase inside server.ts:", err);
}

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Initialize Gemini Client safely
let ai: GoogleGenAI | null = null;
try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== "MY_GEMINI_API_KEY" && apiKey.trim() !== "") {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini client successfully initialized.");
  } else {
    console.log("GEMINI_API_KEY is not configured or left as default in .env.");
  }
} catch (err) {
  console.error("Failed to initialize Gemini Client:", err);
}

// In-memory Full-Stack State Database
// Prepopulated with rich authentic local data
let articles = [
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
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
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

let programs = [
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

let conductors = [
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

let quotes = [
  { name: "Dólar Blue", value: "$ 1.250,00", change: "+$15,00", changePercent: "+1.2%", symbol: "USD_BU", up: true },
  { name: "Dólar Oficial", value: "$ 915,50", change: "+$1,50", changePercent: "+0.16%", symbol: "USD_OF", up: true },
  { name: "Dólar MEP", value: "$ 1.215,20", change: "-$8,40", changePercent: "-0.68%", symbol: "USD_MEP", up: false },
  { name: "Euro oficial", value: "$ 1.010,00", change: "+$2,00", changePercent: "+0.2%", symbol: "EUR", up: true },
  { name: "Bitcoin", value: "$ 68.420", change: "+$1.150", changePercent: "+1.71%", symbol: "BTC", up: true },
  { name: "Ethereum", value: "$ 3.250", change: "-$42", changePercent: "-1.28%", symbol: "ETH", up: false }
];

let weather = {
  temp: 21.0,
  status: "Parcialmente Nublado",
  icon: "cloud-sun",
  humidity: "68%",
  wind: "12 km/h Sudeste",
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

let ad = {
  id: "ad-sidebar-1",
  title: "TERMAS DE COLÓN",
  subtitle: "Naturaleza, relax y costa entrerriana todo el año",
  buttonText: "Conocer Más",
  destinationUrl: "https://colonturismo.tur.ar"
};

let contactSettings = {
  title: "Contacto Comercial & Periodístico",
  subtitle: "Escríbenos tu sugerencia o denuncia",
  description: "Conecta directo con nuestro equipo de corresponsales en toda la provincia o solicita tarifas de publicidad.",
  addressTitle: "Planta Transmisora y Estudios Paraná",
  addressValue: "Calle 25 de Mayo 276, Paraná, Entre Ríos, Argentina",
  phoneTitle: "Central de Noticias y Cronistas",
  phoneValue: "+54 (343) 420-1900 / Correo: redaccion@nuevelitoral.com.ar",
  whatsappTitle: "WhatsApp de Denuncias Canal 9",
  whatsappValue: "+54 (343) 154-209000 (Mensajes las 24 horas)",
  mapTitle: "Canal 9 Litoral",
  mapSubtitle: "C25 de Mayo, Paraná",
  mapImage: "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=800"
};

let inquiries: any[] = [
  {
    id: "inq-1",
    name: "Juan Gómez",
    email: "juan.gomez@gmail.com",
    message: "Excelente señal HD en Diamante. Sigan así con la transmisión de folclore litoraleño.",
    timestamp: "2026-05-20T19:00:00Z"
  }
];

let chatMessages: any[] = [
  { id: "msg-1", user: "GatoParanaense", text: "¡Vamos Patronato con todo! Clásico histórico.", timestamp: "2026-05-20T20:00:00Z" },
  { id: "msg-2", user: "Marita_Crespo", text: "Aguante canal 9 Litoral, la mejor programación entrerriana.", timestamp: "2026-05-20T20:00:30Z" },
];

let viewStats = {
  totalViews: 98124,
  liveStreamingCount: 1420,
  pushSubscribers: 1542,
  uniqueDailyAttendees: 15420
};

// --- GETTERS & SETTERS API ---

// Articles API
app.get("/api/news", (req, res) => {
  res.json(articles);
});

app.post("/api/news", async (req, res) => {
  const newArticle = req.body;
  if (!newArticle.title || !newArticle.content) {
    return res.status(400).json({ error: "El título y contenido son requeridos." });
  }
  newArticle.id = `art-${Date.now()}`;
  newArticle.slug = newArticle.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
  newArticle.date = new Date().toISOString();
  newArticle.views = 0;
  if (newArticle.isHero) {
    articles = articles.map(art => ({ ...art, isHero: false }));
    if (db) {
      try {
        for (const art of articles) {
          await setDoc(doc(db, "news", art.id), { ...art, isHero: false });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, "news");
      }
    }
  }
  articles.unshift(newArticle);
  if (db) {
    try {
      await setDoc(doc(db, "news", newArticle.id), newArticle);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `news/${newArticle.id}`);
    }
  }
  res.status(201).json(newArticle);
});

app.put("/api/news/:id", async (req, res) => {
  const { id } = req.params;
  const index = articles.findIndex(art => art.id === id);
  if (index === -1) return res.status(404).json({ error: "Artículo no encontrado" });
  
  if (req.body.isHero) {
    articles = articles.map(art => ({ ...art, isHero: false }));
    if (db) {
      try {
        for (const art of articles) {
          await setDoc(doc(db, "news", art.id), { ...art, isHero: false });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, "news");
      }
    }
  }
  articles[index] = { ...articles[index], ...req.body };
  if (db) {
    try {
      await setDoc(doc(db, "news", id), articles[index]);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `news/${id}`);
    }
  }
  res.json(articles[index]);
});

app.delete("/api/news/:id", async (req, res) => {
  const { id } = req.params;
  articles = articles.filter(art => art.id !== id);
  if (db) {
    try {
      await deleteDoc(doc(db, "news", id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `news/${id}`);
    }
  }
  res.json({ success: true, id });
});

// Programs
app.get("/api/programs", (req, res) => {
  res.json(programs);
});

app.post("/api/programs", async (req, res) => {
  const newProg = req.body;
  newProg.id = `prog-${Date.now()}`;
  programs.push(newProg);
  if (db) {
    try {
      await setDoc(doc(db, "programs", newProg.id), newProg);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `programs/${newProg.id}`);
    }
  }
  res.status(201).json(newProg);
});

app.put("/api/programs/:id", async (req, res) => {
  const { id } = req.params;
  const index = programs.findIndex(p => p.id === id);
  if (index !== -1) {
    programs[index] = { ...programs[index], ...req.body };
    if (db) {
      try {
        await setDoc(doc(db, "programs", id), programs[index]);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `programs/${id}`);
      }
    }
    res.json(programs[index]);
  } else {
    res.status(404).json({ error: "Programa no encontrado" });
  }
});

// Conductors
app.get("/api/conductors", (req, res) => {
  res.json(conductors);
});

app.put("/api/conductors/:id", async (req, res) => {
  const { id } = req.params;
  const index = conductors.findIndex(c => c.id === id);
  if (index !== -1) {
    conductors[index] = { ...conductors[index], ...req.body };
    if (db) {
      try {
        await setDoc(doc(db, "conductors", id), conductors[index]);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `conductors/${id}`);
      }
    }
    res.json(conductors[index]);
  } else {
    res.status(404).json({ error: "Conductor no encontrado" });
  }
});

// Quotes
app.get("/api/quotes", (req, res) => {
  res.json(quotes);
});

app.put("/api/quotes", async (req, res) => {
  const updatedQuotes = req.body;
  if (Array.isArray(updatedQuotes)) {
    quotes = updatedQuotes;
    if (db) {
      try {
        for (const quote of quotes) {
          const docId = quote.symbol || quote.name.toLowerCase().replace(/\s+/g, "_");
          await setDoc(doc(db, "quotes", docId), quote);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, "quotes");
      }
    }
    return res.json(quotes);
  }
  res.status(400).json({ error: "Debe proveer un array completo de cotizaciones" });
});

// Weather
app.get("/api/weather", (req, res) => {
  res.json(weather);
});

app.put("/api/weather", async (req, res) => {
  weather = { ...weather, ...req.body };
  if (db) {
    try {
      await setDoc(doc(db, "weather", "current"), weather);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "weather/current");
    }
  }
  res.json(weather);
});

// Customizable Advertisement Banner
app.get("/api/ad", (req, res) => {
  res.json(ad);
});

app.put("/api/ad", async (req, res) => {
  ad = { ...ad, ...req.body };
  if (db) {
    try {
      await setDoc(doc(db, "advertisements", "sidebar-1"), ad);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "advertisements/sidebar-1");
    }
  }
  res.json(ad);
});

// Customizable Contact Settings
app.get("/api/contact-settings", (req, res) => {
  res.json(contactSettings);
});

app.put("/api/contact-settings", async (req, res) => {
  contactSettings = { ...contactSettings, ...req.body };
  if (db) {
    try {
      await setDoc(doc(db, "contact_settings", "general"), contactSettings);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "contact_settings/general");
    }
  }
  res.json(contactSettings);
});

// Interactive Climate Hourly Details Tab
app.get("/clima-detalle", (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Canal 9 Litoral - Clima Detallado</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;700;800&display=swap" rel="stylesheet">
  <style>
    body {
      font-family: 'Inter', sans-serif;
      background-color: #030712;
    }
  </style>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace'],
          }
        }
      }
    }
  </script>
</head>
<body class="bg-gray-950 text-slate-100 min-h-screen relative overflow-x-hidden selection:bg-pink-500/30 selection:text-white">

  <!-- Glowing atmospheric background bubbles -->
  <div class="absolute top-10 left-1/4 w-96 h-96 bg-pink-500/5 rounded-full blur-3xl pointer-events-none"></div>
  <div class="absolute bottom-10 right-1/4 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

  <!-- Header -->
  <header class="border-b border-white/10 bg-slate-950/80 backdrop-blur sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4 md:px-8 py-3.5 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="flex items-center justify-center h-8 w-8 rounded-lg bg-gradient-to-br from-pink-500 to-violet-600 shadow-md">
          <span class="text-white font-black text-sm font-sans tracking-tighter">C9</span>
        </div>
        <div>
          <h1 class="text-sm font-black text-white font-sans tracking-tight">Canal 9 Litoral</h1>
          <p class="text-[9px] font-mono text-pink-400 font-bold uppercase tracking-widest leading-none">Estación Fluvial Paraná</p>
        </div>
      </div>
      
      <button onclick="window.close()" class="px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all text-xs font-semibold text-slate-300 flex items-center gap-1.5 cursor-pointer">
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18.36 6.64a9 9 0 1 1-12.73 0M12 2v10"/></svg>
        Cerrar Pestaña
      </button>
    </div>
  </header>

  <!-- Main View -->
  <main class="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12 space-y-8 relative z-10">
    
    <!-- Hero weather display banner -->
    <div id="climate-hero" class="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/40 p-6 md:p-10 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
      <div id="hero-bg" class="absolute top-0 right-0 h-64 w-64 rounded-full blur-3xl opacity-50 bg-gradient-to-tr transition-all duration-700"></div>
      
      <div class="space-y-3 relative z-10 max-w-lg">
        <div class="flex items-center gap-2">
          <span class="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)] animate-pulse"></span>
          <span class="text-xs uppercase font-mono font-bold text-slate-400 tracking-widest">Canal 9 Litoral Deportes & Clima</span>
        </div>
        
        <h2 id="display-title" class="text-2xl md:text-4xl font-extrabold text-white font-sans tracking-tight">Pronóstico Detallado</h2>
        <p class="text-sm md:text-base text-slate-300 leading-relaxed font-sans">
          Mostrando el informe meteorológico extendido por hora para Paraná y toda la región de Entre Ríos.
        </p>
        
        <div class="flex flex-wrap items-center gap-3 pt-2">
          <span id="display-day" class="text-xs bg-pink-500/10 text-pink-400 border border-pink-500/20 px-3.5 py-1 rounded-full font-mono font-black tracking-widest uppercase">DOMINGO</span>
          <span id="display-status" class="text-xs bg-white/5 border border-white/10 text-white px-3.5 py-1 rounded-full font-sans font-semibold">Chaparrones</span>
          <span id="weather-alert-pill" class="text-[10px] bg-sky-400/10 border border-sky-400/20 text-sky-400 px-3.5 py-1 rounded-full font-mono font-bold tracking-wider">PRESENCIA DE AGUA</span>
        </div>
      </div>

      <!-- Temperature circle module -->
      <div class="flex items-center gap-6 relative z-10 bg-slate-950/60 p-6 md:p-8 rounded-2xl border border-white/5 shadow-inner shrink-0 w-full md:w-auto">
        <div id="icon-container" class="p-4 rounded-xl bg-slate-900 border border-white/1 gap-3 shrink-0 flex items-center justify-center">
          <!-- Icon will be inserted here -->
        </div>
        <div class="space-y-1">
          <span class="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Temperaturas del Día</span>
          <div id="display-temp-range" class="text-3xl md:text-4xl font-black text-white font-mono tracking-tighter">12°C / 19°C</div>
          <p class="text-[11px] text-slate-400 font-sans mt-1">Probabilidad de Lluvias: <strong id="display-pop" class="text-sky-400">80%</strong></p>
        </div>
      </div>
    </div>

    <!-- Meteorological hourly breakdown header -->
    <div class="border-b border-white/5 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
      <div>
        <h3 class="text-xl font-bold text-white font-sans tracking-tight">Cronología de Temperatura & Variables (Cada 2 horas)</h3>
        <p class="text-xs text-slate-400 mt-1">Consulte la oscilación térmica y de humedad estimada según el sistema meteorológico de Entre Ríos.</p>
      </div>
      <div class="flex items-center gap-4 text-xs font-mono">
        <div class="flex items-center gap-1.5">
          <span class="h-2 w-2 rounded-full bg-pink-500"></span>
          <span class="text-slate-400">Alta</span>
        </div>
        <div class="flex items-center gap-1.5">
          <span class="h-2 w-2 rounded-full bg-sky-500"></span>
          <span class="text-slate-400">Baja</span>
        </div>
      </div>
    </div>

    <!-- Timeline of Hourly Stats Grid -->
    <div id="hourly-timeline" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
      <!-- Hourly data cards automatically generated here -->
    </div>

    <!-- Highlights and environmental advice -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
      <div class="bg-slate-900/30 border border-white/10 rounded-2xl p-6 backdrop-blur space-y-4">
        <h4 class="text-sm font-bold uppercase tracking-wider text-white font-sans flex items-center gap-2">
          <span class="h-1.5 w-1.5 rounded-full bg-pink-500 animate-[ping_1.5s_infinite]"></span>
          Monitoreo Regional Entre Ríos
        </h4>
        <p class="text-xs text-slate-400 leading-relaxed font-sans">
          Los datos meteorológicos son provistos por la estación hidrometeorológica de Canal 9 Litoral en tiempo real. La oscilación térmica es estimada para la zona urbana de Paraná y área metropolitana directa.
        </p>
        <div class="p-3 bg-slate-950/60 rounded-xl border border-white/5 text-[11px] text-slate-400 font-mono">
          🚨 <strong>Consejo del Día:</strong> Ante alertas de humedad o lluvias, mantenga precaución al transitar en el Acceso Norte y Ruta Nacional 12 Litoral.
        </div>
      </div>

      <div class="bg-slate-900/30 border border-white/10 rounded-2xl p-6 backdrop-blur space-y-4">
        <h4 class="text-sm font-bold uppercase tracking-wider text-sky-400 font-sans flex items-center gap-2">
          📊 Índice de Confort Térmico
        </h4>
        <div class="space-y-2 text-xs">
          <div class="flex justify-between items-center text-slate-300 border-b border-white/5 pb-1.5">
            <span>Presión Atmosférica</span>
            <span class="font-bold text-white font-mono">1014.2 hPa</span>
          </div>
          <div class="flex justify-between items-center text-slate-300 border-b border-white/5 pb-1.5">
            <span>Índice UV del día</span>
            <span class="font-bold text-white font-mono">Bajo (1-2)</span>
          </div>
          <div class="flex justify-between items-center text-slate-300">
            <span>Visibilidad Fluvial</span>
            <span class="font-bold text-white font-mono">15 km (Estable)</span>
          </div>
        </div>
        <p class="text-[10px] text-slate-500 font-mono text-center pt-2">
          Última actualización de telemetría automática realizada en 2026.
        </p>
      </div>
    </div>

  </main>

  <!-- Footer -->
  <footer class="border-t border-white/5 bg-slate-950/80 backdrop-blur py-8 mt-16 text-center text-xs text-slate-500 font-mono">
    <p>© 2026 Canal 9 Litoral - Todos los derechos reservados.</p>
    <p class="text-[10px] text-slate-600 mt-1">Servicio de noticias y deportes del Litoral Argentino.</p>
  </footer>

  <script>
    const params = new URLSearchParams(window.location.search);
    const day = params.get('day') || 'Hoy';
    const tempMin = parseInt(params.get('min')) || 14;
    const tempMax = parseInt(params.get('max')) || 22;
    const status = params.get('status') || 'Despejado';
    const icon = params.get('icon') || 'sun';
    const pop = params.get('pop') || '0%';

    document.addEventListener('DOMContentLoaded', () => {
      // Set text elements
      document.getElementById('display-day').textContent = day;
      document.getElementById('display-title').textContent = \`Pronóstico Detallado del \${day}\`;
      document.getElementById('display-status').textContent = status;
      document.getElementById('display-temp-range').textContent = \`\${tempMin}°C / \${tempMax}°C\`;
      document.getElementById('display-pop').textContent = pop;

      // Set page title
      document.title = \`Canal 9 Litoral - Clima Detallado: \${day}\`;

      // Select suitable SVG icon and atmospheric bg
      const iconContainer = document.getElementById('icon-container');
      const heroBg = document.getElementById('hero-bg');
      const alertPill = document.getElementById('weather-alert-pill');
      
      let iconSvg = '';
      let bgClasses = '';

      if (icon === 'sun') {
        iconSvg = \`<svg class="w-16 h-16 text-amber-400 drop-shadow-[0_0_15px_rgba(251,191,36,0.6)] animate-pulse" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>\`;
        bgClasses = 'from-amber-600/20 to-orange-600/10';
        alertPill.textContent = 'RADIACIÓN SOLAR NORMAL';
        alertPill.className = 'text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-3.5 py-1 rounded-full font-mono font-bold tracking-wider';
      } else if (icon === 'cloud-rain') {
        iconSvg = \`<svg class="w-16 h-16 text-sky-400 drop-shadow-[0_0_15px_rgba(56,189,248,0.6)] animate-bounce" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25"/><path d="M8 19v2M12 21v2M16 19v2"/></svg>\`;
        bgClasses = 'from-sky-600/20 to-blue-900/20';
        alertPill.textContent = 'PROBABLE PRECIPITACIÓN';
        alertPill.className = 'text-[10px] bg-sky-400/10 border border-sky-400/20 text-sky-400 px-3.5 py-1 rounded-full font-mono font-bold tracking-wider';
      } else if (icon === 'cloud') {
        iconSvg = \`<svg class="w-16 h-16 text-slate-300 drop-shadow-[0_0_15px_rgba(148,163,184,0.6)]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17.5 19A3.5 3.5 0 0 0 21 15.5a3.5 3.5 0 0 0-3.5-3.5H16.8a6.5 6.5 0 1 0-11.3 5H17.5z"/></svg>\`;
        bgClasses = 'from-slate-700/20 to-zinc-900/20';
        alertPill.textContent = 'CIELO CUBIERTO - ESTABLE';
        alertPill.className = 'text-[10px] bg-slate-500/10 border border-slate-500/20 text-slate-300 px-3.5 py-1 rounded-full font-mono font-bold tracking-wider';
      } else { // cloud-sun / default
        iconSvg = \`<svg class="w-16 h-16 text-pink-400 drop-shadow-[0_0_15px_rgba(244,114,182,0.6)]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 2v2M4.93 4.93l1.41 1.41M2 12h2M6.34 17.66l-1.41 1.41"/><path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25"/></svg>\`;
        bgClasses = 'from-pink-600/20 to-violet-900/10';
        alertPill.textContent = 'NUBOSIDAD VARIABLE';
        alertPill.className = 'text-[10px] bg-pink-500/10 border border-pink-500/20 text-pink-400 px-3.5 py-1 rounded-full font-mono font-bold tracking-wider';
      }
      
      iconContainer.innerHTML = iconSvg;
      heroBg.className = \`absolute top-0 right-0 h-64 w-64 rounded-full blur-3xl opacity-50 bg-gradient-to-tr \${bgClasses}\`;

      // Compile dynamic hourly stats
      const hourlyTimeline = document.getElementById('hourly-timeline');
      let hourlyHtml = '';
      
      for (let h = 0; h < 24; h += 2) {
        const hourStr = h < 10 ? \`0\${h}:00\` : \`\${h}:00\`;
        
        // Sine-wave logic to calculate temperature
        const progress = Math.sin((h - 9) * Math.PI / 12); // -1 at 3am, 1 at 3pm
        const mean = (tempMin + tempMax) / 2;
        const amp = (tempMax - tempMin) / 2;
        const temp = Math.round(mean + amp * progress);
        
        // Humidity (inverse of temperature)
        const humidityVal = Math.round(75 - (progress * 15));
        
        // Wind fluctuation
        const windVal = Math.round(10 + Math.abs(progress * 10));
        
        // POP percentage
        let rainPop = 0;
        if (pop !== '0%' && pop !== '') {
          const basePop = parseInt(pop);
          rainPop = Math.min(100, Math.round(basePop + (10 - Math.abs(h - 15)) * 1.5));
          if (rainPop < 0) rainPop = 0;
        }

        // Hourly specific icon
        let hourlyIcon = '';
        if (icon === 'sun') {
          if (h >= 19 || h <= 5) {
            hourlyIcon = \`<svg class="w-5 h-5 text-indigo-300" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>\`;
          } else {
            hourlyIcon = \`<svg class="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>\`;
          }
        } else if (icon === 'cloud-rain') {
          hourlyIcon = \`<svg class="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25"/><path d="M8 19v2M12 21v2M16 19v2"/></svg>\`;
        } else if (icon === 'cloud') {
          hourlyIcon = \`<svg class="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17.5 19A3.5 3.5 0 0 0 21 15.5a3.5 3.5 0 0 0-3.5-3.5H16.8a6.5 6.5 0 1 0-11.3 5H17.5z"/></svg>\`;
        } else {
          if (h >= 19 || h <= 5) {
            hourlyIcon = \`<svg class="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>\`;
          } else {
            hourlyIcon = \`<svg class="w-5 h-5 text-pink-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 2v2M4.93 4.93l1.41 1.41M2 12h2M6.34 17.66l-1.41 1.41"/><path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25"/></svg>\`;
          }
        }

        hourlyHtml += \`
          <div class="bg-slate-900/60 border border-white/10 rounded-2xl p-4 md:p-5 hover:bg-slate-900 hover:border-white/20 transition-all text-center flex flex-col justify-between items-center group relative overflow-hidden">
            <div class="absolute inset-0 bg-gradient-to-b from-transparent to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            
            <span class="text-xs font-mono font-bold text-slate-400 block pb-1 border-b border-white/5 w-full">\${hourStr}</span>
            
            <div class="my-3 bg-slate-950/60 p-2 rounded-full border border-white/5 shadow-inner scale-100 group-hover:scale-110 transition-transform">
              \${hourlyIcon}
            </div>
            
            <div>
              <div class="text-2xl font-black font-mono text-white tracking-widest">\${temp}<span class="text-pink-400 text-xs ml-0.5">°C</span></div>
              <p class="text-[10px] text-slate-400 mt-0.5 font-sans">Sensación: \${temp}°C</p>
            </div>
            
            <div class="w-full border-t border-white/5 mt-3 pt-3 space-y-1.5 text-left text-[11px] font-mono">
              <div class="flex justify-between items-center text-slate-400">
                <span class="text-[10px] text-slate-500">Humedad:</span>
                <span class="text-slate-200 font-bold">\${humidityVal}%</span>
              </div>
              <div class="flex justify-between items-center text-slate-400">
                <span class="text-[10px] text-slate-500">Viento:</span>
                <span class="text-slate-200 font-bold">\${windVal} km/h</span>
              </div>
              <div class="flex justify-between items-center text-slate-400 text-sky-400">
                <span class="text-[10px] text-sky-500">Prob. Lluvia:</span>
                <span class="font-black">\${rainPop ? rainPop + '%' : '-'}</span>
              </div>
            </div>
          </div>
        \`;
      }
      hourlyTimeline.innerHTML = hourlyHtml;
    });
  </script>
</body>
</html>`);
});

// Inquiries / Contacts
app.get("/api/inquiries", (req, res) => {
  res.json(inquiries);
});

app.post("/api/inquiries", async (req, res) => {
  const { name, email, message, type } = req.body;
  const newInq = {
    id: `inq-${Date.now()}`,
    name: name || "Anónimo",
    email: email || "correo@inexistente.com",
    message: message || "",
    timestamp: new Date().toISOString(),
    type: type || "periodistico"
  };
  inquiries.unshift(newInq);
  if (db) {
    try {
      await setDoc(doc(db, "inquiries", newInq.id), newInq);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `inquiries/${newInq.id}`);
    }
  }
  res.status(201).json(newInq);
});

// Streaming Chat Messages
app.get("/api/chat", (req, res) => {
  res.json(chatMessages);
});

app.post("/api/chat", async (req, res) => {
  const { user, text } = req.body;
  const newMsg = {
    id: `msg-${Date.now()}`,
    user: user || "Usuario_Anonimo",
    text: text || "",
    timestamp: new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })
  };
  chatMessages.push(newMsg);
  // Cap at 50 messages
  if (chatMessages.length > 50) chatMessages.shift();
  if (db) {
    try {
      await setDoc(doc(db, "chat_messages", newMsg.id), newMsg);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `chat_messages/${newMsg.id}`);
    }
  }
  res.status(201).json(newMsg);
});

// Stats API
app.get("/api/stats", (req, res) => {
  res.json(viewStats);
});

onServerSideAction();

function onServerSideAction() {
  // --- GEMINI POWERED INTELLIGENT AI FEATURES ---

  // AI Assistant Chatbot
  app.post("/api/gemini/chat", async (req, res) => {
    const { message, messageHistory } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Falta mensaje para el Chatbot Canal 9 Litoral." });
    }

    if (!ai) {
      // Graceful fallback for missing AI key
      return res.json({
        reply: "Hola, soy el Asistente Digital de **Canal 9 Litoral**. En este momento, la API de Gemini aún no cuenta con una clave configurada en los Secretos. Sin embargo, puedo comentarte que Paraná vive un clima agradable de " + weather.temp + "°C y que toda la programación deportiva, de noticias como 'Mediodía de Noticias' y sucesos de Entre Ríos se transmiten en vivo las 24 horas. ¡Te invito a recorrer nuestras pestañas!"
      });
    }

    try {
      const formattedHistory = messageHistory ? messageHistory.slice(-6).map((msg: any) => {
        return `Usuario: ${msg.user}\nAsistente: ${msg.text}`;
      }).join("\n") : "";

      const promptContext = `
      Eres el Asistente Inteligente oficial del portal televisivo **Canal 9 Litoral** (Paraná, Entre Ríos).
      Tu labor es responder consultas de los televidentes de forma servicial, profesional y cercana, utilizando un tono entrerriano cordial, respetuoso y entusiasta.

      INFORMACIÓN DEL CANAL AL MINUTO:
      - Ubicación de la planta: Paraná, Entre Ríos, Argentina.
      - Temperatura en Paraná: ${weather.temp}°C, estado: ${weather.status}.
      - Cotizaciones del Dólar hoy: Blue ${quotes.find(q => q.name === 'Dólar Blue')?.value || '$1250'}, Oficial ${quotes.find(q => q.name === 'Dólar Oficial')?.value || '$915.50'}.
      - Programas estelares activos:
        ${programs.map(p => `• ${p.title} (${p.time}) conducido por ${p.host}.`).join("\n")}
      - Últimas noticias destacadas en el litoral:
        ${articles.slice(0, 4).map(a => `• [${a.category}] ${a.title}: ${a.subtitle}`).join("\n")}

      POLÍTICA DE SERVICIO:
      1. Ayuda a los televidentes a saber los horarios de los programas, conductores principales e información económica/clima.
      2. Mantén respuestas breves, amenas, en un máximo de 2 o 3 párrafos y en idioma Español.
      3. No simules problemas técnicos del canal. Genera entusiasmo por el río de Entre Ríos, la pesca, el turismo termal y el gran Club Patronato.
      4. Si el usuario te pregunta por noticias específicas, recomiéndale las enumeradas.

      Historial de conversación breve:
      ${formattedHistory}

      Mensaje actual del usuario: ${message}
      Respuesta del asistente de Canal 9:
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptContext,
      });

      const replyText = response.text || "Disculpa, no he podido procesar tu solicitud de manera adecuada. ¿Te gustaría consultarme algo sobre la programación en vivo de Canal 9?";
      res.json({ reply: replyText });

    } catch (err: any) {
      const isQuotaError = String(err).includes("429") || 
                           String(err).includes("RESOURCE_EXHAUSTED") || 
                           String(err).includes("quota") ||
                           String(err).includes("Quota");
      if (isQuotaError) {
        console.warn("Gemini chatbot reached its rate limit / quota (429). Providing a polite fallback response without throwing a stack trace.");
        res.json({
          reply: "Hola, en este momento el Asistente está experimentando un alto volumen de consultas de entrerrianos en línea. Te sugerimos sintonizar nuestra señal en vivo y volver a consultarnos en unos instantes. ¡Muchas gracias por tu comprensión!"
        });
      } else {
        console.error("Gemini Assistant Chat Error:", err);
        res.status(500).json({ reply: "Hola, he tenido un inconveniente de procesamiento temporario. Te sugiero sintonizar nuestro Telediario o consultar la grilla de programas." });
      }
    }
  });

  // Simple in-memory cache for news recommendations (expires after 10 minutes)
  interface CacheEntry {
    timestamp: number;
    recommended: any[];
    explanation: string;
  }
  const recommendationCache: Record<string, CacheEntry> = {};

  // AI News Recommender
  app.post("/api/gemini/recommend", async (req, res) => {
    const { history, interest } = req.body;
    
    // Generate a unique cache key based on interest and history
    const cacheKey = `${interest || "any"}-${Array.isArray(history) ? history.join(",") : "none"}`;
    const now = Date.now();
    const cacheDurationLimit = 10 * 60 * 1000; // 10 minutes in milliseconds

    if (recommendationCache[cacheKey] && (now - recommendationCache[cacheKey].timestamp) < cacheDurationLimit) {
      console.log(`[Cache Hit] Serving cached recommendations for key: ${cacheKey}`);
      return res.json({
        recommended: recommendationCache[cacheKey].recommended,
        explanation: recommendationCache[cacheKey].explanation
      });
    }

    if (!ai) {
      // Standard local fallback (Recommend featured or high-views content)
      const locallyRecommended = articles
        .filter(art => (interest ? art.category.toLowerCase().includes(interest.toLowerCase()) || art.title.toLowerCase().includes(interest.toLowerCase()) : true))
        .slice(0, 3);
      const output = locallyRecommended.length > 0 ? locallyRecommended : articles.slice(0, 3);
      return res.json({
        recommended: output,
        explanation: "Recomendaciones basadas en las tendencias de lectura de Paraná y Entre Ríos."
      });
    }

    try {
      const articlesMetadata = articles.map(art => ({
        id: art.id,
        title: art.title,
        category: art.category,
        subtitle: art.subtitle
      }));

      const recommendationPrompt = `
      Eres un motor de personalización de noticias de alto rendimiento para **Canal 9 Litoral**.
      Analiza el comportamiento del lector y selecciona exactamente las 3 noticias más idonéas de nuestra base de datos.

      NOTICIAS DISPONIBLES:
      ${JSON.stringify(articlesMetadata, null, 2)}

      HISTORIAL DE LECTURA DEL USUARIO: ${JSON.stringify(history)}
      INTERÉS EXPRESADO O BÚSQUEDA DEL USUARIO: "${interest || 'ninguno'}"

      INSTRUCCIONES DE RESPUESTA:
      Debes retornar un JSON que contenga:
      1. "recommendedIds": Un array de exactamente hasta 3 IDs de noticias de las proporcionadas arriba, ordenadas de mayor a menor relevancia.
      2. "explanation": Un mensaje corto (máximo 150 caracteres) en español que explique de manera atractiva por qué se seleccionaron esas noticias (e.g. "Elegimos estas historias para ti basado en tu pasión por el deporte entrerriano").

      Responde únicamente con el esquema JSON válido.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: recommendationPrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendedIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of selected article IDs."
              },
              explanation: {
                type: Type.STRING,
                description: "Short attractive explanation of why these references were chosen."
              }
            },
            required: ["recommendedIds", "explanation"]
          }
        }
      });

      const parsedResponse = JSON.parse(response.text?.trim() || "{}");
      const recommendedFiltered = articles.filter(art => 
        (parsedResponse.recommendedIds || []).includes(art.id)
      );

      // Fallback count check
      const recommendedResult = recommendedFiltered.length > 0 ? recommendedFiltered : articles.slice(0, 3);
      const matchedExplanation = parsedResponse.explanation || "Historias personalizadas sobre Entre Ríos seleccionadas por nuestra Inteligencia Artificial.";

      // Save to memory cache before returning
      recommendationCache[cacheKey] = {
        timestamp: now,
        recommended: recommendedResult,
        explanation: matchedExplanation
      };

      res.json({
        recommended: recommendedResult,
        explanation: matchedExplanation
      });

    } catch (err: any) {
      const isQuotaError = String(err).includes("429") || 
                           String(err).includes("RESOURCE_EXHAUSTED") || 
                           String(err).includes("quota") ||
                           String(err).includes("Quota");
      if (isQuotaError) {
        console.warn("Gemini Recommendation Engine hit rate split / quota (429). Serving offline suggestions cleanly.");
      } else {
        console.error("Gemini Recommendation Engine Error:", err);
      }

      // Safe local fallback
      const locallyRecommended = articles
        .filter(art => (interest ? art.category.toLowerCase().includes(interest.toLowerCase()) || art.title.toLowerCase().includes(interest.toLowerCase()) : true))
        .slice(0, 3);
      const output = locallyRecommended.length > 0 ? locallyRecommended : articles.slice(0, 3);

      res.json({
        recommended: output,
        explanation: "Actualidad sugerida para tí por la redacción de Canal 9 Litoral."
      });
    }
  });
}

// --- LOADER FUNCTIONS FOR FIRESTORE SYNC ---

async function loadArticles() {
  if (!db) return;
  try {
    const colRef = collection(db, "news");
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      console.log("Firestore 'news' collection is empty. Seeding with prepopulated articles...");
      for (const art of articles) {
        await setDoc(doc(db, "news", art.id), art);
      }
    } else {
      const loaded: any[] = [];
      snapshot.forEach(docSnap => {
        loaded.push(docSnap.data());
      });
      loaded.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      articles = loaded;
      console.log(`Loaded ${articles.length} articles from Firestore.`);
    }
  } catch (err) {
    console.error("Error loading articles from Firestore:", err);
  }
}

async function loadPrograms() {
  if (!db) return;
  try {
    const colRef = collection(db, "programs");
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      console.log("Firestore 'programs' collection is empty. Seeding with prepopulated programs...");
      for (const prog of programs) {
        await setDoc(doc(db, "programs", prog.id), prog);
      }
    } else {
      const loaded: any[] = [];
      snapshot.forEach(docSnap => {
        loaded.push(docSnap.data());
      });
      programs = loaded;
      console.log(`Loaded ${programs.length} programs from Firestore.`);
    }
  } catch (err) {
    console.error("Error loading programs from Firestore:", err);
  }
}

async function loadConductors() {
  if (!db) return;
  try {
    const colRef = collection(db, "conductors");
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      console.log("Firestore 'conductors' collection is empty. Seeding with prepopulated conductors...");
      for (const cond of conductors) {
        await setDoc(doc(db, "conductors", cond.id), cond);
      }
    } else {
      const loaded: any[] = [];
      snapshot.forEach(docSnap => {
        loaded.push(docSnap.data());
      });
      conductors = loaded;
      console.log(`Loaded ${conductors.length} conductors from Firestore.`);
    }
  } catch (err) {
    console.error("Error loading conductors from Firestore:", err);
  }
}

async function loadQuotes() {
  if (!db) return;
  try {
    const colRef = collection(db, "quotes");
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      console.log("Firestore 'quotes' collection is empty. Seeding with prepopulated quotes...");
      for (const quote of quotes) {
        const docId = quote.symbol || quote.name.toLowerCase().replace(/\s+/g, "_");
        await setDoc(doc(db, "quotes", docId), quote);
      }
    } else {
      const loaded: any[] = [];
      snapshot.forEach(docSnap => {
        loaded.push(docSnap.data());
      });
      quotes = loaded;
      console.log(`Loaded ${quotes.length} quotes from Firestore.`);
    }
  } catch (err) {
    console.error("Error loading quotes from Firestore:", err);
  }
}

async function loadWeather() {
  if (!db) return;
  try {
    const docRef = doc(db, "weather", "current");
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      console.log("Firestore 'weather/current' document not found. Seeding with prepopulated weather...");
      await setDoc(docRef, weather);
    } else {
      weather = docSnap.data() as any;
      console.log("Loaded weather from Firestore.");
    }
  } catch (err) {
    console.error("Error loading weather from Firestore:", err);
  }
}

async function loadAd() {
  if (!db) return;
  try {
    const docRef = doc(db, "advertisements", "sidebar-1");
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      console.log("Firestore 'advertisements/sidebar-1' document not found. Seeding with prepopulated ad...");
      await setDoc(docRef, ad);
    } else {
      ad = docSnap.data() as any;
      console.log("Loaded ad from Firestore.");
    }
  } catch (err) {
    console.error("Error loading ad from Firestore:", err);
  }
}

async function loadContactSettings() {
  if (!db) return;
  try {
    const docRef = doc(db, "contact_settings", "general");
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
      console.log("Firestore 'contact_settings/general' document not found. Seeding with prepopulated contact settings...");
      await setDoc(docRef, contactSettings);
    } else {
      contactSettings = docSnap.data() as any;
      console.log("Loaded contact settings from Firestore.");
    }
  } catch (err) {
    console.error("Error loading contact settings from Firestore:", err);
  }
}

async function loadInquiries() {
  if (!db) return;
  try {
    const colRef = collection(db, "inquiries");
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      console.log("Firestore 'inquiries' collection is empty. Seeding with prepopulated inquiries...");
      for (const inq of inquiries) {
        await setDoc(doc(db, "inquiries", inq.id), inq);
      }
    } else {
      const loaded: any[] = [];
      snapshot.forEach(docSnap => {
        loaded.push(docSnap.data());
      });
      loaded.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      inquiries = loaded;
      console.log(`Loaded ${inquiries.length} inquiries from Firestore.`);
    }
  } catch (err) {
    console.error("Error loading inquiries from Firestore:", err);
  }
}

async function loadChatMessages() {
  if (!db) return;
  try {
    const colRef = collection(db, "chat_messages");
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      console.log("Firestore 'chat_messages' collection is empty. Seeding with prepopulated chat...");
      for (const msg of chatMessages) {
        await setDoc(doc(db, "chat_messages", msg.id), msg);
      }
    } else {
      const loaded: any[] = [];
      snapshot.forEach(docSnap => {
        loaded.push(docSnap.data());
      });
      loaded.sort((a, b) => a.id.localeCompare(b.id));
      chatMessages = loaded;
      console.log(`Loaded ${chatMessages.length} chat messages from Firestore.`);
    }
  } catch (err) {
    console.error("Error loading chat messages from Firestore:", err);
  }
}

async function loadEverything() {
  console.log("Synchronizing Firestore collections state dynamically...");
  await loadArticles();
  await loadPrograms();
  await loadConductors();
  await loadQuotes();
  await loadWeather();
  await loadAd();
  await loadContactSettings();
  await loadInquiries();
  await loadChatMessages();
  console.log("Firestore alignment completed successfully!");
}

function startRealTimeSync() {
  if (!db) return;
  console.log("Initializing Firestore Real-time Active Listeners for all state variables...");

  // 1. Articles Sync (news collection)
  onSnapshot(collection(db, "news"), (snapshot) => {
    if (!snapshot.empty) {
      const loaded: any[] = [];
      snapshot.forEach(docSnap => {
        loaded.push(docSnap.data());
      });
      loaded.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      articles = loaded;
      console.log(`[Real-time Sync Info] Synced articles tally: ${articles.length}`);
    }
  }, (err) => {
    console.error("Real-time sync error on 'news' collection:", err);
  });

  // 2. Programs Sync
  onSnapshot(collection(db, "programs"), (snapshot) => {
    if (!snapshot.empty) {
      const loaded: any[] = [];
      snapshot.forEach(docSnap => {
        loaded.push(docSnap.data());
      });
      programs = loaded;
      console.log(`[Real-time Sync Info] Synced programs tally: ${programs.length}`);
    }
  }, (err) => {
    console.error("Real-time sync error on 'programs' collection:", err);
  });

  // 3. Conductors Sync
  onSnapshot(collection(db, "conductors"), (snapshot) => {
    if (!snapshot.empty) {
      const loaded: any[] = [];
      snapshot.forEach(docSnap => {
        loaded.push(docSnap.data());
      });
      conductors = loaded;
      console.log(`[Real-time Sync Info] Synced conductors tally: ${conductors.length}`);
    }
  }, (err) => {
    console.error("Real-time sync error on 'conductors' collection:", err);
  });

  // 4. Quotes Sync
  onSnapshot(collection(db, "quotes"), (snapshot) => {
    if (!snapshot.empty) {
      const loaded: any[] = [];
      snapshot.forEach(docSnap => {
        loaded.push(docSnap.data());
      });
      quotes = loaded;
      console.log(`[Real-time Sync Info] Synced quotes tally: ${quotes.length}`);
    }
  }, (err) => {
    console.error("Real-time sync error on 'quotes' collection:", err);
  });

  // 5. Weather Sync
  onSnapshot(doc(db, "weather", "current"), (docSnap) => {
    if (docSnap.exists()) {
      weather = docSnap.data() as any;
      console.log("[Real-time Sync Info] Synced weather conditions doc.");
    }
  }, (err) => {
    console.error("Real-time sync error on 'weather/current' doc:", err);
  });

  // 6. Inquiries Sync
  onSnapshot(collection(db, "inquiries"), (snapshot) => {
    if (!snapshot.empty) {
      const loaded: any[] = [];
      snapshot.forEach(docSnap => {
        loaded.push(docSnap.data());
      });
      loaded.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      inquiries = loaded;
      console.log(`[Real-time Sync Info] Synced inquiries tally: ${inquiries.length}`);
    }
  }, (err) => {
    console.error("Real-time sync error on 'inquiries' collection:", err);
  });

  // 7. Chat Messages Sync
  onSnapshot(collection(db, "chat_messages"), (snapshot) => {
    if (!snapshot.empty) {
      const loaded: any[] = [];
      snapshot.forEach(docSnap => {
        loaded.push(docSnap.data());
      });
      loaded.sort((a, b) => a.id.localeCompare(b.id));
      chatMessages = loaded;
      console.log(`[Real-time Sync Info] Synced chat messages tally: ${chatMessages.length}`);
    }
  }, (err) => {
    console.error("Real-time sync error on 'chat_messages' collection:", err);
  });

  // 8. Custom Advertisement Sync
  onSnapshot(doc(db, "advertisements", "sidebar-1"), (docSnap) => {
    if (docSnap.exists()) {
      ad = docSnap.data() as any;
      console.log("[Real-time Sync Info] Synced custom advertisement settings.");
    }
  }, (err) => {
    console.error("Real-time sync error on 'advertisements/sidebar-1' doc:", err);
  });

  // 9. Custom Contact Settings Sync
  onSnapshot(doc(db, "contact_settings", "general"), (docSnap) => {
    if (docSnap.exists()) {
      contactSettings = docSnap.data() as any;
      console.log("[Real-time Sync Info] Synced custom contact settings.");
    }
  }, (err) => {
    console.error("Real-time sync error on 'contact_settings/general' doc:", err);
  });
}

function startQuotesAutoUpdater() {
  console.log("Starting automatic quotes (cotizaciones) dynamic fluctuation system...");
  
  setInterval(async () => {
    if (!quotes || !Array.isArray(quotes) || quotes.length === 0) return;
    
    try {
      const updated = await Promise.all(
        quotes.map(async (quote) => {
          try {
            // Standard values: "$ 1.250,00", "$ 915,50", "$ 68.420"
            let cleanStr = quote.value.replace(/[^0-9,\.]/g, "");
            let numVal = 0;
            
            if (cleanStr.includes(",") && cleanStr.includes(".")) {
              const temp = cleanStr.replace(/\./g, "").replace(",", ".");
              numVal = parseFloat(temp);
            } else if (cleanStr.includes(",")) {
              numVal = parseFloat(cleanStr.replace(",", "."));
            } else if (cleanStr.includes(".")) {
              const parts = cleanStr.split(".");
              if (parts.length > 1 && parts[1].length === 3) {
                numVal = parseFloat(cleanStr.replace(/\./g, ""));
              } else {
                numVal = parseFloat(cleanStr);
              }
            } else {
              numVal = parseFloat(cleanStr);
            }

            if (isNaN(numVal) || numVal <= 0) {
              if (quote.symbol === "BTC") numVal = 68420;
              else if (quote.symbol === "ETH") numVal = 3250;
              else if (quote.symbol === "USD_BU") numVal = 1250;
              else if (quote.symbol === "USD_OF") numVal = 915.5;
              else if (quote.symbol === "USD_MEP") numVal = 1215.2;
              else if (quote.symbol === "EUR") numVal = 1010;
              else numVal = 1500;
            }

            // Introduce a subtle natural fluctuation between -0.15% and +0.18%
            const percentChange = (Math.random() * 0.33 - 0.15);
            const delta = numVal * (percentChange / 100);
            const newValue = numVal + delta;
            
            const up = percentChange >= 0;
            const sign = up ? "+" : "-";
            
            let formattedValue = "";
            let formattedChange = "";
            let formattedPercent = `${sign}${Math.abs(percentChange).toFixed(2)}%`;

            if (quote.symbol === "BTC" || quote.symbol === "ETH") {
              const roundedVal = Math.round(newValue);
              const roundedDelta = Math.round(delta);
              formattedValue = "$ " + roundedVal.toLocaleString("es-AR", { maximumFractionDigits: 0 });
              formattedChange = `${sign}$${Math.abs(roundedDelta).toLocaleString("es-AR", { maximumFractionDigits: 0 })}`;
            } else {
              formattedValue = "$ " + newValue.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
              formattedChange = `${sign}$${Math.abs(delta).toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
            }

            const newQuote = {
              ...quote,
              value: formattedValue,
              change: formattedChange,
              changePercent: formattedPercent,
              up
            };

            // Propagate directly to Firestore as requested
            if (db) {
              const docId = quote.symbol || quote.name.toLowerCase().replace(/\s+/g, "_");
              await setDoc(doc(db, "quotes", docId), newQuote);
            }

            return newQuote;
          } catch (err) {
            console.error(`Error calculating/syncing quote ${quote.name}:`, err);
            return quote;
          }
        })
      );
      
      quotes = updated;
      console.log(`Successfully auto-modulated ${quotes.length} live currency rates at ${new Date().toISOString()}`);
    } catch (err) {
      console.error("Critical failure during batch quotes modulation update:", err);
    }
  }, 10000); // Trigger fluctuation cycle every 10 seconds (aligned to client polling)
}

// --- VITE MIDDLEWARE CONFIGURATION ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting Express + Vite server in DEVELOPMENT mode...");
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: false
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting Express server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Canal 9 Litoral server running on http://localhost:${PORT}`);
    
    // Prime dynamic states from Firebase as a non-blocking background task to prevent container cold starts or freezes
    loadEverything().then(() => {
      console.log("Initial Firestore database alignment completed successfully in background!");
      startRealTimeSync();
      startQuotesAutoUpdater();
    }).catch(err => {
      console.error("Non-blocking background Firestore synchronization encountered a failure:", err);
    });
  });
}

startServer();

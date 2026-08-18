export interface Article {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  category: string;
  image: string;
  content: string;
  date: string;
  views: number;
  isFeatured: boolean;
  isHero: boolean;
  videoUrl?: string;
  author: string;
  readTime: string;
  // SEO tags
  seoKeywords?: string;
  seoDescription?: string;
}

export interface LiveProgram {
  id: string;
  title: string;
  host: string;
  time: string;
  days: string;
  image: string;
  current: boolean;
  description: string;
  destinationUrl?: string;
}

export interface TeacherConductor {
  id: string;
  name: string;
  role: string;
  program: string;
  image: string;
  bio: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  message: string;
  timestamp: string;
  type?: string; // "periodistico" | "comercial"
}

export interface ChatMessage {
  id: string;
  user: string;
  text: string;
  timestamp: string;
  isSystem?: boolean;
  isAI?: boolean;
}

export interface Quote {
  name: string;
  value: string;
  change: string;
  changePercent: string;
  symbol?: string;
  up: boolean;
}

export interface ForecastDay {
  day: string;
  tempMin: number;
  tempMax: number;
  status: string;
  icon: string;
  pop?: string;
}

export interface WeatherData {
  temp: number;
  status: string;
  icon: string;
  humidity: string;
  wind: string;
  city: string;
  forecast?: ForecastDay[];
}

export interface AIRecommendationRequest {
  history: string[];
  interest?: string;
}

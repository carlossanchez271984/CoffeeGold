import { CoffeeVariety, SupplyItem } from '../types.js';

export const COFFEE_VARIETIES: CoffeeVariety[] = [
  {
    id: 'caturra',
    name: 'Caturra Enana de Inicio',
    varietyCode: 'caturra',
    priceUSD: 5.00,
    priceGold: 500,
    baseYieldGoldPerHour: 22,
    harvestCycleMinutes: 60,
    roiDailyPct: 2.2,
    description: 'Planta compacta ideal para agricultores principiantes. Requerimiento bajo de mantenimiento.',
    rarity: 'Común',
    colorTag: 'amber',
    badge: 'Inicio Económico'
  },
  {
    id: 'robusta',
    name: 'Café Robusta Silvestre',
    varietyCode: 'robusta',
    priceUSD: 10.00,
    priceGold: 1000,
    baseYieldGoldPerHour: 50,
    harvestCycleMinutes: 60,
    roiDailyPct: 2.4,
    description: 'Planta resistente de grano fuerte con alto contenido de cafeína y producción constante.',
    rarity: 'Común',
    colorTag: 'amber',
    badge: 'Fácil Mantenimiento'
  },
  {
    id: 'catuai',
    name: 'Catuaí Dorado del Valle',
    varietyCode: 'catuai',
    priceUSD: 15.00,
    priceGold: 1500,
    baseYieldGoldPerHour: 80,
    harvestCycleMinutes: 50,
    roiDailyPct: 2.5,
    description: 'Variedad de frutos amarillos brillantes con excelente tasa de conversión de azúcar a oro.',
    rarity: 'Común',
    colorTag: 'amber',
    badge: 'Cosecha Rápida'
  },
  {
    id: 'arabica',
    name: 'Arábica Selección Especial',
    varietyCode: 'arabica',
    priceUSD: 25.00,
    priceGold: 2500,
    baseYieldGoldPerHour: 135,
    harvestCycleMinutes: 45,
    roiDailyPct: 2.6,
    description: 'Variedad clásica de sabor dulce y acidez equilibrada. Favorita del mercado internacional.',
    rarity: 'Rara',
    colorTag: 'emerald',
    badge: 'Sabor Suave'
  },
  {
    id: 'maragogipe',
    name: 'Maragogipe Grano Elefante',
    varietyCode: 'maragogipe',
    priceUSD: 35.00,
    priceGold: 3500,
    baseYieldGoldPerHour: 195,
    harvestCycleMinutes: 40,
    roiDailyPct: 2.7,
    description: 'Cerezas de tamaño gigante que producen pepitas de oro de gran masa por hora.',
    rarity: 'Rara',
    colorTag: 'emerald',
    badge: 'Grano Gigante'
  },
  {
    id: 'bourbon',
    name: 'Bourbon Rojo de Altura',
    varietyCode: 'bourbon',
    priceUSD: 50.00,
    priceGold: 5000,
    baseYieldGoldPerHour: 280,
    harvestCycleMinutes: 30,
    roiDailyPct: 2.8,
    description: 'Cosechada a más de 1,600m de altitud. Produce cerezas rojas intensas con notas acarameladas.',
    rarity: 'Épica',
    colorTag: 'rose',
    badge: 'Alto Rendimiento'
  },
  {
    id: 'pacamara',
    name: 'Pacamara Microlote Supreme',
    varietyCode: 'pacamara',
    priceUSD: 75.00,
    priceGold: 7500,
    baseYieldGoldPerHour: 430,
    harvestCycleMinutes: 25,
    roiDailyPct: 2.9,
    description: 'Cruce de Pacas y Maragogipe. Aroma complejo con cuerpo denso y retribución acelerada.',
    rarity: 'Épica',
    colorTag: 'rose',
    badge: 'Cata Barista'
  },
  {
    id: 'gesha',
    name: 'Geisha Reserva Real',
    varietyCode: 'gesha',
    priceUSD: 100.00,
    priceGold: 10000,
    baseYieldGoldPerHour: 600,
    harvestCycleMinutes: 20,
    roiDailyPct: 3.0,
    description: 'La variedad más cotizada del mundo. Perfume floral a jazmín y rendimiento excepcional en oro.',
    rarity: 'Legendaria',
    colorTag: 'purple',
    badge: 'Edición Gourmet'
  },
  {
    id: 'java_exotic',
    name: 'Java Exótico Volcánico',
    varietyCode: 'java_exotic',
    priceUSD: 150.00,
    priceGold: 15000,
    baseYieldGoldPerHour: 920,
    harvestCycleMinutes: 18,
    roiDailyPct: 3.05,
    description: 'Cultivada en laderas con suelo de ceniza volcánica rica en minerales. Rendimiento oro superior.',
    rarity: 'Legendaria',
    colorTag: 'purple',
    badge: 'Riqueza Mineral'
  },
  {
    id: 'liberica',
    name: 'Liberica Exótica Volcánica',
    varietyCode: 'liberica',
    priceUSD: 200.00,
    priceGold: 20000,
    baseYieldGoldPerHour: 1250,
    harvestCycleMinutes: 15,
    roiDailyPct: 3.1,
    description: 'Grano de tamaño monumental con perfil ahumado y floral. Tasa elevada de cosecha de monedas.',
    rarity: 'Legendaria',
    colorTag: 'amber',
    badge: 'Máximo ROI'
  },
  {
    id: 'kopi_luwak',
    name: 'Kopi Luwak Gran Reserva Imperial',
    varietyCode: 'kopi_luwak',
    priceUSD: 350.00,
    priceGold: 35000,
    baseYieldGoldPerHour: 2300,
    harvestCycleMinutes: 10,
    roiDailyPct: 3.2,
    description: 'Café ultrasostenible de fermentación exótica. Genera un flujo masivo de oro para grandes haciendas.',
    rarity: 'Mítica',
    colorTag: 'yellow',
    badge: 'Hacienda Elite'
  },
  {
    id: 'geisha_black',
    name: 'Geisha Black Diamond Masterpiece',
    varietyCode: 'geisha_black',
    priceUSD: 500.00,
    priceGold: 50000,
    baseYieldGoldPerHour: 3500,
    harvestCycleMinutes: 5,
    roiDailyPct: 3.3,
    description: 'El ápice del café mundial. Variedad negra de colección con ciclo ultrarrápido y ROI monumental.',
    rarity: 'Mítica',
    colorTag: 'yellow',
    badge: 'Colección Diamante'
  }
];

export const SUPPLY_ITEMS: SupplyItem[] = [
  // --- AGUA (WATER) ---
  {
    id: 'water_rain',
    name: 'Agua de Lluvia Purificada',
    type: 'water',
    priceUSD: 1.00,
    priceGold: 100,
    boostPercent: 10,
    durationHours: 12,
    description: 'Riego básico natural recogido de lluvias. Mantiene la humedad inicial por 12 horas.',
    iconName: 'Droplets'
  },
  {
    id: 'water_basic',
    name: 'Agua de Manantial Básica',
    type: 'water',
    priceUSD: 2.00,
    priceGold: 200,
    boostPercent: 15,
    durationHours: 24,
    description: 'Riego natural que hidrata las raíces y aumenta la producción de oro un 15% por 24 horas.',
    iconName: 'Droplets'
  },
  {
    id: 'water_mineral',
    name: 'Agua Mineralizada de Pozo',
    type: 'water',
    priceUSD: 3.50,
    priceGold: 350,
    boostPercent: 22,
    durationHours: 36,
    description: 'Agua rica en oligoelementos naturales. Mantiene el cultivo fresco y vigoroso por 36 horas.',
    iconName: 'Droplets'
  },
  {
    id: 'water_drip',
    name: 'Sistema de Riego por Goteo Pro',
    type: 'water',
    priceUSD: 5.00,
    priceGold: 500,
    boostPercent: 30,
    durationHours: 48,
    description: 'Mantiene la humedad óptima del terreno constantemente. Aumenta la cosecha un 30% por 48 horas.',
    iconName: 'Sparkles'
  },
  {
    id: 'water_glacier',
    name: 'Agua Descongelada de Glaciar',
    type: 'water',
    priceUSD: 10.00,
    priceGold: 1000,
    boostPercent: 50,
    durationHours: 72,
    description: 'Pureza milenaria de glaciares andinos. Aumenta la velocidad de maduración de oro un 50% por 72h.',
    iconName: 'Sparkles'
  },
  {
    id: 'water_hydro_gold',
    name: 'Hidro-Riego Automatizado Gold',
    type: 'water',
    priceUSD: 20.00,
    priceGold: 2000,
    boostPercent: 85,
    durationHours: 96,
    description: 'Infusión tecnológica con micropartículas nutritivas. Boost masivo del 85% durante 4 días completos.',
    iconName: 'Zap'
  },

  // --- ABONO Y NUTRIENTES (FERTILIZERS) ---
  {
    id: 'fertilizer_basic',
    name: 'Abono NPK Balanceado',
    type: 'fertilizer',
    priceUSD: 1.50,
    priceGold: 150,
    boostPercent: 15,
    durationHours: 12,
    description: 'Fórmula básica de Nitrógeno, Fósforo y Potasio para revitalizar cultivos agotados.',
    iconName: 'Sprout'
  },
  {
    id: 'fertilizer_compost',
    name: 'Abono Orgánico Compost',
    type: 'fertilizer',
    priceUSD: 3.00,
    priceGold: 300,
    boostPercent: 20,
    durationHours: 24,
    description: 'Nutrientes 100% orgánicos que enriquecen la tierra y aumentan el rendimiento un 20% por 24h.',
    iconName: 'Sprout'
  },
  {
    id: 'fertilizer_humus',
    name: 'Humus de Lombriz Concentrado',
    type: 'fertilizer',
    priceUSD: 5.00,
    priceGold: 500,
    boostPercent: 30,
    durationHours: 36,
    description: 'Regenerador de floración profunda que acelera la formación de granos de oro por 36 horas.',
    iconName: 'Sprout'
  },
  {
    id: 'fertilizer_volcanix',
    name: 'Nutrientes Volcánicos Volcanix',
    type: 'fertilizer',
    priceUSD: 8.00,
    priceGold: 800,
    boostPercent: 45,
    durationHours: 48,
    description: 'Minerales de alta pureza de tierras volcánicas. Aumenta la producción un 45% por 48h.',
    iconName: 'Zap'
  },
  {
    id: 'fertilizer_bio_gold',
    name: 'Bio-Fertilizante Nano-Gold',
    type: 'fertilizer',
    priceUSD: 15.00,
    priceGold: 1500,
    boostPercent: 65,
    durationHours: 72,
    description: 'Biotecnología de nutrición celular foliar. Incrementa la cosecha dorada un 65% por 3 días.',
    iconName: 'Zap'
  },
  {
    id: 'fertilizer_supreme',
    name: 'Nutriente Químico Supreme Pro',
    type: 'fertilizer',
    priceUSD: 25.00,
    priceGold: 2500,
    boostPercent: 100,
    durationHours: 96,
    description: 'Fórmula profesional para fincas industriales. Duplica (+100%) el rendimiento de oro por 4 días.',
    iconName: 'Sparkles'
  },

  // --- TIERRA Y SUSTRATOS (SOIL) ---
  {
    id: 'soil_arcillosa',
    name: 'Tierra Arcillosa Estándar',
    type: 'soil',
    priceUSD: 2.50,
    priceGold: 250,
    boostPercent: 15,
    durationHours: 24,
    description: 'Tierra compacta con buena retención de nutrientes básicos para las parcelas de café.',
    iconName: 'Package'
  },
  {
    id: 'soil_negra',
    name: 'Tierra Negra Volcánica Fértil',
    type: 'soil',
    priceUSD: 6.00,
    priceGold: 600,
    boostPercent: 35,
    durationHours: 48,
    description: 'Suelo orgánico altamente enriquecido que fortalece el sistema radicular de tus plantas.',
    iconName: 'Package'
  },
  {
    id: 'soil_forestal',
    name: 'Sustrato Orgánico de Bosque',
    type: 'soil',
    priceUSD: 12.00,
    priceGold: 1200,
    boostPercent: 55,
    durationHours: 72,
    description: 'Capa vegetal virgen proveniente de bosques primarios. Aumenta el rendimiento un 55% por 3 días.',
    iconName: 'Package'
  },
  {
    id: 'soil_andes',
    name: 'Tierra de Humus Andino de Altura',
    type: 'soil',
    priceUSD: 20.00,
    priceGold: 2000,
    boostPercent: 80,
    durationHours: 96,
    description: 'Suelo de microclima frío andino. Maximiza la firmeza del terreno y otorga +80% de oro.',
    iconName: 'Package'
  },
  {
    id: 'soil_gold',
    name: 'Sustrato Premium Tierra de Oro',
    type: 'soil',
    priceUSD: 30.00,
    priceGold: 3000,
    boostPercent: 120,
    durationHours: 120,
    description: 'El suelo definitivo saturado de micronutrientes y cuarzo. Multiplica (+120%) el oro cosechado por 5 días.',
    iconName: 'Sparkles'
  },

  // --- SEMILLAS Y OTROS ---
  {
    id: 'seed_fnc',
    name: 'Semilla Certificada Híbrida',
    type: 'seed',
    priceUSD: 4.00,
    priceGold: 400,
    boostPercent: 25,
    durationHours: 72,
    description: 'Semilla de alta resistencia que acelera la maduración de las cerezas de oro por 72 horas.',
    iconName: 'Sprout'
  },
  {
    id: 'seed_royal',
    name: 'Semilla Royal Germinada de Élite',
    type: 'seed',
    priceUSD: 10.00,
    priceGold: 1000,
    boostPercent: 60,
    durationHours: 120,
    description: 'Germinado especial tratado con fitohormonas que impulsa el vigor vegetal durante 5 días.',
    iconName: 'Sparkles'
  }
];

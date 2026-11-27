import type {
  HeatLevel,
  ProfileType,
  ReportCategory,
  ReportSeverity,
  ReportStatus,
  RewardCategory,
} from './types';

export const REPORT_CATEGORIES: Record<
  ReportCategory,
  {
    label: string;
    shortLabel: string;
    description: string;
    basePoints: number;
    color: string;
    isRecycling?: boolean;
  }
> = {
  botadero_informal: {
    label: 'Botadero informal',
    shortLabel: 'Botadero',
    description: 'Escombros o basura arrojada en lotes, esquinas o vías',
    basePoints: 160,
    color: '#DC2626',
  },
  arroyo_residuos: {
    label: 'Arroyo con residuos',
    shortLabel: 'Arroyo',
    description: 'Desechos acumulados en cauces de arroyos o canales',
    basePoints: 150,
    color: '#EA580C',
  },
  alcantarilla_obstruida: {
    label: 'Alcantarilla obstruida',
    shortLabel: 'Alcantarilla',
    description: 'Rejillas o drenajes tapados por plásticos y sedimentos',
    basePoints: 130,
    color: '#D97706',
  },
  acumulacion_residuos: {
    label: 'Acumulación de residuos',
    shortLabel: 'Residuos',
    description: 'Bolsas y basura acumulada fuera de horario o contenedor',
    basePoints: 100,
    color: '#CA8A04',
  },
  espacio_deteriorado: {
    label: 'Espacio público deteriorado',
    shortLabel: 'Espacio público',
    description: 'Parque, andén o plazoleta con afectación ambiental',
    basePoints: 110,
    color: '#2563EB',
  },
  reciclaje_eco: {
    label: 'Entrega de reciclaje (RELEVO Eco)',
    shortLabel: 'Reciclaje Eco',
    description: 'Material aprovechable entregado en estación o punto aliado',
    basePoints: 140,
    color: '#1B6B50',
    isRecycling: true,
  },
};

export const SEVERITY_META: Record<
  ReportSeverity,
  {
    label: string;
    bonusPoints: number;
    weight: number;
    badgeClass: string;
    dotColor: string;
  }
> = {
  baja: {
    label: 'Baja',
    bonusPoints: 0,
    weight: 1,
    badgeClass: 'bg-[#EEF5F2] text-[#14533D] border-[#CBE0D6]',
    dotColor: '#1B6B50',
  },
  moderada: {
    label: 'Moderada',
    bonusPoints: 20,
    weight: 2,
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotColor: '#D97706',
  },
  alta: {
    label: 'Alta',
    bonusPoints: 45,
    weight: 3.5,
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-200',
    dotColor: '#EA580C',
  },
  critica: {
    label: 'Crítica',
    bonusPoints: 75,
    weight: 5,
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotColor: '#DC2626',
  },
};

export const STATUS_META: Record<
  ReportStatus,
  { label: string; badgeClass: string; description: string }
> = {
  pendiente: {
    label: 'Pendiente de confirmación',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    description: 'Esperando confirmación de la empresa operadora o administrador',
  },
  verificado: {
    label: 'Confirmado · En proceso de solución',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    description: 'Reporte confirmado. Los EcoPuntos se liberarán al finalizar la solución.',
  },
  resuelto: {
    label: 'Solucionado · EcoPuntos acreditados',
    badgeClass: 'bg-[#EEF5F2] text-[#14533D] border-[#C5DDD2]',
    description: 'Problema confirmado, atendido en territorio y EcoPuntos otorgados',
  },
  rechazado: {
    label: 'No validado',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    description: 'No cumplió los criterios de verificación fotográfica',
  },
};

export const HEAT_LEVEL_META: Record<
  HeatLevel,
  {
    label: string;
    shortLabel: string;
    color: string;
    bgClass: string;
    borderClass: string;
    textClass: string;
    description: string;
  }
> = {
  verde: {
    label: 'Afectación baja',
    shortLabel: 'Baja',
    color: '#1B6B50',
    bgClass: 'bg-[#EEF5F2]',
    borderClass: 'border-[#C5DDD2]',
    textClass: 'text-[#14533D]',
    description: 'Zona controlada o con alta proporción de reciclaje',
  },
  amarillo: {
    label: 'Afectación moderada',
    shortLabel: 'Moderada',
    color: '#CA8A04',
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
    textClass: 'text-amber-800',
    description: 'Incidentes puntuales que requieren seguimiento preventivo',
  },
  naranja: {
    label: 'Afectación alta',
    shortLabel: 'Alta',
    color: '#EA580C',
    bgClass: 'bg-orange-50',
    borderClass: 'border-orange-200',
    textClass: 'text-orange-800',
    description: 'Concentración elevada de residuos o recurrencia activa',
  },
  rojo: {
    label: 'Afectación crítica',
    shortLabel: 'Crítica',
    color: '#DC2626',
    bgClass: 'bg-red-50',
    borderClass: 'border-red-200',
    textClass: 'text-red-700',
    description: 'Prioridad inmediata de intervención y planificación de legado',
  },
  gris: {
    label: 'Información insuficiente',
    shortLabel: 'Sin datos',
    color: '#71717A',
    bgClass: 'bg-zinc-100',
    borderClass: 'border-zinc-200',
    textClass: 'text-zinc-600',
    description: 'Aún no hay reportes suficientes para clasificar el bloque',
  },
};

export const REWARD_CATEGORIES: Record<
  RewardCategory,
  { label: string; badgeClass: string }
> = {
  alojamiento: {
    label: 'Alojamientos RELEVO',
    badgeClass: 'bg-[#EEF5F2] text-[#14533D] border-[#CBE0D6]',
  },
  restaurante: {
    label: 'Restaurantes Aliados',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  movilidad: {
    label: 'Movilidad Sostenible',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  comercio: {
    label: 'Comercios y Cultura',
    badgeClass: 'bg-zinc-100 text-zinc-700 border-zinc-200',
  },
  impacto: {
    label: 'Impacto Ambiental',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
};

export const PROFILE_TYPES: Record<ProfileType, string> = {
  habitante: 'Habitante de Barranquilla',
  turista: 'Turista nacional / internacional',
  estudiante: 'Estudiante universitario',
  comerciante: 'Comerciante / Emprendedor',
  reciclador: 'Reciclador de oficio',
  empresa: 'Empresa / Operador aliado',
  administrador: 'Equipo RELEVO Admin',
};

export function calculateSuggestedPoints(
  category: ReportCategory,
  severity: ReportSeverity,
  estimatedKg: number
): number {
  const base = REPORT_CATEGORIES[category]?.basePoints ?? 100;
  const severityBonus = SEVERITY_META[severity]?.bonusPoints ?? 0;
  const kgBonus = Math.min(60, Math.max(0, Math.round(estimatedKg * 1.5)));
  return base + severityBonus + kgBonus;
}

export function computeHeatLevel(
  wasteReportsCount: number,
  severityIndex: number,
  criticalCount: number
): HeatLevel {
  if (wasteReportsCount === 0) return 'gris';
  if (criticalCount >= 2 || severityIndex >= 11) return 'rojo';
  if (criticalCount >= 1 || severityIndex >= 6.5) return 'naranja';
  if (severityIndex >= 3) return 'amarillo';
  return 'verde';
}

export function getCitizenLevel(totalEarned: number): {
  title: string;
  tier: number;
  nextThreshold: number | null;
  progress: number;
  accent: string;
} {
  if (totalEarned >= 1000) {
    return {
      title: 'Arquitecto 2034',
      tier: 4,
      nextThreshold: null,
      progress: 100,
      accent: '#14533D',
    };
  }
  if (totalEarned >= 500) {
    return {
      title: 'Embajador RELEVO',
      tier: 3,
      nextThreshold: 1000,
      progress: Math.round(((totalEarned - 500) / 500) * 100),
      accent: '#1B6B50',
    };
  }
  if (totalEarned >= 200) {
    return {
      title: 'Guardián del Arroyo',
      tier: 2,
      nextThreshold: 500,
      progress: Math.round(((totalEarned - 200) / 300) * 100),
      accent: '#2D7D62',
    };
  }
  return {
    title: 'Semilla Urbana',
    tier: 1,
    nextThreshold: 200,
    progress: Math.round((totalEarned / 200) * 100),
    accent: '#52525B',
  };
}

export function computeLegacyScore(scores: {
  score_utilidad: number;
  score_necesidad: number;
  score_beneficiarios: number;
  score_sostenibilidad: number;
  score_viabilidad: number;
}): number {
  return Math.round(
    scores.score_utilidad * 0.3 +
      scores.score_necesidad * 0.25 +
      scores.score_beneficiarios * 0.2 +
      scores.score_sostenibilidad * 0.15 +
      scores.score_viabilidad * 0.1
  );
}

export function formatCOP(amount: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const FIVE_DIMENSIONS = [
  {
    id: 'ciudad',
    title: 'Ciudad y territorio',
    summary:
      'Infraestructura adaptable, alojamiento modular, recuperación de espacios públicos y planificación territorial.',
    metric: '8 bloques priorizados',
  },
  {
    id: 'sostenibilidad',
    title: 'Sostenibilidad',
    summary:
      'Economía circular, reciclaje incentivado con EcoPuntos y reutilización de infraestructura post-Mundial.',
    metric: 'Doble vida 2034 → 2035',
  },
  {
    id: 'inteligente',
    title: 'Ciudad inteligente',
    summary:
      'RELEVO Maps con análisis territorial por bloques, validación fotográfica y Brújula de Legado.',
    metric: 'Datos verificados en vivo',
  },
  {
    id: 'ciudadania',
    title: 'Ciudadanía',
    summary:
      'Participación ambiental activa de habitantes, turistas, estudiantes y recicladores con incentivos reales.',
    metric: 'Reportes con EcoPuntos',
  },
  {
    id: 'economia',
    title: 'Economía y oportunidades',
    summary:
      'Turismo responsable, red de comercios aliados, empleo verde y aprovechamiento permanente de activos.',
    metric: 'Comercios y alojamientos aliados',
  },
] as const;

export const AVATAR_COLORS = [
  '#1B6B50',
  '#27272A',
  '#334155',
  '#0F766E',
  '#4B5563',
  '#1E3A5F',
];

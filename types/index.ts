export type RelationshipType = 'novia' | 'esposa' | 'pareja';
export type BudgetLevel = 'gratis' | 'bajo' | 'medio' | 'alto';
export type LoveLanguage = 'palabras lindas' | 'tiempo de calidad' | 'ayuda práctica' | 'regalos' | 'contacto físico';

export type AffectionWay = 'palabras' | 'tiempo' | 'ayuda' | 'regalos' | 'contacto';
export type MessageFrequency = 'muchos' | 'pocos' | 'medios';
export type SurprisePreference = 'sorpresas' | 'consultar' | 'neutral';
export type CommunicationReaction = 'inmediata' | 'tiempo' | 'mixto';
export type CommunicationStyle = 'escucha_primero' | 'soluciones' | 'mixto';
export type MessageType = 'tierno' | 'practico' | 'divertido' | 'profundo' | 'breve';
export type RelationshipState = 'bien' | 'rutina' | 'distancia' | 'discusiones' | 'falta_tiempo' | 'falta_atencion';
export type ContextFactor = 'estres' | 'cansancio' | 'angustia' | 'sensibilidad' | 'ilusion' | 'trabajo' | 'estudio' | 'familia' | 'salud';
export type PriorityNeed = 'contencion' | 'liviandad' | 'compania' | 'espacio';
export type PlanPreference = 'tranquilos' | 'salir';
export type PlanOrganization = 'espontaneos' | 'organizados';
export type EmotionalStyle = 'comunicativa' | 'reservada';
export type ConflictResolution = 'disculpa' | 'acciones' | 'tiempo' | 'conversacion';
export type AttentionValue = 'recuerdos' | 'iniciativa';
export type EmotionalTrigger = 'olvidos' | 'falta_atencion' | 'no_escuchar' | 'no_iniciativa';

export interface RelationalProfileTrait {
  id: string;
  label: string;
  description: string;
  weight: number;
}

export interface RelationalProfile {
  traits: RelationalProfileTrait[];
  summary: string[];
  suggestedMessages: SuggestedMessage[];
  suggestedGestures: SuggestedGesture[];
  actionPlan: DayAction[];
}

export interface SuggestedMessage {
  id: string;
  type: 'tierno' | 'apoyo' | 'disculpa' | 'acompañamiento' | 'reconexión' | 'plan' | 'atención';
  content: string;
  whenToUse: string;
}

export interface SuggestedGesture {
  id: string;
  type: 'mensaje' | 'pregunta' | 'salida' | 'ayuda' | 'nota' | 'propuesta';
  title: string;
  description: string;
  timing?: string;
}

export interface DayAction {
  day: number;
  title: string;
  description: string;
  tip?: string;
}

export interface SurveySection1 {
  affectionWay: AffectionWay;
  messageFrequency: MessageFrequency;
  surprisePreference: SurprisePreference;
  smallGestures: string[];
}

export interface SurveySection2 {
  reaction: CommunicationReaction;
  communicationStyle: CommunicationStyle;
  listeningPreference: 'escucha_primero' | 'soluciones' | 'ambas';
  messageTypePreference: MessageType;
  empathyNeed: 'empatia' | 'contencion' | 'claridad' | 'accion';
}

export interface SurveySection3 {
  currentState: RelationshipState[];
  goal: string;
  needs: string[];
}

export interface SurveySection4 {
  contextFactors: ContextFactor[];
  currentMood: 'estresada' | 'cansada' | 'sensible' | 'neutral' | 'contenta';
  priorityNeed: PriorityNeed;
}

export interface SurveySection5 {
  planPreference: PlanPreference;
  planOrganization: PlanOrganization;
  emotionalStyle: EmotionalStyle;
  attentionValue: AttentionValue;
  emotionalTriggers: EmotionalTrigger[];
}

export interface SurveySection6 {
  resolutionStyle: ConflictResolution;
  needsTime: boolean;
  repeatingMistakes: string[];
  thingsToAvoid: string[];
}

export interface SurveyResponse {
  section1: SurveySection1;
  section2: SurveySection2;
  section3: SurveySection3;
  section4: SurveySection4;
  section5: SurveySection5;
  section6: SurveySection6;
  completedAt?: string;
}

export interface PartnerProfile {
  name: string;
  relationshipType: RelationshipType;
  birthday: string;
  anniversary: string;
  photoUri?: string; // Optional profile picture
  favoriteColors: string[];
  favoriteFoods: string[];
  brandsAndClothes: string;
  wishlistItems: string;
  hobbies: string;
  importantDates: { date: string; description: string }[];
  annoyances: string;
  valuedGestures: string;
  loveLanguages: LoveLanguage[];
  prefersSurprises: boolean;
  isStressed: boolean;
  budget: BudgetLevel;
  relationalProfile?: RelationalProfile;
  surveyResponse?: SurveyResponse;
}

export type NoteCategory = 'regalos' | 'gustos' | 'fechas' | 'cosas que le molestan' | 'planes' | 'pendientes' | 'emocional';

export interface QuickNote {
  id: string;
  content: string;
  category: NoteCategory;
  createdAt: string;
}

export interface WishlistItem {
  id: string;
  title: string;
  description: string;
  estimatedPrice: number;
  priority: 'baja' | 'media' | 'alta';
  link?: string;
  createdAt: string;
}

export interface Reminder {
  id: string;
  title: string;
  date: string;
  type: 'manual' | 'automatic';
  notificationId?: string;
}

export interface SpecialDate {
  id: string;
  title: string;
  date: string; // ISO string
  notificationIds: string[]; // Store all scheduled notification IDs
}

export interface Suggestion {
  id: string;
  type: 'mensaje' | 'gesto' | 'regalo' | 'salida' | 'apoyo';
  title: string;
  description: string;
  icon: string;
}

export interface CompletedChallenge {
  id: string;
  date: string;
  title: string;
}

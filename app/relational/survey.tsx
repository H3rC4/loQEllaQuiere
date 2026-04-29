import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Container } from '../../components/Container';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { COLORS, SPACING, RADIUS } from '../../constants/theme';
import { storage } from '../../services/storage';
import { calculateRelationalProfile, getSurveyEmptyResponse } from '../../utils/relationalProfile';
import {
  SurveyResponse,
  SurveySection1,
  SurveySection2,
  SurveySection3,
  SurveySection4,
  SurveySection5,
  SurveySection6,
  AffectionWay,
  MessageFrequency,
  SurprisePreference,
  CommunicationReaction,
  CommunicationStyle,
  MessageType,
  RelationshipState,
  ContextFactor,
  PriorityNeed,
  PlanPreference,
  PlanOrganization,
  EmotionalStyle,
  AttentionValue,
  EmotionalTrigger,
  ConflictResolution,
} from '../../types';
import { ChevronLeft, ChevronRight, Heart, MessageCircle, Users, Clock, Sparkles, AlertTriangle, Check } from 'lucide-react-native';

const { width } = Dimensions.get('window');

const SECTIONS = [
  { id: 1, title: 'Forma de recibir afecto', icon: Heart },
  { id: 2, title: 'Comunicación', icon: MessageCircle },
  { id: 3, title: 'Situación actual', icon: Users },
  { id: 4, title: 'Contexto emocional', icon: Clock },
  { id: 5, title: 'Preferencias de vínculo', icon: Sparkles },
  { id: 6, title: 'Conflictos y reparación', icon: AlertTriangle },
];

const AFFECTION_OPTIONS: { value: AffectionWay; label: string; desc: string }[] = [
  { value: 'palabras', label: 'Palabras lindas', desc: 'Le gusta escuchar cosas bonitas, cumplidos y expresiones de cariño' },
  { value: 'tiempo', label: 'Tiempo de calidad', desc: 'Lo que más la hace sentirse valorada es estar presente con ella' },
  { value: 'ayuda', label: 'Ayuda práctica', desc: 'Prefiere gestos concretos y acciones que le faciliten la vida' },
  { value: 'regalos', label: 'Regalos', desc: 'Le gusta recibir detalles materiales como muestra de cariño' },
  { value: 'contacto', label: 'Contacto físico', desc: 'El abrazo, el beso y el contacto físico son esenciales para ella' },
];

const MESSAGE_FREQ_OPTIONS: { value: MessageFrequency; label: string }[] = [
  { value: 'muchos', label: 'Le gusta recibir muchos mensajes' },
  { value: 'medios', label: 'Cantidad moderada está bien' },
  { value: 'pocos', label: 'Prefiere menos mensajes pero más significativos' },
];

const SURPRISE_OPTIONS: { value: SurprisePreference; label: string }[] = [
  { value: 'sorpresas', label: 'Le gustan las sorpresas' },
  { value: 'neutral', label: 'A veces sí, a veces no' },
  { value: 'consultar', label: 'Prefiere que le consulten antes' },
];

const REACTION_OPTIONS: { value: CommunicationReaction; label: string }[] = [
  { value: 'inmediata', label: 'Habla en el momento' },
  { value: 'tiempo', label: 'Necesita tiempo antes de hablar' },
  { value: 'mixto', label: 'Depende de la situación' },
];

const COMM_STYLE_OPTIONS: { value: CommunicationStyle; label: string }[] = [
  { value: 'escucha_primero', label: 'Que la escuchen primero' },
  { value: 'soluciones', label: 'Que le den soluciones' },
  { value: 'mixto', label: 'Ambas cosas' },
];

const EMPATHY_OPTIONS: { value: MessageType; label: string }[] = [
  { value: 'tierno', label: 'Tiernos y cariñosos' },
  { value: 'practico', label: 'Prácticos y concretos' },
  { value: 'divertido', label: 'Divertidos y ligeros' },
  { value: 'profundo', label: 'Profundos y reflexivos' },
  { value: 'breve', label: 'Cortos y al punto' },
];

const STATE_OPTIONS: { value: RelationshipState; label: string; desc: string }[] = [
  { value: 'bien', label: 'Todo bien', desc: 'La relación va bien' },
  { value: 'rutina', label: 'Rutina', desc: 'Siento que todo es repetitivo' },
  { value: 'distancia', label: 'Distancia emocional', desc: 'Siento que hay una pared entre nosotros' },
  { value: 'discusiones', label: 'Discusiones frecuentes', desc: 'Pelearmos más de lo que querría' },
  { value: 'falta_tiempo', label: 'Poco tiempo juntos', desc: 'No pasamos suficiente tiempo' },
  { value: 'falta_atencion', label: 'Falta de atención', desc: 'Siento que no me presta atención' },
];

const CONTEXT_OPTIONS: { value: ContextFactor; label: string }[] = [
  { value: 'estres', label: 'Estrés laboral' },
  { value: 'cansancio', label: 'Cansancio / agotamiento' },
  { value: 'angustia', label: 'Angustia o preocupación' },
  { value: 'sensibilidad', label: 'Más sensible de lo habitual' },
  { value: 'ilusion', label: 'Ilusionada con algo' },
  { value: 'trabajo', label: 'Problemas en el trabajo' },
  { value: 'estudio', label: 'Estudios / exámenes' },
  { value: 'familia', label: 'Tensiones familiares' },
  { value: 'salud', label: 'Temas de salud' },
];

const PRIORITY_OPTIONS: { value: PriorityNeed; label: string }[] = [
  { value: 'contencion', label: 'Más contención y apoyo' },
  { value: 'liviandad', label: 'Más liviandad y distensión' },
  { value: 'compania', label: 'Más compañía' },
  { value: 'espacio', label: 'Más espacio personal' },
];

const PLAN_PREF_OPTIONS: { value: PlanPreference; label: string }[] = [
  { value: 'tranquilos', label: 'Planes tranquilos en casa' },
  { value: 'salir', label: 'Salir y hacer actividades' },
];

const PLAN_ORG_OPTIONS: { value: PlanOrganization; label: string }[] = [
  { value: 'espontaneos', label: 'Espontáneos' },
  { value: 'organizados', label: 'Planes organizados' },
];

const EMOTIONAL_STYLE_OPTIONS: { value: EmotionalStyle; label: string }[] = [
  { value: 'comunicativa', label: 'Le gusta hablar de sus sentimientos' },
  { value: 'reservada', label: 'Es más reservada con lo que siente' },
];

const ATTENTION_OPTIONS: { value: AttentionValue; label: string }[] = [
  { value: 'recuerdos', label: 'Que recuerden detalles de lo que dice' },
  { value: 'iniciativa', label: 'Que tomen más iniciativa' },
];

const TRIGGER_OPTIONS: { value: EmotionalTrigger; label: string }[] = [
  { value: 'olvidos', label: 'Los olvidos y descuidos' },
  { value: 'falta_atencion', label: 'La falta de atención' },
  { value: 'no_escuchar', label: 'Que no la escuchen' },
  { value: 'no_iniciativa', label: 'La falta de iniciativa' },
];

const RESOLUTION_OPTIONS: { value: ConflictResolution; label: string }[] = [
  { value: 'disculpa', label: 'Una disculpa clara' },
  { value: 'acciones', label: 'Que se demuestre con acciones' },
  { value: 'tiempo', label: 'Tiempo antes de hablar' },
  { value: 'conversacion', label: 'Hablarlo directamente' },
];

interface OptionChipProps {
  selected: boolean;
  label: string;
  onPress: () => void;
  desc?: string;
}

function OptionChip({ selected, label, onPress, desc, icon: Icon }: OptionChipProps & { icon?: any }) {
  return (
    <TouchableOpacity
      style={[styles.chip, selected && styles.chipSelected]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.chipContent}>
        <View style={[styles.chipIconContainer, selected && styles.chipIconContainerSelected]}>
          {Icon ? <Icon size={22} color={selected ? COLORS.primary : COLORS.textSecondary} /> : <Heart size={22} color={selected ? COLORS.primary : COLORS.textSecondary} />}
        </View>
        <View style={styles.chipTextContainer}>
          <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{label}</Text>
          {desc && <Text style={[styles.chipDesc, selected && styles.chipDescSelected]}>{desc}</Text>}
        </View>
        <View style={[styles.radioCircle, selected && styles.radioCircleSelected]}>
          {selected && <Check size={12} color={COLORS.black} strokeWidth={3} />}
        </View>
      </View>
    </TouchableOpacity>
  );

export default function SurveyScreen() {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const [currentSection, setCurrentSection] = useState(0);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<SurveyResponse>(getSurveyEmptyResponse());

  const updateSection1 = (updates: Partial<SurveySection1>) => {
    setResponse(prev => ({ ...prev, section1: { ...prev.section1, ...updates } }));
  };

  const updateSection2 = (updates: Partial<SurveySection2>) => {
    setResponse(prev => ({ ...prev, section2: { ...prev.section2, ...updates } }));
  };

  const updateSection3 = (updates: Partial<SurveySection3>) => {
    setResponse(prev => ({ ...prev, section3: { ...prev.section3, ...updates } }));
  };

  const updateSection4 = (updates: Partial<SurveySection4>) => {
    setResponse(prev => ({ ...prev, section4: { ...prev.section4, ...updates } }));
  };

  const updateSection5 = (updates: Partial<SurveySection5>) => {
    setResponse(prev => ({ ...prev, section5: { ...prev.section5, ...updates } }));
  };

  const updateSection6 = (updates: Partial<SurveySection6>) => {
    setResponse(prev => ({ ...prev, section6: { ...prev.section6, ...updates } }));
  };

  const toggleContextFactor = (factor: ContextFactor) => {
    const current = response.section4.contextFactors;
    const newFactors = current.includes(factor)
      ? current.filter(f => f !== factor)
      : [...current, factor];
    updateSection4({ contextFactors: newFactors });
  };

  const toggleState = (state: RelationshipState) => {
    const current = response.section3.currentState;
    const newStates = current.includes(state)
      ? current.filter(s => s !== state)
      : [...current.filter(s => s !== 'bien'), state];
    updateSection3({ currentState: newStates });
  };

  const toggleTrigger = (trigger: EmotionalTrigger) => {
    const current = response.section5.emotionalTriggers;
    const newTriggers = current.includes(trigger)
      ? current.filter(t => t !== trigger)
      : [...current, trigger];
    updateSection5({ emotionalTriggers: newTriggers });
  };

  const goToSection = (section: number) => {
    setCurrentSection(section);
    setTimeout(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }, 50);
  };

  const nextSection = () => {
    if (currentSection < SECTIONS.length - 1) {
      goToSection(currentSection + 1);
    }
  };

  const prevSection = () => {
    if (currentSection > 0) {
      goToSection(currentSection - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const profile = await storage.getProfile();
      if (!profile) {
        Alert.alert('Error', 'No se encontró el perfil');
        return;
      }

      const relationalProfile = calculateRelationalProfile(response);
      const completedResponse: SurveyResponse = {
        ...response,
        completedAt: new Date().toISOString(),
      };

      await storage.saveProfile({
        ...profile,
        surveyResponse: completedResponse,
        relationalProfile,
      });

      router.replace('/relational/results');
    } catch (error) {
      console.error('Error saving survey:', error);
      Alert.alert('Error', 'No se pudo guardar el cuestionario');
    } finally {
      setLoading(false);
    }
  };

  const renderProgress = () => (
    <View style={styles.progressContainer}>
      <View style={styles.progressHeader}>
        <Text style={styles.progressSectionTitle}>{SECTIONS[currentSection].id.toUpperCase()}</Text>
        <Text style={styles.progressCounter}>{currentSection + 1} de {SECTIONS.length}</Text>
      </View>
      <View style={styles.progressBarBg}>
        <View 
          style={[
            styles.progressBarFill, 
            { width: `${((currentSection + 1) / SECTIONS.length) * 100}%` }
          ]} 
        />
      </View>
    </View>
  );

  const renderSection1 = () => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>¿Qué la hace sentirse más querida?</Text>
      <Text style={styles.sectionSubtitle}>Seleccioná la opción que mejor la describa para personalizar su experiencia.</Text>
      
      <View style={styles.optionsList}>
        <Text style={styles.questionLabel}>¿Cuál es su forma principal de recibir afecto?</Text>
        {AFFECTION_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section1.affectionWay === opt.value}
            label={opt.label}
            desc={opt.desc}
            onPress={() => updateSection1({ affectionWay: opt.value })}
          />
        ))}

        <Text style={styles.questionLabel}>¿Cuántos mensajes le gusta recibir?</Text>
        {MESSAGE_FREQ_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section1.messageFrequency === opt.value}
            label={opt.label}
            onPress={() => updateSection1({ messageFrequency: opt.value })}
          />
        ))}

        <Text style={styles.questionLabel}>¿Le gustan las sorpresas?</Text>
        {SURPRISE_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section1.surprisePreference === opt.value}
            label={opt.label}
            onPress={() => updateSection1({ surprisePreference: opt.value })}
          />
        ))}
      </View>
    </View>
  );

  const renderSection2 = () => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>Comunicación</Text>
      <Text style={styles.sectionSubtitle}>Cómo se comunica y qué necesita</Text>

      <Text style={styles.questionLabel}>¿Cómo reacciona cuando está molesta?</Text>
      <View style={styles.optionsRow}>
        {REACTION_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section2.reaction === opt.value}
            label={opt.label}
            onPress={() => updateSection2({ reaction: opt.value })}
          />
        ))}
      </View>

      <Text style={styles.questionLabel}>¿Qué prefiere cuando tiene un problema?</Text>
      <View style={styles.optionsGrid}>
        {COMM_STYLE_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section2.communicationStyle === opt.value}
            label={opt.label}
            onPress={() => updateSection2({ communicationStyle: opt.value })}
          />
        ))}
      </View>

      <Text style={styles.questionLabel}>¿Qué tipo de mensajes le suelen gustar más?</Text>
      <View style={styles.optionsRow}>
        {EMPATHY_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section2.messageTypePreference === opt.value}
            label={opt.label}
            onPress={() => updateSection2({ messageTypePreference: opt.value as MessageType })}
          />
        ))}
      </View>

      <Text style={styles.questionLabel}>¿Qué necesita más cuando tiene un problema?</Text>
      <View style={styles.optionsRow}>
        <OptionChip
          selected={response.section2.empathyNeed === 'empatia'}
          label="Empatía y comprensión"
          onPress={() => updateSection2({ empathyNeed: 'empatia' })}
        />
        <OptionChip
          selected={response.section2.empathyNeed === 'contencion'}
          label="Contención y apoyo"
          onPress={() => updateSection2({ empathyNeed: 'contencion' })}
        />
        <OptionChip
          selected={response.section2.empathyNeed === 'claridad'}
          label="Claridad y honestidad"
          onPress={() => updateSection2({ empathyNeed: 'claridad' })}
        />
        <OptionChip
          selected={response.section2.empathyNeed === 'accion'}
          label="Acciones concretas"
          onPress={() => updateSection2({ empathyNeed: 'accion' })}
        />
      </View>
    </View>
  );

  const renderSection3 = () => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>Situación actual</Text>
      <Text style={styles.sectionSubtitle}>Cómo sentís la relación hoy</Text>

      <Text style={styles.questionLabel}>¿Cómo sentís que está la relación? (podés elegir más de una)</Text>
      <View style={styles.optionsGrid}>
        {STATE_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section3.currentState.includes(opt.value)}
            label={opt.label}
            desc={opt.desc}
            onPress={() => toggleState(opt.value)}
          />
        ))}
      </View>

      <Text style={styles.questionLabel}>¿Qué te gustaría mejorar?</Text>
      <View style={styles.optionsGrid}>
        {['La comunicación', 'Más tiempo juntos', 'Más atención', 'Menos routine', 'Resolver conflictos'].map(need => (
          <OptionChip
            key={need}
            selected={response.section3.needs.includes(need)}
            label={need}
            onPress={() => {
              const current = response.section3.needs;
              const newNeeds = current.includes(need)
                ? current.filter(n => n !== need)
                : [...current, need];
              updateSection3({ needs: newNeeds });
            }}
          />
        ))}
      </View>
    </View>
  );

  const renderSection4 = () => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>Contexto emocional actual</Text>
      <Text style={styles.sectionSubtitle}>Qué está pasando en su vida</Text>

      <Text style={styles.questionLabel}>¿Está pasando por alguna de estas situaciones? (seleccioná las que apliquen)</Text>
      <View style={styles.optionsGrid}>
        {CONTEXT_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section4.contextFactors.includes(opt.value)}
            label={opt.label}
            onPress={() => toggleContextFactor(opt.value)}
          />
        ))}
      </View>

      <Text style={styles.questionLabel}>¿Qué necesita más ahora mismo?</Text>
      <View style={styles.optionsRow}>
        {PRIORITY_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section4.priorityNeed === opt.value}
            label={opt.label}
            onPress={() => updateSection4({ priorityNeed: opt.value })}
          />
        ))}
      </View>
    </View>
  );

  const renderSection5 = () => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>Preferencias de vínculo</Text>
      <Text style={styles.sectionSubtitle}>Cómo le gusta conectar</Text>

      <Text style={styles.questionLabel}>¿Qué tipo de planes le gustan más?</Text>
      <View style={styles.optionsRow}>
        {PLAN_PREF_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section5.planPreference === opt.value}
            label={opt.label}
            onPress={() => updateSection5({ planPreference: opt.value })}
          />
        ))}
      </View>

      <Text style={styles.questionLabel}>¿Prefiere planes espontáneos o organizados?</Text>
      <View style={styles.optionsRow}>
        {PLAN_ORG_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section5.planOrganization === opt.value}
            label={opt.label}
            onPress={() => updateSection5({ planOrganization: opt.value })}
          />
        ))}
      </View>

      <Text style={styles.questionLabel}>¿Cómo es para expresar lo que siente?</Text>
      <View style={styles.optionsRow}>
        {EMOTIONAL_STYLE_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section5.emotionalStyle === opt.value}
            label={opt.label}
            onPress={() => updateSection5({ emotionalStyle: opt.value })}
          />
        ))}
      </View>

      <Text style={styles.questionLabel}>¿Qué valora más?</Text>
      <View style={styles.optionsRow}>
        {ATTENTION_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section5.attentionValue === opt.value}
            label={opt.label}
            onPress={() => updateSection5({ attentionValue: opt.value })}
          />
        ))}
      </View>

      <Text style={styles.questionLabel}>¿Qué cosas la hacen sentir poco valorada?</Text>
      <View style={styles.optionsGrid}>
        {TRIGGER_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section5.emotionalTriggers.includes(opt.value)}
            label={opt.label}
            onPress={() => toggleTrigger(opt.value)}
          />
        ))}
      </View>
    </View>
  );

  const renderSection6 = () => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionTitle}>Conflictos y reparación</Text>
      <Text style={styles.sectionSubtitle}>Cómo se resuelven los problemas</Text>

      <Text style={styles.questionLabel}>Cuando hay un problema, ¿qué le hace bien después?</Text>
      <View style={styles.optionsRow}>
        {RESOLUTION_OPTIONS.map(opt => (
          <OptionChip
            key={opt.value}
            selected={response.section6.resolutionStyle === opt.value}
            label={opt.label}
            onPress={() => updateSection6({ resolutionStyle: opt.value })}
          />
        ))}
      </View>

      <Text style={styles.questionLabel}>¿Necesita tiempo antes de retomar la conversación?</Text>
      <View style={styles.optionsRow}>
        <OptionChip
          selected={response.section6.needsTime === true}
          label="Sí, necesita tiempo"
          onPress={() => updateSection6({ needsTime: true })}
        />
        <OptionChip
          selected={response.section6.needsTime === false}
          label="No, prefiere hablar pronto"
          onPress={() => updateSection6({ needsTime: false })}
        />
      </View>
    </View>
  );

  const renderCurrentSection = () => {
    switch (currentSection) {
      case 0: return renderSection1();
      case 1: return renderSection2();
      case 2: return renderSection3();
      case 3: return renderSection4();
      case 4: return renderSection5();
      case 5: return renderSection6();
      default: return null;
    }
  };

  return (
    <Container scrollable={false}>
      {renderProgress()}

      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {renderCurrentSection()}
      </ScrollView>

      <View style={styles.navigation}>
        <TouchableOpacity
          style={[styles.navBtn, currentSection === 0 && styles.navBtnDisabled]}
          onPress={prevSection}
          disabled={currentSection === 0}
        >
          <ChevronLeft size={24} color={currentSection === 0 ? COLORS.buttonDisabled : COLORS.white} />
          <Text style={[styles.navBtnText, currentSection === 0 && styles.navBtnTextDisabled]}>Atrás</Text>
        </TouchableOpacity>

        <Text style={styles.stepText}>{currentSection + 1} / {SECTIONS.length}</Text>

        {currentSection === SECTIONS.length - 1 ? (
          <Button
            title="Finalizar"
            onPress={handleSubmit}
            loading={loading}
            style={styles.finishBtn}
          />
        ) : (
          <TouchableOpacity style={styles.navBtn} onPress={nextSection}>
            <Text style={styles.navBtnText}>Siguiente</Text>
            <ChevronRight size={24} color={COLORS.white} />
          </TouchableOpacity>
        )}
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: SPACING.xl,
  },
  progressContainer: {
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: SPACING.sm,
  },
  progressSectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primary,
    letterSpacing: 1.5,
  },
  progressCounter: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  progressBarBg: {
    height: 4,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
  sectionContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.text,
    lineHeight: 40,
    marginBottom: SPACING.sm,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    lineHeight: 24,
    marginBottom: SPACING.xl,
  },
  optionsList: {
    gap: SPACING.md,
  },
  questionLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },
  chip: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipSelected: {
    backgroundColor: COLORS.primary + '08',
    borderColor: COLORS.primary + '40',
  },
  chipContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  chipIconContainer: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipIconContainerSelected: {
    backgroundColor: COLORS.primary + '15',
  },
  chipTextContainer: {
    flex: 1,
  },
  chipLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  chipLabelSelected: {
    color: COLORS.primary,
  },
  chipDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  chipDescSelected: {
    color: COLORS.textSecondary,
  },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircleSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  navBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  navBtnDisabled: {
    opacity: 0.3,
  },
  navBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  navBtnTextDisabled: {
    color: COLORS.textSecondary,
  },
  stepText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  finishBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xxl,
    borderRadius: RADIUS.md,
    height: 54,
    justifyContent: 'center',
  },
});

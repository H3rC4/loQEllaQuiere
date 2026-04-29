import {
  SurveyResponse,
  RelationalProfile,
  RelationalProfileTrait,
  SuggestedMessage,
  SuggestedGesture,
  DayAction,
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
  EmotionalTrigger,
  ConflictResolution,
} from '../types';

const TRAIT_LABELS: Record<string, { label: string; description: string }> = {
  afectiva_verbal: { label: 'Afectiva / Verbal', description: 'Valora las palabras y los mensajes significativos' },
  practica: { label: 'Práctica', description: 'Prefiere gestos concretos y acciones sobre palabras' },
  sensible: { label: 'Sensible', description: 'Necesita manejo cuidadoso de las emociones' },
  necesita_contencion: { label: 'Necesita Contención', description: 'Valora el apoyo emocional en momentos difíciles' },
  valora_detalle: { label: 'Valora Atención y Detalle', description: 'Se siente querida cuando prestas atención a los pequeños gestos' },
  tiempo_calidad: { label: 'Valora Tiempo de Calidad', description: 'Lo que más valora es estar presente con ella' },
  comunicacion_suave: { label: 'Prefiere Comunicación Suave', description: 'Necesita un trato gentil, especialmente en conflictos' },
  claridad_directa: { label: 'Prefiere Claridad Directa', description: 'Valora la honestidad y la comunicación clara' },
  bajo_estres: { label: 'Bajo Estrés', description: 'Actualmente está atravesando un período de estrés' },
  necesita_apoyo: { label: 'Necesita Apoyo Emocional', description: 'En este momento necesita más respaldo de su pareja' },
  disfruta_sorpresas: { label: 'Disfruta Sorpresas', description: 'Le gustan los gestos espontáneos' },
  prefiere_previsibilidad: { label: 'Prefiere Previsibilidad', description: 'Se siente más cómoda cuando las cosas están claras y planeadas' },
  necesita_mas_escucha: { label: 'Necesita Más Escucha', description: 'Siente que no la escuchan lo suficiente' },
  necesita_mas_iniciativa: { label: 'Necesita Más Iniciativa', description: 'Le gustaría que tomes más la iniciativa en la relación' },
  comunicativa: { label: 'Comunicativa', description: 'Le gusta hablar y compartir lo que siente' },
  reservada: { label: 'Reservada', description: 'Prefiere procesar las cosas internamente antes de hablarlos' },
  necesita_espacio: { label: 'Necesita Espacio', description: 'En este momento requiere más independencia y tiempo personal' },
};

function createTrait(id: string, weight: number = 1): RelationalProfileTrait {
  const info = TRAIT_LABELS[id] || { label: id, description: '' };
  return {
    id,
    label: info.label,
    description: info.description,
    weight,
  };
}

function calculateTraits(response: SurveyResponse): RelationalProfileTrait[] {
  const traits: Map<string, number> = new Map();

  const addTrait = (id: string, weight: number = 1) => {
    const current = traits.get(id) || 0;
    traits.set(id, current + weight);
  };

  const s1 = response.section1;
  const s2 = response.section2;
  const s3 = response.section3;
  const s4 = response.section4;
  const s5 = response.section5;
  const s6 = response.section6;

  if (s1.affectionWay === 'palabras') {
    addTrait('afectiva_verbal', 2);
  } else if (s1.affectionWay === 'ayuda') {
    addTrait('practica', 2);
  } else if (s1.affectionWay === 'tiempo') {
    addTrait('tiempo_calidad', 2);
  } else if (s1.affectionWay === 'contacto') {
    addTrait('afectiva_verbal', 1);
    addTrait('sensible', 1);
  }

  if (s1.messageFrequency === 'pocos') {
    addTrait('practica', 1);
    addTrait('prefiere_previsibilidad', 1);
  } else if (s1.messageFrequency === 'muchos') {
    addTrait('afectiva_verbal', 1);
  }

  if (s1.surprisePreference === 'sorpresas') {
    addTrait('disfruta_sorpresas', 2);
  } else if (s1.surprisePreference === 'consultar') {
    addTrait('prefiere_previsibilidad', 2);
  }

  if (s2.communicationStyle === 'escucha_primero') {
    addTrait('necesita_mas_escucha', 2);
  } else if (s2.communicationStyle === 'soluciones') {
    addTrait('practica', 1);
    addTrait('claridad_directa', 1);
  }

  if (s2.empathyNeed === 'empatia' || s2.empathyNeed === 'contencion') {
    addTrait('necesita_contencion', 2);
  } else if (s2.empathyNeed === 'claridad') {
    addTrait('claridad_directa', 2);
  } else if (s2.empathyNeed === 'accion') {
    addTrait('practica', 2);
  }

  if (s2.reaction === 'tiempo') {
    addTrait('comunicacion_suave', 2);
    addTrait('reservada', 1);
  }

  const states = Array.isArray(s3.currentState) ? s3.currentState : [s3.currentState];
  if (states.includes('distancia')) {
    addTrait('necesita_mas_iniciativa', 2);
    addTrait('tiempo_calidad', 1);
  }
  if (states.includes('rutina')) {
    addTrait('disfruta_sorpresas', 1);
    addTrait('necesita_mas_iniciativa', 1);
  }
  if (states.includes('discusiones')) {
    addTrait('necesita_contencion', 1);
    addTrait('comunicacion_suave', 1);
  }
  if (states.includes('falta_tiempo')) {
    addTrait('tiempo_calidad', 2);
  }
  if (states.includes('falta_atencion')) {
    addTrait('valora_detalle', 2);
    addTrait('necesita_mas_iniciativa', 1);
  }

  if (s4.contextFactors.includes('estres') || s4.contextFactors.includes('angustia') || s4.contextFactors.includes('cansancio')) {
    addTrait('bajo_estres', 2);
    addTrait('necesita_apoyo', 2);
  }
  if (s4.contextFactors.includes('sensibilidad')) {
    addTrait('sensible', 2);
    addTrait('necesita_contencion', 2);
  }
  if (s4.contextFactors.includes('trabajo') || s4.contextFactors.includes('estudio')) {
    addTrait('necesita_contencion', 1);
    addTrait('practica', 1);
  }

  if (s4.priorityNeed === 'contencion' || s4.priorityNeed === 'compania') {
    addTrait('necesita_apoyo', 2);
  } else if (s4.priorityNeed === 'espacio') {
    addTrait('necesita_espacio', 2);
  } else if (s4.priorityNeed === 'liviandad') {
    addTrait('necesita_contencion', 1);
  }

  if (s5.planPreference === 'tranquilos') {
    addTrait('prefiere_previsibilidad', 1);
  }
  if (s5.planOrganization === 'organizados') {
    addTrait('prefiere_previsibilidad', 2);
  } else if (s5.planOrganization === 'espontaneos') {
    addTrait('disfruta_sorpresas', 1);
  }
  if (s5.emotionalStyle === 'comunicativa') {
    addTrait('comunicativa', 2);
  } else if (s5.emotionalStyle === 'reservada') {
    addTrait('reservada', 2);
  }
  if (s5.attentionValue === 'recuerdos') {
    addTrait('valora_detalle', 2);
  } else if (s5.attentionValue === 'iniciativa') {
    addTrait('necesita_mas_iniciativa', 2);
  }

  const triggers = s5.emotionalTriggers || [];
  if (triggers.includes('olvidos') || triggers.includes('falta_atencion')) {
    addTrait('valora_detalle', 2);
  }
  if (triggers.includes('no_escuchar')) {
    addTrait('necesita_mas_escucha', 2);
  }
  if (triggers.includes('no_iniciativa')) {
    addTrait('necesita_mas_iniciativa', 2);
  }

  if (s6.needsTime) {
    addTrait('comunicacion_suave', 2);
  }
  if (s6.resolutionStyle === 'disculpa') {
    addTrait('comunicacion_suave', 1);
  } else if (s6.resolutionStyle === 'acciones') {
    addTrait('practica', 2);
  } else if (s6.resolutionStyle === 'tiempo') {
    addTrait('reservada', 1);
    addTrait('comunicacion_suave', 1);
  }

  const sortedTraits = Array.from(traits.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([id, weight]) => createTrait(id, Math.min(weight, 3)));

  return sortedTraits;
}

function generateSummary(response: SurveyResponse, traits: RelationalProfileTrait[]): string[] {
  const summary: string[] = [];
  const s1 = response.section1;
  const s3 = response.section3;
  const s4 = response.section4;

  const affectionWays: Record<AffectionWay, string> = {
    palabras: 'Se siente más querida cuando le dicen palabras significativas',
    tiempo: 'Lo que más la hace sentirse valorada es pasar tiempo de calidad juntos',
    ayuda: 'Valora más los gestos prácticos y las acciones concretas',
    regalos: 'Le gusta recibir detalles materiales como muestra de cariño',
    contacto: 'El contacto físico es su principal forma de recibir afecto',
  };
  summary.push(affectionWays[s1.affectionWay] || '');

  if (traits.some(t => t.id === 'necesita_apoyo' || t.id === 'bajo_estres')) {
    summary.push('En este momento está pasando por un período que requiere más apoyo emocional');
  }

  if (traits.some(t => t.id === 'practica')) {
    summary.push('Prefiere que le demuestren el cariño con acciones antes que con palabras');
  } else if (traits.some(t => t.id === 'afectiva_verbal')) {
    summary.push('Valora especialmente los mensajes y las palabras bonitas');
  }

  if (traits.some(t => t.id === 'valora_detalle')) {
    summary.push('Presta mucha atención a los pequeños gestos y detalles');
  }

  if (traits.some(t => t.id === 'comunicacion_suave')) {
    summary.push('Cuando está molesta, necesita un trato suave y tiempo para procesar');
  }

  const states = Array.isArray(s3.currentState) ? s3.currentState : [s3.currentState];
  if (states.includes('rutina')) {
    summary.push('La relación está en un momento de rutina que necesita renovación');
  } else if (states.includes('distancia')) {
    summary.push('Hay cierta distancia emocional que trabajar');
  }

  return summary.filter(Boolean);
}

function generateSuggestedMessages(response: SurveyResponse, traits: RelationalProfileTrait[]): SuggestedMessage[] {
  const messages: SuggestedMessage[] = [];
  const hasVerbal = traits.some(t => t.id === 'afectiva_verbal');
  const hasPractical = traits.some(t => t.id === 'practica');
  const hasSupport = traits.some(t => t.id === 'necesita_apoyo');
  const hasSoftComm = traits.some(t => t.id === 'comunicacion_suave');
  const hasClarity = traits.some(t => t.id === 'claridad_directa');
  const hasDetail = traits.some(t => t.id === 'valora_detalle');

  if (hasVerbal) {
    messages.push({
      id: 'msg_tierno_1',
      type: 'tierno',
      content: 'Hoy pensé en vos y quise decirte que... [tu mensaje]',
      whenToUse: 'En cualquier momento del día',
    });
    messages.push({
      id: 'msg_tierno_2',
      type: 'tierno',
      content: 'Una de las cosas que más me gusta de vos es... [tu razón]',
      whenToUse: 'Cuando quieras hacerla sentir especial',
    });
  }

  if (hasSupport) {
    messages.push({
      id: 'msg_apoyo_1',
      type: 'apoyo',
      content: 'Sé que estás pasando por mucho. Estoy acá para lo que necesites.',
      whenToUse: 'Cuando notes que está estresada o preocupada',
    });
    messages.push({
      id: 'msg_apoyo_2',
      type: 'apoyo',
      content: 'No tenés que cargar con todo sola. Estoy contigo.',
      whenToUse: 'En momentos de overwhelm',
    });
  }

  messages.push({
    id: 'msg_disculpa_1',
    type: 'disculpa',
    content: 'Siento mucho lo que pasó. No fue mi intención hurtarte.',
    whenToUse: 'Después de un problema o discusión',
  });

  if (hasSoftComm) {
    messages.push({
      id: 'msg_disculpa_2',
      type: 'disculpa',
      content: 'Cuando quieras hablar de lo que pasó, yo estoy listo/a. Sin presión.',
      whenToUse: 'Si necesita tiempo antes de conversar',
    });
  }

  messages.push({
    id: 'msg_acompañamiento_1',
    type: 'acompañamiento',
    content: '¿Querés que hablemos de algo o preferís que solo esté ahí?',
    whenToUse: 'Cuando no sabés qué necesita',
  });

  if (hasClarity) {
    messages.push({
      id: 'msg_claridad_1',
      type: 'acompañamiento',
      content: 'Te quiero decir algo importante con honestidad... [tu mensaje]',
      whenToUse: 'Para conversaciones importantes',
    });
  }

  messages.push({
    id: 'msg_reconexion_1',
    type: 'reconexión',
    content: 'Extraño nuestra conexión. ¿Te parece si dedicamos un rato a hablar sin distracciones?',
    whenToUse: 'Para retomar la intimidad emocional',
  });

  messages.push({
    id: 'msg_plan_1',
    type: 'plan',
    content: '¿Te parece si [propuesta de plan]? Me encantaría compartir ese momento con vos.',
    whenToUse: 'Para proponer algo juntos',
  });

  if (hasDetail) {
    messages.push({
      id: 'msg_atencion_1',
      type: 'atención',
      content: 'Me acordé de algo que me dijiste hace un tiempo... [referencia]',
      whenToUse: 'Para demostrar que prestás atención',
    });
  }

  if (hasPractical) {
    messages.push({
      id: 'msg_practico_1',
      type: 'tierno',
      content: 'Ya resolví lo de [asunto]. No te preocupes por eso.',
      whenToUse: 'Para demostrar que cuidás los detalles prácticos',
    });
  }

  return messages;
}

function generateSuggestedGestures(response: SurveyResponse, traits: RelationalProfileTrait[]): SuggestedGesture[] {
  const gestures: SuggestedGesture[] = [];
  const s4 = response.section4;
  const s1 = response.section1;

  const hasVerbal = traits.some(t => t.id === 'afectiva_verbal');
  const hasPractical = traits.some(t => t.id === 'practica');
  const hasTime = traits.some(t => t.id === 'tiempo_calidad');
  const hasDetail = traits.some(t => t.id === 'valora_detalle');
  const hasSurprise = traits.some(t => t.id === 'disfruta_sorpresas');
  const hasSoftComm = traits.some(t => t.id === 'comunicacion_suave');
  const needsSupport = traits.some(t => t.id === 'necesita_apoyo');
  const needsSpace = traits.some(t => t.id === 'necesita_espacio');

  if (hasVerbal) {
    gestures.push({
      id: 'gest_mensaje_1',
      type: 'mensaje',
      title: 'Escríbele a la mañana',
      description: 'Un mensaje corto al despertar让它感受到 tu primer pensamiento',
      timing: 'A la mañana',
    });
    gestures.push({
      id: 'gest_mensaje_2',
      type: 'mensaje',
      title: 'Mensaje inesperado',
      description: 'Un "estoy pensando en vos" en un momento aleatorio del día',
    });
  }

  if (hasDetail) {
    gestures.push({
      id: 'gest_pregunta_1',
      type: 'pregunta',
      title: 'Preguntale por algo específico',
      description: 'Referite a algo que te contó recientemente para demostrar que lo escuchaste',
    });
  }

  if (hasTime || needsSupport) {
    gestures.push({
      id: 'gest_salida_1',
      type: 'salida',
      title: 'Momento sin pantallas',
      description: 'Propón un momento de calidad sin celulares ni distracciones',
    });
  }

  if (hasPractical) {
    gestures.push({
      id: 'gest_ayuda_1',
      type: 'ayuda',
      title: 'Resolver algo práctico',
      description: 'Identificá algo que le moleste y resolvélo sin que lo pida',
    });
  }

  if (hasSurprise) {
    gestures.push({
      id: 'gest_nota_1',
      type: 'nota',
      title: 'Nota inesperada',
      description: 'Dejá una nota en un lugar donde la encuentre (bolsillo, libro, espejo)',
    });
  }

  if (needsSupport) {
    gestures.push({
      id: 'gest_preparar_ambiente_1',
      type: 'ayuda',
      title: 'Prepararle el ambiente',
      description: 'Bajá las luces, poné música suave, o preparale algo cálido para cuando llegue',
    });
  }

  if (needsSpace) {
    gestures.push({
      id: 'gest_propuesta_suave_1',
      type: 'propuesta',
      title: 'Propuesta suave',
      description: 'Antes de proponer algo, preguntale cómo se siente y si tiene energía',
      timing: 'Antes de planificar',
    });
  }

  if (hasSoftComm) {
    gestures.push({
      id: 'gest_esperar_1',
      type: 'propuesta',
      title: 'Dale tiempo',
      description: 'Si está molesta, no fuerces la conversación. Dejá que pase un tiempo y luego preguntá cómo está',
    });
  }

  gestures.push({
    id: 'gest_pregunta_dia_1',
    type: 'pregunta',
    title: 'Preguntale cómo fue su día',
      description: 'Preguntale específicamente por algo que sabés que le importa (reunión, proyecto, clase)',
  });

  return gestures;
}

function generateActionPlan(response: SurveyResponse, traits: RelationalProfileTrait[]): DayAction[] {
  const plan: DayAction[] = [];
  const s3 = response.section3;
  const states = Array.isArray(s3.currentState) ? s3.currentState : [s3.currentState];
  
  const hasVerbal = traits.some(t => t.id === 'afectiva_verbal');
  const hasPractical = traits.some(t => t.id === 'practica');
  const hasTime = traits.some(t => t.id === 'tiempo_calidad');
  const hasDetail = traits.some(t => t.id === 'valora_detalle');
  const hasSurprise = traits.some(t => t.id === 'disfruta_sorpresas');
  const needsSupport = traits.some(t => t.id === 'necesita_apoyo');
  const needsInitiative = traits.some(t => t.id === 'necesita_mas_iniciativa');
  const needsListening = traits.some(t => t.id === 'necesita_mas_escucha');

  if (needsSupport) {
    plan.push({ day: 1, title: 'Mensaje de apoyo', description: 'Escríbile un mensaje corto mostrando tu apoyo', tip: 'Sé específico sobre lo que sabés que está pasando' });
    plan.push({ day: 2, title: 'Pregunta cómo está', description: 'Preguntale cómo se siente y escuchala sin interrumpir', tip: 'Usá frases como "Contame más"' });
    plan.push({ day: 3, title: 'Gesto de cuidado', description: 'Preparale algo que la haga sentir cómoda (bebida, música, espacio)', tip: 'Observá qué la relaja' });
    plan.push({ day: 4, title: 'Valida sus emociones', description: 'Decile que es normal sentirse así y que vos estás ahí', tip: 'No intentes resolver, solo acompaña' });
    plan.push({ day: 5, title: 'Proponé algo suave', description: 'Suggest un plan tranquilo si ella quiere', tip: 'Dejá que ella decida' });
    return plan;
  }

  if (states.includes('distancia') || needsInitiative) {
    plan.push({ day: 1, title: 'Mensaje atento', description: 'Escríbile un mensaje personalizado mencionando algo específico de ella', tip: 'Recordá algo que te dijo recientemente' });
    plan.push({ day: 2, title: 'Preguntale por algo importante', description: 'Referite a algo que ella值ó importarle y preguntale cómo le fue', tip: 'Demostrá que prestás atención' });
    plan.push({ day: 3, title: 'Proponé un momento juntos', description: 'Propón un rato para estar sin celulares ni distracciones', tip: 'Sea en casa o salir, lo importante es la presencia' });
    plan.push({ day: 4, title: 'Gesto según sus gustos', description: 'Hacé algo que sepás que le gusta (sin que lo pida)', tip: 'Pode ser práctico, un mensaje, o un abrazo' });
    plan.push({ day: 5, title: 'Reconocés algo positivo', description: 'Decile algo que valorás o admiras de ella', tip: 'Se específico, no genérico' });
    plan.push({ day: 6, title: 'Plan juntos', description: 'Proponé hacer algo que enjoyed both doing together', tip: 'Puede ser simple como una película en casa' });
    plan.push({ day: 7, title: 'Conversa abierta', description: 'Tomen un momento para hablar de cómo se sienten en la relación', tip: 'Sean abiertos y respetuosos' });
    return plan;
  }

  if (needsListening) {
    plan.push({ day: 1, title: 'Escucha activa', description: 'Cuando hable, escuchala completa sin interrumpir', tip: 'Mantén contacto visual y asiente' });
    plan.push({ day: 2, title: 'Repetí lo que escuchaste', description: 'Parafraseá lo que ella dijo para confirmar que entendiste', tip: 'Esto la hace sentir escuchada' });
    plan.push({ day: 3, title: 'Preguntá más', description: 'Profundizá en algo que ella mencione con preguntas abiertas', tip: 'Evitar preguntas sí/no' });
    plan.push({ day: 4, title: 'Sin soluciones', description: 'Escuchala sin ofrecer soluciones ni consejos (a menos que los pida)', tip: 'A veces solo necesita desahogarse' });
    plan.push({ day: 5, title: 'Resumen empático', description: 'Al final, resumí lo que entendiste y validá su sentir', tip: 'Dice "Entiendo que te sentís..."' });
    return plan;
  }

  if (states.includes('rutina') || hasSurprise) {
    plan.push({ day: 1, title: 'Cambiá la rutina', description: 'Hacé algo diferente en el día (ruta diferente, orden diferente)', tip: 'Los pequeños cambios rompen la monotonía' });
    plan.push({ day: 2, title: 'Sorpresa pequeña', description: 'Dejá un detalle inesperado en algún lugar', tip: 'Una nota, un chocolate, algo que recuerde' });
    plan.push({ day: 3, title: 'Nueva experiencia', description: 'Proponé hacer algo que nunca hicieron juntos', tip: 'Algo simple como ir a un lugar nuevo' });
    plan.push({ day: 4, title: 'Crea una tradición', description: 'Inventen una nueva tradición o ritual para los dos', tip: 'Pode ser un desayuno especial, una canción, etc.' });
    plan.push({ day: 5, title: 'Día de aventura', description: 'Planificá una salida imprevista o una cita improvisada', tip: 'No tiene que ser costoso, sino distinto' });
    return plan;
  }

  if (hasVerbal) {
    plan.push({ day: 1, title: 'Mensajeromántico', description: 'Escríbile un mensaje bonito a la mañana', tip: 'Mencioná algo que admirás de ella' });
    plan.push({ day: 2, title: 'Carta corta', description: 'Dejá una nota con algo que quieras decirle', tip: 'Sea en papel o mensaje, lo que funcione' });
    plan.push({ day: 3, title: 'Palabras de gratitude', description: 'Agradecé algo específico que ella hace', tip: 'Sé específico sobre qué valorás' });
    plan.push({ day: 4, title: 'Mensaje de buenas noches', description: 'Escríbile algo bonito antes de dormir', tip: 'Pode incluir un "te quiero"' });
    plan.push({ day: 5, title: 'Conversa profunda', description: 'Proponé hablar de algo significativo o de你们 future', tip: 'Elige un momento tranquilo' });
    return plan;
  }

  if (hasPractical) {
    plan.push({ day: 1, title: 'Tarea sin pedir', description: 'Hacé algo que usualmente ella hace sin que lo pida', tip: 'Lavar platos, ordenar, lo que sea' });
    plan.push({ day: 2, title: 'Resolver un problema', description: 'Identificá algo que la tiene trabada y ayudala', tip: 'No esperes a que pida ayuda' });
    plan.push({ day: 3, title: ' Prepararle algo', description: 'Preparale el café, la comida, o lo que necesite', tip: 'El detalle práctico dice mucho' });
    plan.push({ day: 4, title: 'Organizar algo', description: 'Ayudala a organizar algo que la excede', tip: 'Pode ser su espacio, su agenda, etc.' });
    plan.push({ day: 5, title: 'Anticipar necesidades', description: 'Notá qué necesita antes de que lo pida', tip: 'Observá sus patrones y hábitos' });
    return plan;
  }

  plan.push({ day: 1, title: 'Hola diario', description: 'Escríbile un mensaje corto por la mañana' });
  plan.push({ day: 2, title: 'Preguntá su día', description: 'Preguntale cómo le fue y escuchá atentamente' });
  plan.push({ day: 3, title: 'Momento juntos', description: 'Dedicá tiempo de calidad sin distracciones' });
  plan.push({ day: 4, title: 'Gesto de cariño', description: 'Hacé algo que sepas que le gusta' });
  plan.push({ day: 5, title: 'Conversa abierta', description: 'Hablen de cómo se sienten' });

  return plan;
}

export function calculateRelationalProfile(response: SurveyResponse): RelationalProfile {
  const traits = calculateTraits(response);
  const summary = generateSummary(response, traits);
  const suggestedMessages = generateSuggestedMessages(response, traits);
  const suggestedGestures = generateSuggestedGestures(response, traits);
  const actionPlan = generateActionPlan(response, traits);

  return {
    traits,
    summary,
    suggestedMessages,
    suggestedGestures,
    actionPlan,
  };
}

export function getSurveyEmptyResponse(): SurveyResponse {
  return {
    section1: {
      affectionWay: 'palabras',
      messageFrequency: 'medios',
      surprisePreference: 'neutral',
      smallGestures: [],
    },
    section2: {
      reaction: 'mixto',
      communicationStyle: 'mixto',
      listeningPreference: 'ambas',
      messageTypePreference: 'tierno',
      empathyNeed: 'empatia',
    },
    section3: {
      currentState: ['bien'],
      goal: '',
      needs: [],
    },
    section4: {
      contextFactors: [],
      currentMood: 'neutral',
      priorityNeed: 'contencion',
    },
    section5: {
      planPreference: 'tranquilos',
      planOrganization: 'organizados',
      emotionalStyle: 'comunicativa',
      attentionValue: 'recuerdos',
      emotionalTriggers: [],
    },
    section6: {
      resolutionStyle: 'conversacion',
      needsTime: false,
      repeatingMistakes: [],
      thingsToAvoid: [],
    },
  };
}

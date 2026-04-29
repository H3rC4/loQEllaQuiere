import { PartnerProfile, Suggestion } from '../types';

export const getDailySuggestion = (profile: PartnerProfile): Suggestion => {
  const suggestions: Suggestion[] = [];
  const traits = profile.relationalProfile?.traits.map(t => t.id) || [];

  // Traits-based suggestions
  if (traits.includes('afectiva_verbal')) {
    suggestions.push({
      id: 'v1',
      type: 'mensaje',
      title: 'Nota de voz corta',
      description: `Mandale un audio de 10 segundos diciéndole algo que te gusta de ella. Escuchar tu voz la hará sentir muy querida.`,
      icon: 'mic',
    });
    suggestions.push({
      id: 'v2',
      type: 'mensaje',
      title: 'Cumplido inesperado',
      description: `Decile algo lindo sobre su inteligencia o su forma de resolver problemas, no solo sobre su físico.`,
      icon: 'message-square',
    });
  }

  if (traits.includes('practica')) {
    suggestions.push({
      id: 'p1',
      type: 'apoyo',
      title: 'Encargate de una tarea',
      description: `Hacé algo que ella suela hacer (lavar platos, sacar basura, ordenar algo) sin que te lo pida.`,
      icon: 'check-circle',
    });
    suggestions.push({
      id: 'p2',
      type: 'apoyo',
      title: 'Llevale algo que necesite',
      description: `¿Se quedó sin café? ¿Necesita algo de la farmacia? Sorprendela trayéndoselo.`,
      icon: 'shopping-bag',
    });
  }

  if (traits.includes('tiempo_calidad')) {
    suggestions.push({
      id: 't1',
      type: 'salida',
      title: 'Caminata de 15 minutos',
      description: `Propone dar una vuelta a la manzana después de comer, solo para charlar sin celulares.`,
      icon: 'map',
    });
    suggestions.push({
      id: 't2',
      type: 'salida',
      title: 'Cena sin pantallas',
      description: `Hoy dejen los celulares en otra habitación durante la cena. Foco 100% en ella.`,
      icon: 'smartphone',
    });
  }

  if (traits.includes('valora_detalle')) {
    suggestions.push({
      id: 'd1',
      type: 'gesto',
      title: 'Su golosina favorita',
      description: `Comprale ese chocolate o dulce que tanto le gusta y dáselo sin motivo especial.`,
      icon: 'gift',
    });
    suggestions.push({
      id: 'd2',
      type: 'gesto',
      title: 'Recordatorio de algo que dijo',
      description: `Menciona algo que ella te contó hace días. Le encantará saber que la escuchás con atención.`,
      icon: 'clipboard',
    });
  }

  if (traits.includes('bajo_estres')) {
    suggestions.push({
      id: 's1',
      type: 'apoyo',
      title: 'Espacio de desahogo',
      description: `Sentate con ella y preguntale: "¿Cómo te sentís hoy?". Solo escuchá, no intentes resolver nada.`,
      icon: 'heart',
    });
    suggestions.push({
      id: 's2',
      type: 'apoyo',
      title: 'Prepará el ambiente',
      description: `Poné música tranquila o bajá las luces cuando ella llegue. Creá un refugio para su estrés.`,
      icon: 'music',
    });
  }

  if (traits.includes('disfruta_sorpresas')) {
    suggestions.push({
      id: 'su1',
      type: 'salida',
      title: 'Plan sorpresa',
      description: `No le preguntes qué quiere hacer. Decile: "Hoy a las 20:00 estate lista, yo me encargo de todo".`,
      icon: 'sparkles',
    });
  }

  if (traits.includes('necesita_mas_iniciativa')) {
    suggestions.push({
      id: 'i1',
      type: 'gesto',
      title: 'Tomá la decisión',
      description: `Hoy decidí vos qué se cena o qué película ver. Ella valorará que tomes el mando.`,
      icon: 'zap',
    });
  }

  // Default suggestions if list is empty or to add variety
  suggestions.push({
    id: 'def1',
    type: 'mensaje',
    title: 'Mensaje de "buen provecho"',
    description: `Mandale un mensaje cerca de su hora de almuerzo deseándole que disfrute su comida.`,
    icon: 'coffee',
  });

  // Randomly pick one for the day
  const randomIndex = Math.floor(Math.random() * suggestions.length);
  return suggestions[randomIndex];
};

export const getSuggestedMessage = (profile: PartnerProfile): string => {
  const messages = [
    `Hola ${profile.name}, solo quería decirte que estaba pensando en ti y me saqué una sonrisa. Te quiero.`,
    `¡Buen día ${profile.name}! Espero que hoy todo te salga increíble. Aquí estoy para lo que necesites.`,
    `¿Cómo vas con tu día? Te extraño un poquito.`,
    `Eres increíble, ${profile.name}. Gracias por estar en mi vida.`,
  ];

  if (profile.isStressed) {
    messages.push(`Sé que estás con muchas cosas, ${profile.name}. Respira profundo, tú puedes con todo y yo estoy aquí para apoyarte.`);
    messages.push(`¿Te traigo algo rico cuando vuelva? Te mereces un mimo.`);
  }

  const randomIndex = Math.floor(Math.random() * messages.length);
  return messages[randomIndex];
};

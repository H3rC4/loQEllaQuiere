import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Container } from '../../components/Container';
import { Card } from '../../components/Card';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../constants/theme';
import { storage } from '../../services/storage';
import { PartnerProfile, Suggestion } from '../../types';
import { MessageSquare, Heart, Gift, Coffee, Sparkles, AlertCircle } from 'lucide-react-native';

const CATEGORIES = [
  { id: 'all', label: 'Todas', icon: Sparkles },
  { id: 'mensaje', label: 'Mensajes', icon: MessageSquare },
  { id: 'gesto', label: 'Gestos', icon: Heart },
  { id: 'regalo', label: 'Regalos', icon: Gift },
  { id: 'salida', label: 'Salidas', icon: Coffee },
  { id: 'apoyo', label: 'Apoyo', icon: AlertCircle },
];

export default function SuggestionsScreen() {
  const [profile, setProfile] = useState<PartnerProfile | null>(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);

  const generateSuggestions = (prof: PartnerProfile) => {
    const list: Suggestion[] = [];

    // Messages
    if (prof.loveLanguages.includes('palabras lindas')) {
      list.push({
        id: 'm1',
        type: 'mensaje',
        title: 'Escríbele una carta corta',
        description: `No tiene que ser larga. Solo dile tres cosas que admiras de ella hoy.`,
        icon: 'message-square',
      });
      list.push({
        id: 'm2',
        type: 'mensaje',
        title: 'Mensaje de "buen provecho"',
        description: `Envíale un mensaje cerca de su hora de almuerzo deseándole que disfrute su comida.`,
        icon: 'message-square',
      });
    }

    // Gestures
    if (prof.loveLanguages.includes('contacto físico')) {
      list.push({
        id: 'g1',
        type: 'gesto',
        title: 'Un abrazo de 20 segundos',
        description: `Los abrazos largos liberan oxitocina. Hazlo apenas la veas hoy.`,
        icon: 'heart',
      });
    }
    
    if (prof.loveLanguages.includes('ayuda práctica')) {
      list.push({
        id: 'g2',
        type: 'gesto',
        title: 'Haz una tarea que ella detesta',
        description: `¿Lavar los platos? ¿Sacar la basura? Sorpréndela haciéndolo tú sin que lo pida.`,
        icon: 'heart',
      });
    }

    // Support
    if (prof.isStressed) {
      list.push({
        id: 's1',
        type: 'apoyo',
        title: 'Espacio de desahogo',
        description: `Siéntate con ella, pregúntale cómo se siente y solo escucha. No intentes resolver sus problemas, solo valida sus emociones.`,
        icon: 'alert-circle',
      });
      list.push({
        id: 's2',
        type: 'apoyo',
        title: 'Prepara el ambiente',
        description: `Pon música tranquila, baja las luces o prepara su bebida favorita para cuando llegue.`,
        icon: 'alert-circle',
      });
    }

    // Gifts
    if (prof.budget !== 'gratis') {
      list.push({
        id: 'r1',
        type: 'regalo',
        title: 'Su golosina favorita',
        description: `Un detalle pequeño (como un chocolate) demuestra que estabas pensando en ella.`,
        icon: 'gift',
      });
    }
    
    if (prof.favoriteColors.length > 0) {
      list.push({
        id: 'r2',
        type: 'regalo',
        title: 'Algo de color ' + prof.favoriteColors[0],
        description: `Busca un detalle pequeño en su color favorito. Le encantará que lo hayas recordado.`,
        icon: 'gift',
      });
    }

    // Outings
    if (prof.loveLanguages.includes('tiempo de calidad')) {
      list.push({
        id: 'o1',
        type: 'salida',
        title: 'Caminata sin celulares',
        description: `Propón una vuelta a la manzana o al parque más cercano. El objetivo es conversar.`,
        icon: 'coffee',
      });
      list.push({
        id: 'o2',
        type: 'salida',
        title: 'Picnic improvisado',
        description: `Incluso en el living de casa. Una manta, algo rico y buena charla.`,
        icon: 'coffee',
      });
    }

    setSuggestions(list);
  };

  useFocusEffect(
    useCallback(() => {
      const loadProfile = async () => {
        const prof = await storage.getProfile();
        if (prof) {
          setProfile(prof);
          generateSuggestions(prof);
        }
      };
      loadProfile();
    }, [])
  );

  const filteredSuggestions = activeCategory === 'all' 
    ? suggestions 
    : suggestions.filter(s => s.type === activeCategory);

  const renderIcon = (type: string) => {
    switch (type) {
      case 'mensaje': return <MessageSquare size={24} color={COLORS.primary} />;
      case 'gesto': return <Heart size={24} color={COLORS.secondary} />;
      case 'regalo': return <Gift size={24} color={COLORS.accent} />;
      case 'salida': return <Coffee size={24} color={COLORS.info} />;
      case 'apoyo': return <AlertCircle size={24} color={COLORS.warning} />;
      default: return <Sparkles size={24} color={COLORS.primary} />;
    }
  };

  return (
    <Container scrollable={false}>
      <View style={styles.categoryContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          {CATEGORIES.map((cat) => {
            const IconComp = cat.icon;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[styles.categoryBtn, activeCategory === cat.id && styles.categoryBtnActive]}
                onPress={() => setActiveCategory(cat.id)}
              >
                <IconComp size={16} color={activeCategory === cat.id ? COLORS.white : COLORS.textSecondary} />
                <Text style={[styles.categoryBtnText, activeCategory === cat.id && styles.categoryBtnTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filteredSuggestions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Card style={styles.suggestionCard}>
            <View style={styles.cardHeader}>
              <View style={styles.iconWrapper}>{renderIcon(item.type)}</View>
              <View style={styles.headerInfo}>
                <Text style={styles.typeLabel}>{item.type}</Text>
                <Text style={styles.suggestionTitle}>{item.title}</Text>
              </View>
            </View>
            <Text style={styles.suggestionDescription}>{item.description}</Text>
            <TouchableOpacity style={styles.actionBtn}>
              <Text style={styles.actionBtnText}>Lo haré hoy</Text>
            </TouchableOpacity>
          </Card>
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Sparkles size={64} color={COLORS.border} />
            <Text style={styles.emptyStateText}>No hay sugerencias por ahora</Text>
            <Text style={styles.emptyStateSub}>Actualiza su perfil o añade notas para generar más ideas</Text>
          </View>
        }
      />
    </Container>
  );
}

const styles = StyleSheet.create({
  categoryContainer: {
    marginBottom: SPACING.md,
  },
  categoryScroll: {
    paddingVertical: SPACING.xs,
    gap: 8,
  },
  categoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryBtnText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  categoryBtnTextActive: {
    color: COLORS.white,
  },
  listContent: {
    paddingBottom: SPACING.xl,
  },
  suggestionCard: {
    marginBottom: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: SPACING.sm,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.cardLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerInfo: {
    flex: 1,
  },
  typeLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  suggestionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  suggestionDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  actionBtn: {
    backgroundColor: COLORS.primary + '15',
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  actionBtnText: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
    marginTop: 16,
  },
  emptyStateSub: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});

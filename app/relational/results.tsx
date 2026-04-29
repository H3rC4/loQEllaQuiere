import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Container } from '../../components/Container';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { COLORS, SPACING, RADIUS } from '../../constants/theme';
import { storage } from '../../services/storage';
import { PartnerProfile } from '../../types';
import { Heart, MessageCircle, Calendar, ArrowRight, Sparkles, ChevronRight, Lightbulb, Check } from 'lucide-react-native';

export default function RelationalResultsScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<PartnerProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'resumen' | 'mensajes' | 'gestos'>('resumen');

  useFocusEffect(
    useCallback(() => {
      const loadProfile = async () => {
        const data = await storage.getProfile();
        if (data) {
          setProfile(data);
        }
      };
      loadProfile();
    }, [])
  );

  if (!profile?.relationalProfile) {
    return (
      <Container contentContainerStyle={styles.emptyContainer}>
        <Sparkles size={64} color={COLORS.textSecondary} />
        <Text style={styles.emptyTitle}>No hay perfil generado</Text>
        <Text style={styles.emptySubtitle}>Completá el cuestionario para ver el perfil emocional de tu pareja</Text>
        <Button
          title="Hacer Cuestionario"
          onPress={() => router.push('/relational/survey')}
          style={styles.emptyBtn}
        />
      </Container>
    );
  }

  const { relationalProfile } = profile;

  const renderTabs = () => (
    <View style={styles.tabs}>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'resumen' && styles.tabActive]}
        onPress={() => setActiveTab('resumen')}
      >
        <Text style={[styles.tabText, activeTab === 'resumen' && styles.tabTextActive]}>Perfil</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'mensajes' && styles.tabActive]}
        onPress={() => setActiveTab('mensajes')}
      >
        <Text style={[styles.tabText, activeTab === 'mensajes' && styles.tabTextActive]}>Mensajes</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.tab, activeTab === 'gestos' && styles.tabActive]}
        onPress={() => setActiveTab('gestos')}
      >
        <Text style={[styles.tabText, activeTab === 'gestos' && styles.tabTextActive]}>Gestos</Text>
      </TouchableOpacity>
    </View>
  );

  const renderResumen = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      <Card title="Traits del perfil" style={styles.traitsCard}>
        <View style={styles.traitsGrid}>
          {relationalProfile.traits.map((trait, index) => (
            <View key={trait.id} style={styles.traitBadge}>
              <Text style={styles.traitLabel}>{trait.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card title="Resumen del perfil" style={styles.summaryCard}>
        {relationalProfile.summary.map((item, index) => (
          <View key={index} style={styles.summaryItem}>
            <View style={styles.summaryBullet} />
            <Text style={styles.summaryText}>{item}</Text>
          </View>
        ))}
      </Card>

      <TouchableOpacity
        style={styles.actionCard}
        onPress={() => router.push('/relational/plan')}
      >
        <View style={styles.actionCardContent}>
          <Calendar size={28} color={COLORS.primary} />
          <View style={styles.actionCardText}>
            <Text style={styles.actionCardTitle}>Plan de Acción</Text>
            <Text style={styles.actionCardSub}>Ver acciones para mejorar la relación</Text>
          </View>
          <ChevronRight size={24} color={COLORS.textSecondary} />
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.actionCard}
        onPress={() => router.push('/relational/survey')}
      >
        <View style={styles.actionCardContent}>
          <Sparkles size={28} color={COLORS.secondary} />
          <View style={styles.actionCardText}>
            <Text style={styles.actionCardTitle}>Actualizar Perfil</Text>
            <Text style={styles.actionCardSub}>Volver a hacer el cuestionario</Text>
          </View>
          <ChevronRight size={24} color={COLORS.textSecondary} />
        </View>
      </TouchableOpacity>

      <Button
        title="Ir al Inicio"
        onPress={() => router.replace('(tabs)')}
        style={styles.homeBtn}
      />
    </ScrollView>
  );

  const renderMensajes = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {relationalProfile.suggestedMessages.map((msg) => (
        <Card key={msg.id} style={styles.messageCard}>
          <View style={styles.messageTypeBadge}>
            <Text style={styles.messageTypeText}>{msg.type}</Text>
          </View>
          <Text style={styles.messageContent}>{msg.content}</Text>
          <Text style={styles.messageWhen}>Cuándo usarlo: {msg.whenToUse}</Text>
        </Card>
      ))}
    </ScrollView>
  );

  const renderGestos = () => (
    <ScrollView style={styles.tabContent} showsVerticalScrollIndicator={false}>
      {relationalProfile.suggestedGestures.map((gesture) => (
        <Card key={gesture.id} style={styles.gestureCard}>
          <View style={styles.gestureHeader}>
            <View style={styles.gestureIcon}>
              <MessageCircle size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.gestureTitle}>{gesture.title}</Text>
          </View>
          <Text style={styles.gestureDesc}>{gesture.description}</Text>
          {gesture.timing && (
            <Text style={styles.gestureTiming}>Timing: {gesture.timing}</Text>
          )}
        </Card>
      ))}
    </ScrollView>
  );

  return (
    <Container contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Perfil Emocional</Text>
        <Text style={styles.headerSubtitle}>Conociendo cómo funciona tu pareja</Text>
      </View>

      {renderTabs()}

      {activeTab === 'resumen' && renderResumen()}
      {activeTab === 'mensajes' && renderMensajes()}
      {activeTab === 'gestos' && renderGestos()}
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: SPACING.xl,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: SPACING.lg,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  emptyBtn: {
    paddingHorizontal: SPACING.xl,
  },
  homeBtn: {
    marginTop: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: 4,
    marginBottom: SPACING.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    alignItems: 'center',
    borderRadius: RADIUS.md,
  },
  tabActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  tabContent: {
    flex: 1,
  },
  traitsCard: {
    marginBottom: SPACING.md,
  },
  traitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  traitBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  traitLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.white,
  },
  summaryCard: {
    marginBottom: SPACING.md,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  summaryBullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginTop: 6,
  },
  summaryText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  actionCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  actionCardText: {
    flex: 1,
  },
  actionCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  actionCardSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  messageCard: {
    marginBottom: SPACING.md,
  },
  messageTypeBadge: {
    backgroundColor: COLORS.secondary,
    alignSelf: 'flex-start',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  messageTypeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.white,
    textTransform: 'uppercase',
  },
  messageContent: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  messageWhen: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  gestureCard: {
    marginBottom: SPACING.md,
  },
  gestureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  gestureIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gestureTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  gestureDesc: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  gestureTiming: {
    fontSize: 12,
    color: COLORS.primary,
    marginTop: SPACING.sm,
    fontStyle: 'italic',
  },
});

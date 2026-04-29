import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Container } from '../../components/Container';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { COLORS, SPACING, RADIUS } from '../../constants/theme';
import { storage } from '../../services/storage';
import { PartnerProfile, DayAction } from '../../types';
import { CheckCircle2, Circle, ChevronLeft, Calendar, Target, Lightbulb, ArrowRight } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function ActionPlanScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<PartnerProfile | null>(null);
  const [completedDays, setCompletedDays] = useState<Set<number>>(new Set());
  const [showAllDays, setShowAllDays] = useState(false);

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

  const toggleDay = (day: number) => {
    const newCompleted = new Set(completedDays);
    if (newCompleted.has(day)) {
      newCompleted.delete(day);
    } else {
      newCompleted.add(day);
    }
    setCompletedDays(newCompleted);
  };

  if (!profile?.relationalProfile?.actionPlan) {
    return (
      <Container contentContainerStyle={styles.emptyContainer}>
        <Target size={64} color={COLORS.textSecondary} />
        <Text style={styles.emptyTitle}>No hay plan disponible</Text>
        <Text style={styles.emptySubtitle}>Completá el cuestionario para generar un plan de acción personalizado</Text>
        <Button
          title="Hacer Cuestionario"
          onPress={() => router.push('/relational/survey')}
          style={styles.emptyBtn}
        />
      </Container>
    );
  }

  const { actionPlan } = profile.relationalProfile;
  const visiblePlan = showAllDays ? actionPlan : actionPlan.slice(0, 5);
  const progress = Math.round((completedDays.size / actionPlan.length) * 100);

  return (
    <Container contentContainerStyle={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <ChevronLeft size={20} color={COLORS.white} />
        <Text style={styles.backText}>Volver</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <Calendar size={32} color={COLORS.primary} />
        <Text style={styles.headerTitle}>Plan de Reconexión</Text>
        <Text style={styles.headerSubtitle}>
          Acciones diarias para mejorar la relación
        </Text>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressText}>{progress}% completado</Text>
      </View>

      <ScrollView style={styles.planList} showsVerticalScrollIndicator={false}>
        {visiblePlan.map((action, index) => {
          const isCompleted = completedDays.has(action.day);
          return (
            <TouchableOpacity
              key={action.day}
              style={[styles.dayCard, isCompleted && styles.dayCardCompleted]}
              onPress={() => toggleDay(action.day)}
              activeOpacity={0.7}
            >
              <View style={styles.dayHeader}>
                <View style={[styles.dayBadge, isCompleted && styles.dayBadgeCompleted]}>
                  {isCompleted ? (
                    <CheckCircle2 size={20} color={COLORS.white} />
                  ) : (
                    <Text style={styles.dayNumber}>{action.day}</Text>
                  )}
                </View>
                <View style={styles.dayContent}>
                  <Text style={[styles.dayTitle, isCompleted && styles.dayTitleCompleted]}>
                    {action.title}
                  </Text>
                  <Text style={styles.dayDesc}>{action.description}</Text>
                  {action.tip && (
                    <View style={styles.tipContainer}>
                      <Lightbulb size={14} color={COLORS.warning} />
                      <Text style={styles.tipText}>{action.tip}</Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        {actionPlan.length > 5 && !showAllDays && (
          <TouchableOpacity
            style={styles.showMoreBtn}
            onPress={() => setShowAllDays(true)}
          >
            <Text style={styles.showMoreText}>Ver todos los días ({actionPlan.length})</Text>
            <ArrowRight size={20} color={COLORS.primary} />
          </TouchableOpacity>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Completed {completedDays.size} of {actionPlan.length} actions
        </Text>
        <Button
          title="Ver Recomendaciones"
          onPress={() => router.push('/relational/results')}
          style={styles.footerBtn}
        />
      </View>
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
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    alignSelf: 'flex-start',
    marginBottom: SPACING.sm,
  },
  backText: {
    fontSize: 14,
    color: COLORS.white,
    fontWeight: '600',
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: SPACING.sm,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },
  progressContainer: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  progressBar: {
    height: 8,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
  },
  progressText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
  planList: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
  },
  dayCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dayCardCompleted: {
    backgroundColor: 'rgba(120, 172, 93, 0.15)',
    borderColor: COLORS.primary,
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  dayBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.cardLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayBadgeCompleted: {
    backgroundColor: COLORS.primary,
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  dayContent: {
    flex: 1,
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 4,
  },
  dayTitleCompleted: {
    textDecorationLine: 'line-through',
    color: COLORS.textSecondary,
  },
  dayDesc: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  tipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.sm,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    alignSelf: 'flex-start',
  },
  tipText: {
    fontSize: 12,
    color: COLORS.warning,
    fontStyle: 'italic',
  },
  showMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    marginTop: SPACING.sm,
  },
  showMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  footerBtn: {
    marginBottom: SPACING.sm,
  },
});

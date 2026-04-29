import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share, Alert, Image, ScrollView, Platform, Linking } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Container } from '../../components/Container';
import { Card } from '../../components/Card';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../constants/theme';
import { storage } from '../../services/storage';
import { PartnerProfile, QuickNote, Reminder, Suggestion, CompletedChallenge } from '../../types';
import { getDailySuggestion, getSuggestedMessage } from '../../utils/suggestions';
import { Sparkles, MessageSquare, Calendar, ClipboardList, Send, Copy, Heart, Lightbulb, Gift, CheckCircle2, Settings, HeartHandshake, PartyPopper, Bell, ChevronRight, User } from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';

export default function HomeScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<PartnerProfile | null>(null);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [suggestedMsg, setSuggestedMsg] = useState<string>('');
  const [todayChallenge, setTodayChallenge] = useState<CompletedChallenge | null>(null);

  const loadData = useCallback(async () => {
    try {
      const profileData = await storage.getProfile();
      if (profileData) {
        setProfile(profileData);
        setSuggestion(getDailySuggestion(profileData));
        setSuggestedMsg(getSuggestedMessage(profileData));
      }
      const completed = await storage.getCompletedChallenges();
      const today = new Date().toDateString();
      const todayCompleted = completed.find(c => new Date(c.date).toDateString() === today);
      setTodayChallenge(todayCompleted || null);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleCopyMessage = async () => {
    await Clipboard.setStringAsync(suggestedMsg);
    Alert.alert('Copiado', 'Mensaje copiado al portapapeles');
  };

  const handleShareWhatsApp = () => {
    const url = `whatsapp://send?text=${encodeURIComponent(suggestedMsg)}`;
    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Alert.alert('Error', 'WhatsApp no está instalado');
      }
    });
  };

  const handleMarkDone = async () => {
    const challenge: CompletedChallenge = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      title: suggestion?.title || suggestedMsg,
    };
    await storage.saveCompletedChallenge(challenge);
    setTodayChallenge(challenge);
    Alert.alert('🎉 ¡Bien hecho!', 'El fuego de Cibernícola está contento. Ella va a notar tu esfuerzo.');
  };

  if (!profile) return null;

  return (
    <Container safe={false} scrollable={true} style={styles.container}>
      {/* Custom Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.userAvatar}>
            <User size={20} color={COLORS.primary} />
          </View>
          <Text style={styles.brandTitle}>LO QUE ELLA QUIERE</Text>
        </View>
        <TouchableOpacity style={styles.notifBtn}>
          <Bell size={22} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Greeting & Partner Section */}
        <View style={styles.greetingSection}>
          <View>
            <Text style={styles.greetingTitle}>Hola, Humano</Text>
            <Text style={styles.greetingSub}>Hoy es un gran día para sorprenderla.</Text>
          </View>
          <View style={styles.partnerPhotoContainer}>
            {profile.photoUri ? (
              <Image source={{ uri: profile.photoUri }} style={styles.partnerPhoto} />
            ) : (
              <View style={[styles.partnerPhoto, styles.partnerPhotoPlaceholder]}>
                <Heart size={32} color={COLORS.primary} fill={COLORS.primary} opacity={0.2} />
              </View>
            )}
          </View>
        </View>

        {/* Challenge Section */}
        <View style={styles.challengeSection}>
          <Card style={styles.challengeCard}>
            <View style={styles.challengeHeader}>
              <View style={styles.challengeBadge}>
                <Text style={styles.challengeBadgeText}>RETO DEL DÍA</Text>
              </View>
              <Text style={styles.pointsText}>Puntos: +50</Text>
            </View>
            
            <Text style={styles.challengeTitle}>{suggestion?.title || 'Escucha Atenta'}</Text>
            <Text style={styles.challengeDesc}>
              {suggestion?.description || 'Pregúntale sobre su día y escucha sin ofrecer soluciones inmediatas.'}
            </Text>
            
            {todayChallenge ? (
              <View style={styles.completedBadge}>
                <PartyPopper size={20} color={COLORS.primary} />
                <Text style={styles.completedText}>¡COMPLETADO!</Text>
              </View>
            ) : (
              <TouchableOpacity style={styles.challengeBtn} onPress={handleMarkDone}>
                <CheckCircle2 size={20} color={COLORS.black} />
                <Text style={styles.challengeBtnText}>¡Ya lo hice!</Text>
              </TouchableOpacity>
            )}
          </Card>
        </View>

        {/* Suggested Message Section */}
        <View style={styles.messageSection}>
          <View style={styles.sectionHeaderSmall}>
            <Sparkles size={16} color={COLORS.primary} fill={COLORS.primary} />
            <Text style={styles.sectionHeaderSmallText}>MENSAJE SUGERIDO</Text>
          </View>
          
          <View style={styles.messageCard}>
            <Text style={styles.messageText}>
              "{suggestedMsg}"
            </Text>
          </View>

          <View style={styles.messageActions}>
            <TouchableOpacity style={styles.messageActionBtn} onPress={handleCopyMessage}>
              <Copy size={18} color={COLORS.text} />
              <Text style={styles.messageActionBtnText}>Copiar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.messageActionBtn, styles.whatsappBtn]} onPress={handleShareWhatsApp}>
              <Send size={18} color={COLORS.white} />
              <Text style={[styles.messageActionBtnText, { color: COLORS.white }]}>WhatsApp</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Tool Grid */}
        <View style={styles.toolGridSection}>
          <Text style={styles.toolGridTitle}>TU CAJA DE HERRAMIENTAS</Text>
          <View style={styles.grid}>
            <ToolBtn 
              icon={<HeartHandshake color={COLORS.secondary} size={28} />} 
              label="Perfil Emocional" 
              onPress={() => router.push('/relational/results')} 
            />
            <ToolBtn 
              icon={<Lightbulb color={COLORS.primary} size={28} />} 
              label="Consejos" 
              onPress={() => router.push('/suggestions')} 
            />
            <ToolBtn 
              icon={<Gift color={COLORS.primary} size={28} />} 
              label="Detalles" 
              onPress={() => router.push('/wishlist')} 
            />
            <ToolBtn 
              icon={<Heart color={COLORS.primary} size={28} />} 
              label="Hacerla Feliz" 
              onPress={() => router.push('/suggestions')} 
            />
          </View>
          
          <TouchableOpacity style={styles.wideToolBtn} onPress={() => router.push('/reminders')}>
            <View style={styles.wideToolLeft}>
              <Calendar color={COLORS.primary} size={24} />
              <Text style={styles.wideToolText}>Rutina Diaria de Conexión</Text>
            </View>
            <ChevronRight size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Container>
  );
}

function ToolBtn({ icon, label, onPress }: { icon: any, label: string, onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.gridItem} onPress={onPress}>
      <Card style={styles.toolCard}>
        <View style={styles.toolIconContainer}>
          {icon}
        </View>
        <Text style={styles.toolLabel}>{label}</Text>
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: '#0a0a0b',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary + '40',
  },
  brandTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.primary,
    letterSpacing: 2,
  },
  notifBtn: {
    padding: 4,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: 100,
  },
  greetingSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  greetingTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  greetingSub: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  partnerPhotoContainer: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.md,
    transform: [{ rotate: '3deg' }],
    borderWidth: 2,
    borderColor: COLORS.primary,
    overflow: 'hidden',
    backgroundColor: COLORS.card,
  },
  partnerPhoto: {
    width: '100%',
    height: '100%',
  },
  partnerPhotoPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  challengeSection: {
    marginBottom: SPACING.xl,
  },
  challengeCard: {
    padding: SPACING.lg,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.primary + '10',
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  challengeBadge: {
    backgroundColor: COLORS.primary + '15',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  challengeBadgeText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  pointsText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  challengeTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  challengeDesc: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: SPACING.xl,
  },
  challengeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
  },
  challengeBtnText: {
    color: COLORS.black,
    fontWeight: 'bold',
    fontSize: 16,
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary + '10',
    paddingVertical: 14,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  completedText: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 1,
  },
  messageSection: {
    marginBottom: SPACING.xl,
  },
  sectionHeaderSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.md,
  },
  sectionHeaderSmallText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.primary,
    letterSpacing: 1.5,
  },
  messageCard: {
    backgroundColor: COLORS.card,
    padding: SPACING.lg,
    borderRadius: RADIUS.md,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary + '40',
    marginBottom: SPACING.md,
  },
  messageText: {
    fontSize: 16,
    color: COLORS.text,
    fontStyle: 'italic',
    lineHeight: 24,
  },
  messageActions: {
    flexDirection: 'row',
    gap: 12,
  },
  messageActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  whatsappBtn: {
    backgroundColor: '#25D36620',
    borderColor: '#25D36640',
  },
  messageActionBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  toolGridSection: {
    marginTop: SPACING.md,
  },
  toolGridTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
    letterSpacing: 1.5,
    marginBottom: SPACING.md,
    opacity: 0.6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  gridItem: {
    width: '48%',
  },
  toolCard: {
    padding: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    height: 120,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
  },
  toolIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  toolLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
  },
  wideToolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.primary + '05',
  },
  wideToolLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  wideToolText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
});

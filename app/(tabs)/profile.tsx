import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Alert, Switch, TouchableOpacity, Image, ScrollView, Platform } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Container } from '../../components/Container';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { COLORS, SPACING, RADIUS } from '../../constants/theme';
import { storage } from '../../services/storage';
import { PartnerProfile, RelationshipType, BudgetLevel, LoveLanguage } from '../../types';
import { User, LogOut, Heart, Sparkles, Camera, Edit2, Calendar, Cake, Settings, ChevronRight, Bell, Shield, Mail } from 'lucide-react-native';

export default function ProfileScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<PartnerProfile | null>(null);

  const loadProfile = useCallback(async () => {
    const data = await storage.getProfile();
    if (data) setProfile(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [loadProfile])
  );

  const pickImage = async () => {
    if (!profile) return;
    
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso denegado', 'Necesitamos permiso para acceder a tu galería.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      const updatedProfile = { ...profile, photoUri: result.assets[0].uri };
      setProfile(updatedProfile);
      await storage.saveProfile(updatedProfile);
    }
  };

  const handleUpdate = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      await storage.saveProfile(profile);
      Alert.alert('Éxito', 'Perfil actualizado correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro? Se borrarán todos los datos guardados en este dispositivo.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Borrar todo', 
          style: 'destructive',
          onPress: async () => {
            await storage.clearAll();
            router.replace('/onboarding');
          }
        }
      ]
    );
  };

  if (!profile) return null;

  return (
    <Container safe={false} scrollable={true} style={styles.container}>
      {/* Custom Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.userAvatarSmall}>
            <User size={18} color={COLORS.primary} />
          </View>
          <Text style={styles.brandTitle}>LO QUE ELLA QUIERE</Text>
        </View>
        <TouchableOpacity style={styles.notifBtn}>
          <Bell size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.avatarContainer}>
            <TouchableOpacity style={styles.avatar} onPress={pickImage}>
              {profile.photoUri ? (
                <Image source={{ uri: profile.photoUri }} style={styles.avatarPhoto} />
              ) : (
                <User size={50} color={COLORS.primary} />
              )}
              <View style={styles.editBadge}>
                <Edit2 size={16} color={COLORS.black} />
              </View>
            </TouchableOpacity>
          </View>
          <Text style={styles.profileName}>{profile.name}</Text>
          <View style={styles.memberBadge}>
            <Text style={styles.memberBadgeText}>MIEMBRO PREMIUM</Text>
          </View>
        </View>

        {/* Bento Grid Details */}
        <View style={styles.bentoGrid}>
          <Card style={[styles.bentoCard, styles.fullWidth]}>
            <Text style={styles.bentoLabel}>NOMBRE DE TU PAREJA</Text>
            <Text style={styles.bentoValue}>{profile.name}</Text>
          </Card>
          
          <Card style={styles.bentoCard}>
            <Text style={styles.bentoLabel}>ESTADO</Text>
            <View style={styles.rowCenter}>
              <Heart size={16} color={COLORS.primary} fill={COLORS.primary} />
              <Text style={styles.bentoValueSmall}>{profile.relationshipType}</Text>
            </View>
          </Card>

          <Card style={styles.bentoCard}>
            <Text style={styles.bentoLabel}>ANIVERSARIO</Text>
            <View style={styles.rowCenter}>
              <Calendar size={16} color={COLORS.primary} />
              <Text style={styles.bentoValueSmall}>{profile.anniversary || 'No definida'}</Text>
            </View>
          </Card>

          <Card style={[styles.bentoCard, styles.fullWidth, styles.rowBetween]}>
            <View>
              <Text style={styles.bentoLabel}>FECHA DE NACIMIENTO</Text>
              <Text style={styles.bentoValueSmall}>{profile.birthday || 'No definida'}</Text>
            </View>
            <Cake size={24} color={COLORS.textSecondary} opacity={0.5} />
          </Card>
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>PREFERENCIAS</Text>
          <View style={styles.settingsList}>
            <PreferenceItem 
              icon={<Bell size={20} color={COLORS.primary} />} 
              label="Consejos Diarios" 
              value={true} 
            />
            <PreferenceItem 
              icon={<Mail size={20} color={COLORS.primary} />} 
              label="Resumen Semanal" 
              value={false} 
            />
            <PreferenceItem 
              icon={<Shield size={20} color={COLORS.primary} />} 
              label="Modo Privacidad" 
              value={true} 
            />
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionSection}>
          <TouchableOpacity style={styles.actionBtn}>
            <Settings size={20} color={COLORS.text} />
            <Text style={styles.actionBtnText}>Ajustes de Cuenta</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.actionBtn, styles.logoutBtn]} onPress={handleLogout}>
            <LogOut size={20} color={COLORS.danger} />
            <Text style={[styles.actionBtnText, { color: COLORS.danger }]}>Cerrar Sesión</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Container>
  );
}

function PreferenceItem({ icon, label, value }: { icon: any, label: string, value: boolean }) {
  return (
    <View style={styles.prefItem}>
      <View style={styles.prefLeft}>
        {icon}
        <Text style={styles.prefLabel}>{label}</Text>
      </View>
      <Switch 
        value={value} 
        trackColor={{ false: COLORS.cardLight, true: COLORS.primary }}
        thumbColor={COLORS.white}
      />
    </View>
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
  userAvatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  brandTitle: {
    fontSize: 12,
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
  heroSection: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  avatarContainer: {
    width: 130,
    height: 130,
    borderRadius: 65,
    padding: 4,
    backgroundColor: COLORS.primary, // Gold border effect
    marginBottom: SPACING.md,
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 62,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: COLORS.background,
    overflow: 'hidden',
  },
  avatarPhoto: {
    width: '100%',
    height: '100%',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.background,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  memberBadge: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary + '15',
  },
  memberBadgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.primary,
    letterSpacing: 1,
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: SPACING.xxl,
  },
  bentoCard: {
    width: '48%',
    padding: SPACING.md,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.primary + '10',
  },
  fullWidth: {
    width: '100%',
  },
  bentoLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.primary,
    letterSpacing: 1,
    marginBottom: 8,
  },
  bentoValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  bentoValueSmall: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    textTransform: 'capitalize',
  },
  rowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  section: {
    marginBottom: SPACING.xxl,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.textSecondary,
    letterSpacing: 1.5,
    marginBottom: SPACING.md,
    opacity: 0.6,
  },
  settingsList: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  prefItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  prefLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  prefLabel: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
  },
  actionSection: {
    gap: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: COLORS.card,
    paddingVertical: 16,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  logoutBtn: {
    backgroundColor: 'transparent',
    borderColor: COLORS.danger + '30',
  },
});

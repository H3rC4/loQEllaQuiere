import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Switch, TouchableOpacity, Image, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Container } from '../components/Container';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { COLORS, SPACING, RADIUS, SHADOW } from '../constants/theme';
import { storage } from '../services/storage';
import { PartnerProfile, RelationshipType, BudgetLevel, LoveLanguage } from '../types';
import { Heart, Calendar, User, ShoppingBag, Coffee, Smile, MessageSquare, Clock, HelpCircle, Gift, AlertCircle, Camera } from 'lucide-react-native';

export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<PartnerProfile>({
    name: '',
    relationshipType: 'novia',
    birthday: '',
    anniversary: '',
    photoUri: undefined,
    favoriteColors: [],
    favoriteFoods: [],
    brandsAndClothes: '',
    wishlistItems: '',
    hobbies: '',
    importantDates: [],
    annoyances: '',
    valuedGestures: '',
    loveLanguages: [],
    prefersSurprises: true,
    isStressed: false,
    budget: 'medio',
  });

  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    // Scroll to top when step changes
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, [step]);

  const pickImage = async () => {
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
      setProfile({ ...profile, photoUri: result.assets[0].uri });
    }
  };

  const handleSave = async () => {
    if (!profile.name.trim()) {
      Alert.alert('Error', 'Por favor ingresa su nombre');
      return;
    }
    setLoading(true);
    try {
      await storage.saveProfile(profile);
      await storage.setOnboardingComplete(true);
      // Go to emotional profile survey after basic onboarding
      router.replace('/relational/survey');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar');
    } finally {
      setLoading(false);
    }
  };

  const toggleLoveLanguage = (lang: LoveLanguage) => {
    const current = [...profile.loveLanguages];
    const index = current.indexOf(lang);
    if (index > -1) current.splice(index, 1);
    else current.push(lang);
    setProfile({ ...profile, loveLanguages: current });
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      {step > 1 && (
        <TouchableOpacity onPress={() => setStep(step - 1)} style={styles.backButton}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
      )}
      <Text style={styles.headerTitle}>Detalle</Text>
      <View style={{ width: 40 }} />
    </View>
  );

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.title}>Bienvenido a Detalle</Text>
      <Text style={styles.subtitle}>Lo que ellas quieren</Text>

      <TouchableOpacity style={styles.photoContainer} onPress={pickImage}>
        {profile.photoUri ? (
          <Image source={{ uri: profile.photoUri }} style={styles.photo} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Camera size={40} color={COLORS.textSecondary} />
            <Text style={styles.photoPlaceholderText}>Agregar foto</Text>
          </View>
        )}
      </TouchableOpacity>

      <Text style={styles.prompt}>Cuéntanos sobre tu pareja.</Text>

      <Card style={styles.formCard}>
        <View style={styles.inputRow}>
          <Heart size={20} color={COLORS.primary} fill={COLORS.primary} />
          <Text style={styles.inputLabel}>Nombre de tu pareja</Text>
          <Input 
            value={profile.name} 
            onChangeText={(t) => setProfile({...profile, name: t})} 
            placeholder="Sofia"
            style={styles.inlineInput}
            inputStyle={styles.cleanInput}
          />
        </View>

        <View style={styles.inputRow}>
          <Smile size={20} color={COLORS.white} />
          <Text style={styles.inputLabel}>Tipo de relación</Text>
          <View style={styles.relationshipGrid}>
            {(['novia', 'esposa', 'pareja'] as RelationshipType[]).map(t => (
              <TouchableOpacity 
                key={t}
                onPress={() => setProfile({...profile, relationshipType: t})}
                style={[styles.relBtn, profile.relationshipType === t && styles.relBtnActive]}
              >
                <Text style={[styles.relBtnText, profile.relationshipType === t && styles.relBtnTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputRow}>
          <Calendar size={20} color={COLORS.white} />
          <Text style={styles.inputLabel}>Fecha de cumpleaños</Text>
          <Input 
            value={profile.birthday} 
            onChangeText={(t) => setProfile({...profile, birthday: t})} 
            placeholder="12/08/1989"
            style={styles.inlineInput}
            inputStyle={styles.cleanInput}
          />
        </View>

        <View style={styles.inputRow}>
          <Calendar size={20} color={COLORS.white} />
          <Text style={styles.inputLabel}>Fecha de aniversario</Text>
          <Input 
            value={profile.anniversary} 
            onChangeText={(t) => setProfile({...profile, anniversary: t})} 
            placeholder="15/06/2015"
            style={styles.inlineInput}
            inputStyle={styles.cleanInput}
          />
        </View>
      </Card>

      <Button title="Siguiente" onPress={() => setStep(2)} style={styles.mainBtn} />
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.title}>Sus Gustos y Deseos</Text>
      
      <View style={styles.formSection}>
        <Text style={styles.sectionLabel}>Colores favoritos:</Text>
        <Input 
          value={profile.favoriteColors.join(', ')} 
          onChangeText={(t) => setProfile({...profile, favoriteColors: t.split(', ')})} 
          placeholder="Azul, Rosa..." 
        />

        <Text style={styles.sectionLabel}>Cosas que le gustaría comprarse:</Text>
        <Input 
          value={profile.brandsAndClothes} 
          onChangeText={(t) => setProfile({...profile, brandsAndClothes: t})} 
          placeholder="Un bolso nuevo, Unos zapatos..." 
        />

        <Text style={styles.sectionLabel}>Hobbies o actividades:</Text>
        <Input 
          value={profile.hobbies} 
          onChangeText={(t) => setProfile({...profile, hobbies: t})} 
          placeholder="Leer, Viajar..." 
        />

        <Text style={styles.sectionLabel}>Cosas que le molestan:</Text>
        <Input 
          value={profile.annoyances} 
          onChangeText={(t) => setProfile({...profile, annoyances: t})} 
          placeholder="Que llegue tarde, Desorden..." 
          multiline
        />
      </View>

      <Button title="Continuar" onPress={() => setStep(3)} style={styles.mainBtn} />
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.title}>¿Qué Valora Más?</Text>
      <Text style={styles.sectionLabelCenter}>¿Cómo le gusta recibir cariño?</Text>

      <View style={styles.languageGrid}>
        {[
          { id: 'palabras lindas', label: 'Palabras Lindas', icon: MessageSquare, color: '#FF7675' },
          { id: 'tiempo de calidad', label: 'Tiempo de Calidad', icon: Clock, color: '#55E6C1' },
          { id: 'ayuda práctica', label: 'Ayuda Práctica', icon: HelpCircle, color: '#FAD390' },
          { id: 'regalos', label: 'Regalos', icon: Gift, color: '#FF9F43' },
          { id: 'contacto físico', label: 'Contacto Físico', icon: Heart, color: '#E84393' },
        ].map(lang => {
          const Icon = lang.icon;
          const isSelected = profile.loveLanguages.includes(lang.id as LoveLanguage);
          return (
            <TouchableOpacity 
              key={lang.id}
              onPress={() => toggleLoveLanguage(lang.id as LoveLanguage)}
              style={[styles.langItem, isSelected && styles.langItemActive]}
            >
              <View style={[styles.langIcon, { backgroundColor: lang.color + '20' }]}>
                <Icon size={24} color={lang.color} fill={isSelected ? lang.color : 'transparent'} />
              </View>
              <Text style={styles.langText}>{lang.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.sectionLabelCenter}>¿Prefiere?</Text>
      <View style={styles.toggleRow}>
        <TouchableOpacity 
          onPress={() => setProfile({...profile, prefersSurprises: true})}
          style={[styles.toggleBtn, profile.prefersSurprises && styles.toggleBtnActive]}
        >
          <Gift size={20} color={profile.prefersSurprises ? COLORS.white : COLORS.primary} />
          <Text style={styles.toggleText}>Sorpresas</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => setProfile({...profile, prefersSurprises: false})}
          style={[styles.toggleBtn, !profile.prefersSurprises && styles.toggleBtnActive]}
        >
          <MessageSquare size={20} color={!profile.prefersSurprises ? COLORS.white : COLORS.primary} />
          <Text style={styles.toggleText}>Que lo consulte</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionLabelCenter}>¿Está pasando por estrés o cansancio?</Text>
      <View style={styles.binaryRow}>
        <TouchableOpacity 
          onPress={() => setProfile({...profile, isStressed: true})}
          style={[styles.binaryBtn, profile.isStressed && styles.binaryBtnActive]}
        >
          <Text style={styles.binaryText}>Sí</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => setProfile({...profile, isStressed: false})}
          style={[styles.binaryBtn, !profile.isStressed && styles.binaryBtnActive]}
        >
          <Text style={styles.binaryText}>No</Text>
        </TouchableOpacity>
      </View>

      <Button title="Guardar Perfil" onPress={handleSave} loading={loading} style={styles.mainBtn} />
    </View>
  );

  return (
    <Container 
      ref={scrollRef}
      safe={false} 
      style={styles.container} 
      scrollable={true} 
      contentContainerStyle={styles.scroll}
      keyboardOffset={80} // More offset for onboarding inputs
    >
      {renderHeader()}
      <View style={styles.stepContainer}>
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    padding: SPACING.lg,
    paddingTop: 0,
    paddingBottom: 100, // Extra space for keyboard
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  backButtonText: {
    color: COLORS.white,
    fontSize: 24,
  },
  headerTitle: {
    fontSize: 32,
    color: COLORS.primary,
    fontWeight: 'normal',
    fontStyle: 'italic', // Simulando fuente elegante
  },
  stepContainer: {
    width: '100%',
  },
  stepContent: {
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,

    marginTop: 20,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.primary,
    marginTop: 4,
    fontWeight: 'bold',
  },
  illustration: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 30,
  },
  photoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginVertical: 20,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  prompt: {
    fontSize: 16,
    color: COLORS.white,
    marginBottom: 20,
  },
  formCard: {
    width: '100%',
    padding: 0,
    backgroundColor: 'transparent',
    borderWidth: 0,
    shadowOpacity: 0,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    gap: 12,
  },
  inputLabel: {
    flex: 1,
    color: COLORS.white,
    fontSize: 14,
  },
  inlineInput: {
    flex: 1,
    marginBottom: 0,
  },
  cleanInput: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    textAlign: 'right',
    paddingVertical: 0,
    color: COLORS.textSecondary,
  },
  relationshipGrid: {
    flexDirection: 'row',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 2,
    borderRadius: RADIUS.sm,
  },
  relBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  relBtnActive: {
    backgroundColor: COLORS.primary,
  },
  relBtnText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textTransform: 'capitalize',
  },
  relBtnTextActive: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  mainBtn: {
    height: 56,
    backgroundColor: COLORS.primary,
    marginTop: 40,
    borderRadius: RADIUS.md,
  },
  formSection: {
    width: '100%',
    marginTop: 20,
  },
  sectionLabel: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: 8,
    marginTop: 16,
  },
  sectionLabelCenter: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginBottom: 20,
    marginTop: 30,
    textAlign: 'center',
  },
  languageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  langItem: {
    width: '45%',
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  langItemActive: {
    borderColor: COLORS.primary,
    backgroundColor: 'rgba(120, 172, 93, 0.1)',
  },
  langIcon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  langText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: 'bold',
    flex: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  toggleBtn: {
    flex: 1,
    backgroundColor: COLORS.card,
    padding: 16,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  toggleBtnActive: {
    backgroundColor: COLORS.primary,
  },
  toggleText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  binaryRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  binaryBtn: {
    flex: 1,
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  binaryBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  binaryText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, Alert, Platform, ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Container } from '../../components/Container';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../constants/theme';
import { storage } from '../../services/storage';
import { notificationService } from '../../services/notifications';
import { Reminder, SpecialDate } from '../../types';
import { Plus, Trash2, Bell, Calendar as CalendarIcon, Clock, AlertCircle, Heart, Star } from 'lucide-react-native';
import { format, addDays, isBefore, parse } from 'date-fns';
import { es } from 'date-fns/locale';

export default function RemindersScreen() {
  const [activeTab, setActiveTab] = useState<'reminders' | 'calendar'>('reminders');
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [specialDates, setSpecialDates] = useState<SpecialDate[]>([]);
  
  const [modalVisible, setModalVisible] = useState(false);
  const [calendarModalVisible, setCalendarModalVisible] = useState(false);
  
  const [newReminder, setNewReminder] = useState({ title: '', daysOffset: 0 });
  const [newSpecialDate, setNewSpecialDate] = useState({ title: '', dateStr: '' });

  const FIXED_DATES = [
    { title: 'Día de la Mujer', day: 8, month: 3 }, // 8 de Marzo
    { title: 'Día de la Madre', day: 19, month: 10 }, // 3er domingo de octubre en Argentina, aproximado o fijo según país. Usaremos 19/10 como ejemplo o ajustable.
  ];

  const loadData = useCallback(async () => {
    const reminderData = await storage.getReminders();
    const filteredReminders = reminderData.filter(r => !isBefore(new Date(r.date), new Date()));
    setReminders(filteredReminders.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));

    const specialDateData = await storage.getSpecialDates();
    setSpecialDates(specialDateData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleAddReminder = async () => {
    if (!newReminder.title.trim()) return;

    const reminderDate = addDays(new Date(), newReminder.daysOffset);
    reminderDate.setHours(9, 0, 0, 0);

    const notifId = await notificationService.scheduleNotification(
      'Recordatorio para ella',
      newReminder.title,
      { date: reminderDate }
    );

    const reminder: Reminder = {
      id: Date.now().toString(),
      title: newReminder.title,
      date: reminderDate.toISOString(),
      type: 'manual',
      notificationId: notifId || undefined,
    };

    const updatedReminders = [...reminders, reminder];
    await storage.saveReminders(updatedReminders);
    setReminders(updatedReminders);
    setNewReminder({ title: '', daysOffset: 0 });
    setModalVisible(false);
  };

  const handleAddSpecialDate = async () => {
    if (!newSpecialDate.title.trim() || !newSpecialDate.dateStr.trim()) {
      Alert.alert('Error', 'Completá todos los campos');
      return;
    }

    try {
      // Expecting DD/MM/YYYY
      const parsedDate = parse(newSpecialDate.dateStr, 'dd/MM/yyyy', new Date());
      if (isNaN(parsedDate.getTime())) throw new Error();
      
      if (isBefore(parsedDate, new Date())) {
        Alert.alert('Error', 'La fecha debe ser en el futuro');
        return;
      }

      const notifIds = await notificationService.scheduleSpecialDateNotifications(
        newSpecialDate.title,
        parsedDate
      );

      const specialDate: SpecialDate = {
        id: Date.now().toString(),
        title: newSpecialDate.title,
        date: parsedDate.toISOString(),
        notificationIds: notifIds,
      };

      await storage.addSpecialDate(specialDate);
      setSpecialDates(prev => [...prev, specialDate].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
      setNewSpecialDate({ title: '', dateStr: '' });
      setCalendarModalVisible(false);
      Alert.alert('¡Éxito!', 'Fecha guardada. Te avisaremos 1 mes, 15 días, 1 semana y 1 día antes.');
    } catch (e) {
      Alert.alert('Error', 'Formato de fecha inválido (DD/MM/YYYY)');
    }
  };

  const handleDeleteReminder = async (item: Reminder) => {
    Alert.alert('Eliminar recordatorio', '¿Estás seguro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          if (item.notificationId) {
            await notificationService.cancelNotification(item.notificationId);
          }
          const updatedReminders = reminders.filter((r) => r.id !== item.id);
          await storage.saveReminders(updatedReminders);
          setReminders(updatedReminders);
        },
      },
    ]);
  };

  const handleDeleteSpecialDate = async (item: SpecialDate) => {
    Alert.alert('Eliminar fecha', '¿Estás seguro? Se borrarán todos los avisos.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          for (const id of item.notificationIds) {
            await notificationService.cancelNotification(id);
          }
          const updated = specialDates.filter((d) => d.id !== item.id);
          await storage.saveSpecialDates(updated);
          setSpecialDates(updated);
        },
      },
    ]);
  };

  const renderTabs = () => (
    <View style={styles.tabContainer}>
      <TouchableOpacity 
        style={[styles.tab, activeTab === 'reminders' && styles.tabActive]} 
        onPress={() => setActiveTab('reminders')}
      >
        <Bell size={18} color={activeTab === 'reminders' ? COLORS.white : COLORS.textSecondary} />
        <Text style={[styles.tabText, activeTab === 'reminders' && styles.tabTextActive]}>Avisos</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        style={[styles.tab, activeTab === 'calendar' && styles.tabActive]} 
        onPress={() => setActiveTab('calendar')}
      >
        <CalendarIcon size={18} color={activeTab === 'calendar' ? COLORS.white : COLORS.textSecondary} />
        <Text style={[styles.tabText, activeTab === 'calendar' && styles.tabTextActive]}>Calendario</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Container scrollable={false}>
      {renderTabs()}

      {activeTab === 'reminders' ? (
        <FlatList
          data={reminders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          ListHeaderComponent={
            <View style={styles.quickActions}>
              <Text style={styles.sectionTitle}>Sugerencias rápidas</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.actionRow}>
                <TouchableOpacity 
                  style={styles.quickActionBtn}
                  onPress={() => {
                    setNewReminder({ title: 'Preguntarle cómo le fue en su día', daysOffset: 0 });
                    setModalVisible(true);
                  }}
                >
                  <Clock size={16} color={COLORS.primary} />
                  <Text style={styles.quickActionText}>Preguntar por su día</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.quickActionBtn}
                  onPress={() => {
                    setNewReminder({ title: 'Enviarle un mensaje cariñoso sorpresa', daysOffset: 1 });
                    setModalVisible(true);
                  }}
                >
                  <Heart size={16} color={COLORS.secondary} />
                  <Text style={styles.quickActionText}>Mensaje sorpresa</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          }
          ListHeaderComponent={
            <View style={styles.quickActions}>
              <Text style={styles.sectionTitle}>Fechas Sugeridas</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.actionRow}>
                {FIXED_DATES.map((date, idx) => (
                  <TouchableOpacity 
                    key={idx}
                    style={styles.quickActionBtn}
                    onPress={() => {
                      const year = new Date().getFullYear();
                      const dateStr = `${date.day.toString().padStart(2, '0')}/${date.month.toString().padStart(2, '0')}/${year}`;
                      setNewSpecialDate({ title: date.title, dateStr });
                      setCalendarModalVisible(true);
                    }}
                  >
                    <Star size={16} color={COLORS.primary} />
                    <Text style={styles.quickActionText}>{date.title}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          }
          renderItem={({ item }) => (
            <Card style={styles.reminderCard}>
              <View style={styles.reminderInfo}>
                <View style={styles.bellIcon}>
                  <Bell size={20} color={COLORS.primary} />
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.reminderTitle}>{item.title}</Text>
                  <View style={styles.dateContainer}>
                    <CalendarIcon size={12} color={COLORS.textSecondary} />
                    <Text style={styles.reminderDate}>
                      {format(new Date(item.date), "EEEE d 'de' MMMM", { locale: es })}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => handleDeleteReminder(item)}>
                  <Trash2 size={20} color={COLORS.danger} />
                </TouchableOpacity>
              </View>
            </Card>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Bell size={64} color={COLORS.border} />
              <Text style={styles.emptyStateText}>Sin recordatorios activos</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={specialDates}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => (
            <Card style={styles.reminderCard}>
              <View style={styles.reminderInfo}>
                <View style={[styles.bellIcon, { backgroundColor: COLORS.primary + '20' }]}>
                  <Star size={20} color={COLORS.primary} />
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.reminderTitle}>{item.title}</Text>
                  <View style={styles.dateContainer}>
                    <CalendarIcon size={12} color={COLORS.textSecondary} />
                    <Text style={styles.reminderDate}>
                      {format(new Date(item.date), "d 'de' MMMM, yyyy", { locale: es })}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => handleDeleteSpecialDate(item)}>
                  <Trash2 size={20} color={COLORS.danger} />
                </TouchableOpacity>
              </View>
            </Card>
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <CalendarIcon size={64} color={COLORS.border} />
              <Text style={styles.emptyStateText}>Calendario vacío</Text>
              <Text style={styles.emptyStateSub}>Agregá fechas como aniversarios o cumpleaños</Text>
            </View>
          }
        />
      )}

      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => activeTab === 'reminders' ? setModalVisible(true) : setCalendarModalVisible(true)}
      >
        <Plus color={COLORS.white} size={32} />
      </TouchableOpacity>

      {/* Reminder Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nuevo Recordatorio</Text>
            <Input
              label="¿Qué quieres recordar?"
              value={newReminder.title}
              onChangeText={(text) => setNewReminder({ ...newReminder, title: text })}
              placeholder="Ej: Comprar el chocolate que le gusta"
            />
            <Text style={styles.label}>¿Cuándo?</Text>
            <View style={styles.daysSelector}>
              {[
                { label: 'Hoy', value: 0 },
                { label: 'Mañana', value: 1 },
                { label: 'En 3 días', value: 3 },
                { label: 'En una semana', value: 7 },
              ].map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.dayOption, newReminder.daysOffset === opt.value && styles.dayOptionActive]}
                  onPress={() => setNewReminder({ ...newReminder, daysOffset: opt.value })}
                >
                  <Text style={[styles.dayOptionText, newReminder.daysOffset === opt.value && styles.dayOptionTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalButtons}>
              <Button title="Cancelar" type="outline" onPress={() => setModalVisible(false)} style={styles.modalBtn} />
              <Button title="Programar" onPress={handleAddReminder} style={styles.modalBtn} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Special Date Modal */}
      <Modal visible={calendarModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nueva Fecha Especial</Text>
            <Input
              label="Evento"
              value={newSpecialDate.title}
              onChangeText={(text) => setNewSpecialDate({ ...newSpecialDate, title: text })}
              placeholder="Ej: Nuestro Aniversario"
            />
            <Input
              label="Fecha (DD/MM/YYYY)"
              value={newSpecialDate.dateStr}
              onChangeText={(text) => setNewSpecialDate({ ...newSpecialDate, dateStr: text })}
              placeholder="Ej: 15/06/2026"
              keyboardType="numeric"
            />
            <View style={styles.infoBox}>
              <AlertCircle size={16} color={COLORS.textSecondary} />
              <Text style={styles.infoText}>Te avisaremos 1 mes, 15 días, 1 semana y 1 día antes.</Text>
            </View>
            <View style={styles.modalButtons}>
              <Button title="Cancelar" type="outline" onPress={() => setCalendarModalVisible(false)} style={styles.modalBtn} />
              <Button title="Guardar" onPress={handleAddSpecialDate} style={styles.modalBtn} />
            </View>
          </View>
        </View>
      </Modal>
    </Container>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: 4,
    marginBottom: SPACING.md,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  tabActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  tabTextActive: {
    color: COLORS.white,
  },
  quickActions: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  actionRow: {
    gap: 8,
    paddingVertical: 4,
  },
  quickActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickActionText: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  listContainer: {
    paddingBottom: 100,
  },
  reminderCard: {
    marginBottom: SPACING.sm,
  },
  reminderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  bellIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  reminderDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textTransform: 'capitalize',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    opacity: 0.5,
  },
  emptyStateText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 16,
  },
  emptyStateSub: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 40,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOW.medium,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.modalBackground,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  daysSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: SPACING.lg,
  },
  dayOption: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  dayOptionActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayOptionText: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  dayOptionTextActive: {
    color: COLORS.white,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.card,
    padding: 12,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.xl,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalBtn: {
    flex: 1,
  },
});

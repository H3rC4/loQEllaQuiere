import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Container } from '../../components/Container';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../constants/theme';
import { storage } from '../../services/storage';
import { QuickNote, NoteCategory } from '../../types';
import { Plus, Trash2, Tag, Calendar, Filter, ClipboardList } from 'lucide-react-native';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const CATEGORIES: NoteCategory[] = ['regalos', 'gustos', 'fechas', 'cosas que le molestan', 'planes', 'pendientes', 'emocional'];

export default function NotesScreen() {
  const [notes, setNotes] = useState<QuickNote[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newNote, setNewNote] = useState({ content: '', category: 'gustos' as NoteCategory });
  const [filter, setFilter] = useState<NoteCategory | 'todas'>('todas');

  const loadNotes = useCallback(async () => {
    const data = await storage.getNotes();
    setNotes(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [loadNotes])
  );

  const handleAddNote = async () => {
    if (!newNote.content.trim()) return;

    const note: QuickNote = {
      id: Date.now().toString(),
      content: newNote.content,
      category: newNote.category,
      createdAt: new Date().toISOString(),
    };

    const updatedNotes = [note, ...notes];
    await storage.saveNotes(updatedNotes);
    setNotes(updatedNotes);
    setNewNote({ content: '', category: 'gustos' });
    setModalVisible(false);
  };

  const handleDeleteNote = async (id: string) => {
    Alert.alert('Eliminar nota', '¿Estás seguro?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          const updatedNotes = notes.filter((n) => n.id !== id);
          await storage.saveNotes(updatedNotes);
          setNotes(updatedNotes);
        },
      },
    ]);
  };

  const filteredNotes = filter === 'todas' ? notes : notes.filter((n) => n.category === filter);

  const renderNoteItem = ({ item }: { item: QuickNote }) => (
    <Card style={styles.noteCard}>
      <View style={styles.noteHeader}>
        <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(item.category) }]}>
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>
        <TouchableOpacity onPress={() => handleDeleteNote(item.id)}>
          <Trash2 size={16} color={COLORS.danger} />
        </TouchableOpacity>
      </View>
      <Text style={styles.noteContent}>{item.content}</Text>
      <Text style={styles.noteDate}>
        {format(new Date(item.createdAt), "d 'de' MMMM, yyyy", { locale: es })}
      </Text>
    </Card>
  );

  const getCategoryColor = (cat: NoteCategory) => {
    switch (cat) {
      case 'regalos': return '#FF4757';
      case 'gustos': return '#2ECC71';
      case 'fechas': return '#3498DB';
      case 'cosas que le molestan': return '#E67E22';
      case 'planes': return '#9B59B6';
      case 'pendientes': return '#F1C40F';
      case 'emocional': return '#E84393';
      default: return COLORS.primary;
    }
  };

  return (
    <Container scrollable={false}>
      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterChip, filter === 'todas' && styles.filterChipActive]}
            onPress={() => setFilter('todas')}
          >
            <Text style={[styles.filterChipText, filter === 'todas' && styles.filterChipTextActive]}>Todas</Text>
          </TouchableOpacity>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.filterChip, filter === cat && styles.filterChipActive]}
              onPress={() => setFilter(cat)}
            >
              <Text style={[styles.filterChipText, filter === cat && styles.filterChipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredNotes}
        renderItem={renderNoteItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <ClipboardList size={64} color={COLORS.border} />
            <Text style={styles.emptyStateText}>No hay notas guardadas</Text>
            <Text style={styles.emptyStateSub}>Empieza a anotar detalles importantes sobre ella</Text>
          </View>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Plus color={COLORS.white} size={32} />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Nueva Nota</Text>
            <Input
              label="¿Qué quieres recordar?"
              value={newNote.content}
              onChangeText={(text) => setNewNote({ ...newNote, content: text })}
              placeholder="Ej: Le gustó el perfume que olió hoy"
              multiline
            />
            <Text style={styles.label}>Categoría</Text>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryItem,
                    newNote.category === cat && { borderColor: getCategoryColor(cat), borderWidth: 2 },
                  ]}
                  onPress={() => setNewNote({ ...newNote, category: cat })}
                >
                  <View style={[styles.dot, { backgroundColor: getCategoryColor(cat) }]} />
                  <Text style={styles.categoryItemText}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalButtons}>
              <Button title="Cancelar" type="outline" onPress={() => setModalVisible(false)} style={styles.modalBtn} />
              <Button title="Guardar" onPress={handleAddNote} style={styles.modalBtn} />
            </View>
          </View>
        </View>
      </Modal>
    </Container>
  );
}

import { ScrollView } from 'react-native';

const styles = StyleSheet.create({
  filterSection: {
    marginBottom: SPACING.md,
  },
  filterContainer: {
    paddingVertical: SPACING.xs,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  listContainer: {
    paddingBottom: 100,
  },
  noteCard: {
    marginBottom: SPACING.md,
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  categoryText: {
    fontSize: 10,
    color: COLORS.white,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  noteContent: {
    fontSize: 16,
    color: COLORS.text,
    lineHeight: 22,
    marginBottom: SPACING.sm,
  },
  noteDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'right',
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
    maxHeight: '85%',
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
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: SPACING.lg,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  categoryItemText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: SPACING.lg,
  },
  modalBtn: {
    flex: 1,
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

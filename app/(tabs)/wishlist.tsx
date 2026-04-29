import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, Alert, Linking } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Container } from '../../components/Container';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { COLORS, SPACING, RADIUS, SHADOW } from '../../constants/theme';
import { storage } from '../../services/storage';
import { WishlistItem } from '../../types';
import { Plus, Trash2, Gift, ExternalLink, AlertCircle, ShoppingBag } from 'lucide-react-native';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export default function WishlistScreen() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newItem, setNewItem] = useState<Partial<WishlistItem>>({
    title: '',
    description: '',
    estimatedPrice: 0,
    priority: 'media',
    link: '',
  });

  const loadItems = useCallback(async () => {
    const data = await storage.getWishlist();
    setItems(data.sort((a, b) => {
      const priorityMap = { alta: 0, media: 1, baja: 2 };
      return priorityMap[a.priority] - priorityMap[b.priority];
    }));
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [loadItems])
  );

  const handleAddItem = async () => {
    if (!newItem.title?.trim()) return;

    const item: WishlistItem = {
      id: Date.now().toString(),
      title: newItem.title,
      description: newItem.description || '',
      estimatedPrice: newItem.estimatedPrice || 0,
      priority: newItem.priority as any,
      link: newItem.link,
      createdAt: new Date().toISOString(),
    };

    const updatedItems = [item, ...items];
    await storage.saveWishlist(updatedItems);
    setItems(updatedItems);
    setNewItem({ title: '', description: '', estimatedPrice: 0, priority: 'media', link: '' });
    setModalVisible(false);
  };

  const handleDeleteItem = async (id: string) => {
    Alert.alert('Eliminar item', '¿Estás seguro de quitar esto de la wishlist?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          const updatedItems = items.filter((i) => i.id !== id);
          await storage.saveWishlist(updatedItems);
          setItems(updatedItems);
        },
      },
    ]);
  };

  const handleOpenLink = (url?: string) => {
    if (url) {
      Linking.openURL(url).catch(() => Alert.alert('Error', 'No se pudo abrir el enlace'));
    }
  };

  const renderWishItem = ({ item }: { item: WishlistItem }) => (
    <Card style={styles.itemCard}>
      <View style={styles.itemHeader}>
        <View style={styles.itemMainInfo}>
          <Text style={styles.itemTitle}>{item.title}</Text>
          <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(item.priority) }]}>
            <Text style={styles.priorityText}>{item.priority}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => handleDeleteItem(item.id)}>
          <Trash2 size={18} color={COLORS.danger} />
        </TouchableOpacity>
      </View>
      
      {item.description ? <Text style={styles.itemDescription}>{item.description}</Text> : null}
      
      <View style={styles.itemFooter}>
        <View style={styles.priceContainer}>
          <ShoppingBag size={14} color={COLORS.textSecondary} />
          <Text style={styles.itemPrice}>Est. ${item.estimatedPrice}</Text>
        </View>
        
        {item.link ? (
          <TouchableOpacity style={styles.linkButton} onPress={() => handleOpenLink(item.link)}>
            <ExternalLink size={14} color={COLORS.primary} />
            <Text style={styles.linkText}>Ver enlace</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </Card>
  );

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'alta': return COLORS.danger;
      case 'media': return COLORS.warning;
      case 'baja': return COLORS.info;
      default: return COLORS.textSecondary;
    }
  };

  return (
    <Container scrollable={false}>
      <FlatList
        data={items}
        renderItem={renderWishItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Gift size={64} color={COLORS.border} />
            <Text style={styles.emptyStateText}>Wishlist vacía</Text>
            <Text style={styles.emptyStateSub}>Guarda aquí las cosas que ella menciona que le gustan o quiere comprarse</Text>
          </View>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Plus color={COLORS.white} size={32} />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Añadir a Wishlist</Text>
            <Input
              label="¿Qué es?"
              value={newItem.title}
              onChangeText={(text) => setNewItem({ ...newItem, title: text })}
              placeholder="Ej: Cartera de cuero negra"
            />
            <Input
              label="Descripción (opcional)"
              value={newItem.description}
              onChangeText={(text) => setNewItem({ ...newItem, description: text })}
              placeholder="Ej: La vimos en el shopping, marca X"
              multiline
            />
            <View style={styles.row}>
              <Input
                label="Precio est."
                value={newItem.estimatedPrice?.toString() || ''}
                onChangeText={(text) => setNewItem({ ...newItem, estimatedPrice: parseFloat(text) || 0 })}
                placeholder="0"
                keyboardType="numeric"
                style={{ flex: 1 }}
              />
              <View style={{ flex: 1, marginLeft: 16 }}>
                <Text style={styles.label}>Prioridad</Text>
                <View style={styles.prioritySelector}>
                  {(['baja', 'media', 'alta'] as const).map((p) => (
                    <TouchableOpacity
                      key={p}
                      onPress={() => setNewItem({ ...newItem, priority: p })}
                      style={[
                        styles.priorityOption,
                        newItem.priority === p && { backgroundColor: getPriorityColor(p) },
                      ]}
                    >
                      <Text style={[styles.priorityOptionText, newItem.priority === p && { color: COLORS.white }]}>
                        {p}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
            <Input
              label="Enlace (opcional)"
              value={newItem.link}
              onChangeText={(text) => setNewItem({ ...newItem, link: text })}
              placeholder="https://..."
            />
            <View style={styles.modalButtons}>
              <Button title="Cancelar" type="outline" onPress={() => setModalVisible(false)} style={styles.modalBtn} />
              <Button title="Añadir" onPress={handleAddItem} style={styles.modalBtn} />
            </View>
          </View>
        </View>
      </Modal>
    </Container>
  );
}

const styles = StyleSheet.create({
  listContainer: {
    paddingBottom: 100,
  },
  itemCard: {
    marginBottom: SPACING.md,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemMainInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  priorityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  priorityText: {
    fontSize: 10,
    color: COLORS.white,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  itemDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
    lineHeight: 20,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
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
    backgroundColor: 'rgba(0,0,0,0.5)',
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
    marginBottom: SPACING.xs,
  },
  row: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
  },
  prioritySelector: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: 4,
    gap: 4,
  },
  priorityOption: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: RADIUS.sm,
  },
  priorityOptionText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'capitalize',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: SPACING.xl,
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

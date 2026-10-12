import React, { useState } from 'react';
import { StyleSheet, View, TextInput, Pressable, Alert, FlatList, Platform } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useReminders } from '@/hooks/useReminders';
import { useTheme } from '@/hooks/use-theme';

export default function ReminderScreen() {
  const { reminders, addReminder, toggleReminder, deleteReminder, loading } = useReminders();
  const theme = useTheme();
  const [message, setMessage] = useState('');
  const [time, setTime] = useState('');

  const handleSave = () => {
    if (!message.trim()) {
      Alert.alert('Required', 'Please enter a reminder message');
      return;
    }
    if (!time) {
      Alert.alert('Required', 'Please select a time');
      return;
    }
    addReminder(message.trim(), time);
    setMessage('');
    setTime('');
  };

  const handleTimePress = () => {
    // Simple time picker - in a real app we'd use a proper time picker modal
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    setTime(`${hours}:${minutes}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">Reminders</ThemedText>
        </ThemedView>

        <ThemedView style={styles.captureCard}>
          <TextInput
            style={styles.input}
            placeholder="Reminder"
            value={message}
            onChangeText={setMessage}
            placeholderTextColor={theme.text + '80'}
            autoCapitalize="sentences"
            autoFocus
          />

          <View style={styles.timeRow}>
            <Pressable
              style={({ pressed }) => [
                styles.timeButton,
                pressed && styles.timeButtonPressed
              ]}
              onPress={handleTimePress}
            >
              <ThemedText type="smallBold" themeColor="tint">
                {time || 'Set Time'}
              </ThemedText>
            </Pressable>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.primaryButtonPressed,
              loading && styles.primaryButtonLoading
            ]}
            onPress={handleSave}
            disabled={loading}
          >
            <ThemedText style={styles.buttonText} themeColor="background">
              {loading ? 'Saving…' : 'Save'}
            </ThemedText>
          </Pressable>
        </ThemedView>

        {reminders.length > 0 && (
          <ThemedView style={styles.listSection}>
            <ThemedText type="smallBold" style={styles.listTitle}>
              Reminders
            </ThemedText>
            <FlatList
              data={reminders}
              keyExtractor={(item) => item.id}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              renderItem={({ item }) => (
                <Pressable
                  style={({ pressed }) => [
                    styles.reminderItem,
                    pressed && styles.reminderItemPressed
                  ]}
                  onPress={() => toggleReminder(item.id)}
                >
                  <View style={styles.reminderContent}>
                    <ThemedText
                      style={[
                        styles.reminderText,
                        item.isCompleted && styles.reminderTextCompleted
                      ]}
                    >
                      {item.message}
                    </ThemedText>
                    {item.time && (
                      <ThemedText type="small" style={styles.reminderTime}>
                        {item.time}
                      </ThemedText>
                    )}
                  </View>
                  <Pressable
                    style={({ pressed }) => [
                      styles.actionButton,
                      styles.deleteButton,
                      pressed && styles.actionButtonPressed
                    ]}
                    onPress={() => deleteReminder(item.id)}
                  >
                    <ThemedText style={styles.deleteButtonText} themeColor="destructive">
                      Delete
                    </ThemedText>
                  </Pressable>
                </Pressable>
              )}
            />
          </ThemedView>
        )}

        {reminders.length === 0 && message === '' && !loading && (
          <ThemedView style={styles.emptyState}>
            <ThemedText type="small" style={styles.emptyText}>
              No reminders yet. Add one above.
            </ThemedText>
          </ThemedView>
        )}
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24 },
  header: { marginBottom: 24 },
  captureCard: {
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#F2F2F7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  input: {
    fontSize: 17,
    lineHeight: 22,
    paddingVertical: 10,
    paddingHorizontal: 0,
    color: '#000',
  },
  timeRow: { marginTop: 4 },
  timeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D1D6',
    backgroundColor: '#FFF',
    minHeight: 44,
  },
  timeButtonPressed: {
    backgroundColor: '#E8E8ED',
    borderColor: '#1976D2',
  },
  primaryButton: {
    marginTop: 4,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    minHeight: 48,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  primaryButtonPressed: {
    backgroundColor: '#0056CC',
    shadowOpacity: 0.15,
  },
  primaryButtonLoading: {
    backgroundColor: '#80AFFF',
    shadowOpacity: 0.1,
  },
  buttonText: {
    fontSize: 17,
    fontWeight: '600',
  },
  listSection: { marginTop: 28 },
  listTitle: { marginBottom: 8 },
  separator: { height: 8 },
  reminderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#FFF',
    minHeight: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    gap: 12,
  },
  reminderItemPressed: {
    backgroundColor: '#F2F2F7',
  },
  reminderContent: { flex: 1, minWidth: 0 },
  reminderText: {
    fontSize: 17,
    lineHeight: 22,
    color: '#000',
  },
  reminderTextCompleted: {
    textDecorationLine: 'line-through',
    color: '#8E8E93',
  },
  reminderTime: { marginTop: 2, color: '#8E8E93' },
  actionButton: {
    flex: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    minHeight: 36,
    minWidth: 36,
  },
  actionButtonPressed: {
    backgroundColor: '#E8E8ED',
  },
  deleteButton: { backgroundColor: 'transparent' },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FF3B30',
  },
  emptyState: {
    marginTop: 32,
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyText: {
    color: '#8E8E93',
    textAlign: 'center',
  },
});
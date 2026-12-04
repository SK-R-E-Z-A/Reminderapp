import React, { useState, useCallback, useEffect, useRef } from 'react';
import { registerRootComponent } from 'expo';
import {
  StyleSheet,
  View,
  TextInput,
  Pressable,
  Alert,
  FlatList,
  Modal,
  ScrollView,
  Animated,
  Easing,
  ActivityIndicator,
} from 'react-native';
import * as Notifications from 'expo-notifications';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import { useReminders } from '@/hooks/useReminders';
import { useTheme } from '@/hooks/use-theme';
import { ReminderFrequency, ReminderPriority, PRIORITY_OPTIONS, FREQUENCY_OPTIONS, SNOOZE_OPTIONS, Reminder } from '@/lib/types';
import { DEFAULT_CATEGORIES } from '@/lib/store';
import { AnimatedPressable } from '@/components/AnimatedPressable';
import { filterReminders, searchReminders, getNextReminder, snoozeTime, priorityColor } from '@/lib/helpers';
import { SearchBar } from '@/components/SearchBar';
import { FilterTabs, type FilterType } from '@/components/FilterTabs';
import { EmptyState } from '@/components/EmptyState';

export default function ReminderScreen() {
  return (
    <SafeAreaProvider>
      <ReminderApp />
    </SafeAreaProvider>
  );
}

function ReminderApp() {
  const { reminders, addReminder, toggleReminder, updateReminder, deleteReminder, loading } = useReminders();
  const { colors, mode, toggleTheme } = useTheme();

  const [message, setMessage] = useState('');
  const [time, setTime] = useState('');
  const [frequency, setFrequency] = useState<ReminderFrequency>('once');
  const [priority, setPriority] = useState<ReminderPriority>('normal');
  const [category, setCategory] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [pickerHour, setPickerHour] = useState(9);
  const [pickerMinute, setPickerMinute] = useState(0);
  const [showFrequencyPicker, setShowFrequencyPicker] = useState(false);
  const [showPriorityPicker, setShowPriorityPicker] = useState(false);
  const [showSnoozePicker, setShowSnoozePicker] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');

  // Notification permission onboarding
  const [notifGranted, setNotifGranted] = useState(false);
  const [notifDismissed, setNotifDismissed] = useState(false);
  useEffect(() => {
    (async () => {
      try {
        const p = await Notifications.getPermissionsAsync();
        setNotifGranted(p.status === 'granted');
      } catch {
        setNotifGranted(true); // platform without notification support (e.g. web) — hide banner
      }
    })();
  }, []);
  const handleRequestNotifPermission = useCallback(async () => {
    try {
      const p = await Notifications.requestPermissionsAsync();
      setNotifGranted(p.status === 'granted');
    } catch {
      setNotifGranted(false);
    }
  }, []);

  // Edit existing reminder
  const [editing, setEditing] = useState<string | null>(null);
  const [editMessage, setEditMessage] = useState('');
  const handleEditOpen = useCallback((item: Reminder) => {
    setEditing(item.id);
    setEditMessage(item.message);
    setTime(item.time || '');
    setFrequency(item.frequency ?? 'once');
    setPriority(item.priority ?? 'normal');
    setCategory(item.category ?? '');
    setNotes(item.notes ?? '');
  }, []);
  const handleEditSave = useCallback(async () => {
    if (!editing) return;
    if (!editMessage.trim() || !time) {
      Alert.alert('Required', 'Message and time are required');
      return;
    }
    setIsSaving(true);
    try {
      await updateReminder(editing, { message: editMessage.trim(), time, frequency, priority, category: category || undefined, notes: notes.trim() || undefined });
      setEditing(null);
    } catch (e) {
      Alert.alert('Error', 'Failed to update reminder');
    } finally {
      setIsSaving(false);
    }
  }, [editing, editMessage, time, frequency, priority, category, notes, updateReminder]);

  // Animation values
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const headerTranslateY = useRef(new Animated.Value(-20)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardTranslateY = useRef(new Animated.Value(20)).current;
  const themeRotate = useRef(new Animated.Value(0)).current;
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const modalScale = useRef(new Animated.Value(0.9)).current;
  const successScale = useRef(new Animated.Value(0)).current;
  const successOpacity = useRef(new Animated.Value(0)).current;
  const floatingY = useRef(new Animated.Value(0)).current;
  const progressWidth = useRef(new Animated.Value(0)).current;

  // Entrance animations
  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 500, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
      Animated.timing(headerTranslateY, { toValue: 0, duration: 500, useNativeDriver: true, easing: Easing.out(Easing.back(1.2)) }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 500, delay: 120, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
      Animated.timing(cardTranslateY, { toValue: 0, duration: 500, delay: 120, useNativeDriver: true, easing: Easing.out(Easing.back(1.1)) }),
    ]).start();
  }, [headerOpacity, headerTranslateY, cardOpacity, cardTranslateY]);

  // Floating animation for empty state
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(floatingY, { toValue: -8, duration: 2000, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
        Animated.timing(floatingY, { toValue: 8, duration: 2000, useNativeDriver: true, easing: Easing.inOut(Easing.sin) }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [floatingY]);

  // Modal animations
  useEffect(() => {
    if (showTimePicker || showFrequencyPicker || showPriorityPicker || showSnoozePicker || showCategoryPicker) {
      overlayOpacity.setValue(0);
      modalScale.setValue(0.9);
      Animated.parallel([
        Animated.timing(overlayOpacity, { toValue: 1, duration: 200, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
        Animated.spring(modalScale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 6 }),
      ]).start();
    }
  }, [showTimePicker, showFrequencyPicker, showPriorityPicker, showSnoozePicker, showCategoryPicker, overlayOpacity, modalScale]);

  const completedCount = reminders.filter(r => r.isCompleted).length;
  const progress = reminders.length > 0 ? completedCount / reminders.length : 0;

  // Apply search & filter — this is what the list actually renders
  const filteredReminders = React.useMemo(() => {
    let filtered = filterReminders(reminders, filterType);
    if (searchQuery) {
      filtered = searchReminders(filtered, searchQuery);
    }
    return filtered;
  }, [reminders, filterType, searchQuery]);

  const emptyMessage =
    searchQuery.trim()
      ? `No reminders match "${searchQuery.trim()}"`
      : filterType === 'completed'
        ? 'No completed reminders yet'
        : filterType === 'overdue'
          ? 'Nothing overdue — nice'
          : filterType === 'today'
            ? 'No reminders for today'
            : filterType === 'active'
              ? 'No active reminders'
              : 'No reminders yet. Add your first one above.';

  const nextReminder = React.useMemo(() => getNextReminder(filteredReminders), [filteredReminders]);

  // Progress bar animation
  useEffect(() => {
    Animated.timing(progressWidth, {
      toValue: progress,
      duration: 600,
      useNativeDriver: false,
      easing: Easing.out(Easing.cubic),
    }).start();
  }, [progress, progressWidth]);

  const handleThemeToggle = useCallback(() => {
    Animated.timing(themeRotate, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
      easing: Easing.out(Easing.cubic),
    }).start(() => themeRotate.setValue(0));
    toggleTheme();
  }, [themeRotate, toggleTheme]);

  const themeRotateInterpolate = themeRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleTimePress = useCallback(() => setShowTimePicker(true), []);
  const handleTimeCancel = useCallback(() => setShowTimePicker(false), []);
  const handleTimeConfirm = useCallback((hours: number, minutes: number) => {
    const h = String(hours).padStart(2, '0');
    const m = String(minutes).padStart(2, '0');
    setTime(`${h}:${m}`);
    setShowTimePicker(false);
  }, []);

  const handleSave = useCallback(async () => {
    if (!message.trim()) {
      Alert.alert('Required', 'Please enter a reminder');
      return;
    }
    if (!time) {
      Alert.alert('Required', 'Please select a time');
      return;
    }

    setIsSaving(true);
    try {
      await addReminder(message.trim(), time, frequency, priority, category, notes);
      setMessage('');
      setTime('');
      setFrequency('once');
      setPriority('normal');
      setCategory('');
      setNotes('');

      successScale.setValue(0);
      successOpacity.setValue(1);
      setShowSuccess(true);
      Animated.parallel([
        Animated.spring(successScale, { toValue: 1, useNativeDriver: true, speed: 18, bounciness: 12 }),
        Animated.timing(successOpacity, { toValue: 0, duration: 700, delay: 300, useNativeDriver: true }),
      ]).start(() => setShowSuccess(false));
    } catch (e) {
      Alert.alert('Error', 'Failed to save reminder');
    } finally {
      setIsSaving(false);
    }
  }, [message, time, frequency, priority, addReminder, successScale, successOpacity]);

  const handleSnooze = useCallback(async (reminderId: string, minutes: number) => {
    const reminder = reminders.find(r => r.id === reminderId);
    if (!reminder) return;
    // Re-time in place so the reminder keeps its frequency and priority
    await updateReminder(reminderId, snoozeTime(reminder, minutes));
    setShowSnoozePicker(null);
  }, [reminders, updateReminder]);

  const modalTransform = { transform: [{ scale: modalScale }] };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Success overlay */}
      {showSuccess && (
        <Animated.View pointerEvents="none" style={{
          position: 'absolute', top: '40%', left: '50%', marginLeft: -35, zIndex: 100,
          opacity: successOpacity, transform: [{ scale: successScale }],
        }}>
          <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center' }}>
            <ThemedText style={{ color: '#FFF', fontSize: 36, fontWeight: '700' }}>✓</ThemedText>
          </View>
        </Animated.View>
      )}

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
        {/* Header with fade-slide entrance + rotating theme toggle */}
        <Animated.View style={{
          marginBottom: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
          opacity: headerOpacity, transform: [{ translateY: headerTranslateY }],
        }}>
          <ThemedText type="title" style={{ color: colors.text }}>Reminders</ThemedText>
          <Pressable
            style={{ padding: 10, borderRadius: 12, backgroundColor: colors.surface }}
            onPress={handleThemeToggle}
            accessibilityLabel={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            <Animated.View style={{ transform: [{ rotate: themeRotateInterpolate }] }}>
              <ThemedText type="smallBold" style={{ color: colors.tint }}>
                {mode === 'light' ? 'D' : 'L'}
              </ThemedText>
            </Animated.View>
          </Pressable>
        </Animated.View>

        {/* Add Reminder Card with entrance animation */}
        <Animated.View style={{
          marginBottom: 24, padding: 16, borderRadius: 16, backgroundColor: colors.surface,
          opacity: cardOpacity, transform: [{ translateY: cardTranslateY }],
        }}>
          <ThemedText type="smallBold" style={{ color: colors.textSecondary, marginBottom: 12 }}>
            Add New Reminder
          </ThemedText>

          <TextInput
            style={{
              fontSize: 17, paddingVertical: 12, paddingHorizontal: 0, color: colors.text,
              borderBottomWidth: 1, borderBottomColor: colors.border, marginBottom: 12,
            }}
            placeholder="What do you need to remember?"
            value={message}
            onChangeText={setMessage}
            placeholderTextColor={colors.textTertiary}
            autoCapitalize="sentences"
            autoFocus
            returnKeyType="next"
          />

          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            <AnimatedPressable
              style={{
                flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10,
                borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background,
              }}
              onPress={handleTimePress}
            >
              <ThemedText type="smallBold" style={{ color: colors.tint, fontSize: 16 }}>
                {time || 'Set Time'}
              </ThemedText>
            </AnimatedPressable>
            <AnimatedPressable
              style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10,
                borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background,
              }}
              onPress={() => setShowFrequencyPicker(true)}
            >
              <ThemedText type="smallBold" style={{ color: colors.tint, fontSize: 16 }}>
                {frequency === 'once' ? 'Once' : frequency}
              </ThemedText>
            </AnimatedPressable>
            <AnimatedPressable
              style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10,
                borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background,
              }}
              onPress={() => setShowPriorityPicker(true)}
            >
              <ThemedText type="smallBold" style={{ color: colors.tint, fontSize: 16 }}>
                {priority === 'normal' ? 'Normal' : priority}
              </ThemedText>
            </AnimatedPressable>
            <AnimatedPressable
              style={{
                flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10,
                borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background,
              }}
              onPress={() => setShowCategoryPicker(true)}
            >
              <ThemedText type="smallBold" style={{ color: colors.tint, fontSize: 16 }}>
                {category || 'Category'}
              </ThemedText>
            </AnimatedPressable>
          </View>

          <TextInput
            style={{ marginTop: 12, fontSize: 16, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, color: colors.text }}
            placeholder="Add notes (optional)"
            value={notes}
            onChangeText={setNotes}
            placeholderTextColor={colors.textTertiary}
            multiline
          />

          <AnimatedPressable
            style={{
              paddingVertical: 14, borderRadius: 12,
              backgroundColor: isSaving ? colors.tintMuted : colors.tint, alignItems: 'center',
            }}
            onPress={handleSave}
          >
            <ThemedText style={{ color: colors.background, fontSize: 17, fontWeight: '600' }}>
              {isSaving ? 'Saving…' : 'Save Reminder'}
            </ThemedText>
          </AnimatedPressable>
        </Animated.View>

        {/* Notification permission banner */}
        {!notifDismissed && !notifGranted && (
          <Animated.View style={{ marginBottom: 16, padding: 12, borderRadius: 10, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <ThemedText type="small" style={{ color: colors.text, flex: 1 }}>
              Enable notifications for timely reminders
            </ThemedText>
            <AnimatedPressable onPress={handleRequestNotifPermission} style={{ paddingVertical: 4, paddingHorizontal: 10, borderRadius: 8, backgroundColor: colors.tint }}>
              <ThemedText type="small" style={{ color: colors.background }}>Allow</ThemedText>
            </AnimatedPressable>
            <AnimatedPressable onPress={() => setNotifDismissed(true)} style={{ paddingVertical: 4, paddingHorizontal: 8 }}>
              <ThemedText type="small" style={{ color: colors.textTertiary }}>✕</ThemedText>
            </AnimatedPressable>
          </Animated.View>
        )}

        {/* Next up card */}
        {nextReminder && !nextReminder.isCompleted && (
          <Animated.View style={{ marginBottom: 16, padding: 16, borderRadius: 16, backgroundColor: priorityColor(nextReminder.priority), opacity: cardOpacity }}>
            <ThemedText type="smallBold" style={{ color: '#FFF', marginBottom: 4 }}>
              Next up
            </ThemedText>
            <ThemedText style={{ color: '#FFF', fontSize: 17, fontWeight: '500' }}>
              {nextReminder.message}
            </ThemedText>
            <ThemedText type="small" style={{ color: 'rgba(255,255,255,0.9)' }}>
              {nextReminder.time}
            </ThemedText>
          </Animated.View>
        )}

        {/* Animated Progress Bar */}
        {reminders.length > 0 && (
          <Animated.View style={{ marginBottom: 20, opacity: cardOpacity }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <ThemedText type="small" style={{ color: colors.textSecondary }}>
                {completedCount} of {reminders.length} done
              </ThemedText>
              <ThemedText type="smallBold" style={{ color: colors.tint }}>
                {Math.round(progress * 100)}%
              </ThemedText>
            </View>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.border, overflow: 'hidden' }}>
              <Animated.View style={{
                height: '100%', backgroundColor: colors.tint,
                width: progressWidth.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
              }} />
            </View>
          </Animated.View>
        )}

        {/* Reminders List with staggered entrance */}
        {/* Search & Filter Bar */}
        <Animated.View style={{ marginBottom: 16, opacity: cardOpacity }}>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search reminders..."
            colors={colors}
          />
          <FilterTabs
            active={filterType}
            onTabPress={setFilterType}
            colors={colors}
          />
        </Animated.View>

        {filteredReminders.length > 0 ? (
          <View>
            <ThemedText type="smallBold" style={{ color: colors.text, marginBottom: 12 }}>
              {filteredReminders.length} {filteredReminders.length === 1 ? 'Reminder' : 'Reminders'}
              {(searchQuery || filterType !== 'all') && reminders.length !== filteredReminders.length
                ? ` of ${reminders.length}`
                : ''}
            </ThemedText>
            {filteredReminders.map((item, index) => (
              <ReminderItem
                key={item.id}
                item={item}
                index={index}
                colors={colors}
                onToggle={() => toggleReminder(item.id)}
                onDelete={() => deleteReminder(item.id)}
                onSnooze={() => setShowSnoozePicker(item.id)}
                onEdit={() => handleEditOpen(item)}
              />
            ))}
          </View>
        ) : (
          <Animated.View style={{ marginTop: 24, transform: [{ translateY: floatingY }] }}>
            <EmptyState message={emptyMessage} textColor={colors.textTertiary} />
          </Animated.View>
        )}
      </ScrollView>

      {/* Modals with scale + fade animation */}
      {showTimePicker && (
        <Modal transparent visible={showTimePicker} onRequestClose={handleTimeCancel} animationType="fade">
          <Pressable style={[styles.modalOverlay, { opacity: overlayOpacity }]} onPress={handleTimeCancel}>
            <Animated.View style={[styles.modalContent, { backgroundColor: colors.surfaceElevated }, modalTransform]}>
              <ThemedText type="subtitle" style={{ color: colors.text, marginBottom: 16 }}>Select Time</ThemedText>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <ThemedText type="smallBold" style={{ color: colors.textSecondary, marginBottom: 8, textAlign: 'center' }}>
                    Hours
                  </ThemedText>
                  <ScrollView style={{ maxHeight: 240 }} nestedScrollEnabled>
                    {Array.from({ length: 24 }, (_, h) => (
                      <AnimatedPressable
                        key={`h-${h}`}
                        style={{
                          paddingVertical: 10,
                          paddingHorizontal: 12,
                          borderRadius: 8,
                          backgroundColor: pickerHour === h ? colors.tintMuted : colors.background,
                          marginBottom: 4,
                        }}
                        onPress={() => setPickerHour(h)}
                      >
                        <ThemedText type="smallBold" style={{ color: pickerHour === h ? colors.tint : colors.text, textAlign: 'center' }}>
                          {String(h).padStart(2, '0')}
                        </ThemedText>
                      </AnimatedPressable>
                    ))}
                  </ScrollView>
                </View>
                <View style={{ flex: 1 }}>
                  <ThemedText type="smallBold" style={{ color: colors.textSecondary, marginBottom: 8, textAlign: 'center' }}>
                    Minutes
                  </ThemedText>
                  <ScrollView style={{ maxHeight: 240 }} nestedScrollEnabled>
                    {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map(m => (
                      <AnimatedPressable
                        key={`m-${m}`}
                        style={{
                          paddingVertical: 10,
                          paddingHorizontal: 12,
                          borderRadius: 8,
                          backgroundColor: pickerMinute === m ? colors.tintMuted : colors.background,
                          marginBottom: 4,
                        }}
                        onPress={() => setPickerMinute(m)}
                      >
                        <ThemedText type="smallBold" style={{ color: pickerMinute === m ? colors.tint : colors.text, textAlign: 'center' }}>
                          {String(m).padStart(2, '0')}
                        </ThemedText>
                      </AnimatedPressable>
                    ))}
                  </ScrollView>
                </View>
              </View>
              <AnimatedPressable style={[styles.modalButton, { backgroundColor: colors.tint }]} onPress={() => handleTimeConfirm(pickerHour, pickerMinute)}>
                <ThemedText type="smallBold" style={{ color: colors.background, textAlign: 'center' }}>Done</ThemedText>
              </AnimatedPressable>
            </Animated.View>
          </Pressable>
        </Modal>
      )}

      {showFrequencyPicker && (
        <Modal transparent visible={showFrequencyPicker} onRequestClose={() => setShowFrequencyPicker(false)} animationType="fade">
          <Pressable style={[styles.modalOverlay, { opacity: overlayOpacity }]} onPress={() => setShowFrequencyPicker(false)}>
            <Animated.View style={[styles.modalContent, { backgroundColor: colors.surfaceElevated }, modalTransform]}>
              <ThemedText type="subtitle" style={{ color: colors.text, marginBottom: 16 }}>Repeat Frequency</ThemedText>
              {FREQUENCY_OPTIONS.map((option) => (
                <AnimatedPressable
                  key={option.value}
                  style={{ paddingVertical: 14, paddingHorizontal: 16, borderRadius: 10, backgroundColor: frequency === option.value ? colors.tintMuted : colors.background, marginBottom: 6 }}
                  onPress={() => { setFrequency(option.value as ReminderFrequency); setShowFrequencyPicker(false); }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <ThemedText type="default" style={{ color: colors.text }}>{option.label}</ThemedText>
                    {frequency === option.value && <ThemedText type="smallBold" style={{ color: colors.tint }}>✓</ThemedText>}
                  </View>
                </AnimatedPressable>
              ))}
              <AnimatedPressable style={[styles.modalButton, { backgroundColor: colors.surface }]} onPress={() => setShowFrequencyPicker(false)}>
                <ThemedText type="smallBold" style={{ color: colors.textSecondary, textAlign: 'center' }}>Cancel</ThemedText>
              </AnimatedPressable>
            </Animated.View>
          </Pressable>
        </Modal>
      )}

      {showPriorityPicker && (
        <Modal transparent visible={showPriorityPicker} onRequestClose={() => setShowPriorityPicker(false)} animationType="fade">
          <Pressable style={[styles.modalOverlay, { opacity: overlayOpacity }]} onPress={() => setShowPriorityPicker(false)}>
            <Animated.View style={[styles.modalContent, { backgroundColor: colors.surfaceElevated }, modalTransform]}>
              <ThemedText type="subtitle" style={{ color: colors.text, marginBottom: 16 }}>Priority</ThemedText>
              {PRIORITY_OPTIONS.map((option) => (
                <AnimatedPressable
                  key={option.value}
                  style={{ paddingVertical: 14, paddingHorizontal: 16, borderRadius: 10, backgroundColor: priority === option.value ? colors.tintMuted : colors.background, marginBottom: 6, flexDirection: 'row', alignItems: 'center', gap: 8 }}
                  onPress={() => { setPriority(option.value); setShowPriorityPicker(false); }}
                >
                  <View style={[styles.badge, { backgroundColor: option.color }]} />
                  <ThemedText type="default" style={{ color: colors.text }}>{option.label}</ThemedText>
                  {priority === option.value && <ThemedText type="smallBold" style={{ color: colors.tint }}>✓</ThemedText>}
                </AnimatedPressable>
              ))}
              <AnimatedPressable style={[styles.modalButton, { backgroundColor: colors.surface }]} onPress={() => setShowPriorityPicker(false)}>
                <ThemedText type="smallBold" style={{ color: colors.textSecondary, textAlign: 'center' }}>Cancel</ThemedText>
              </AnimatedPressable>
            </Animated.View>
          </Pressable>
        </Modal>
      )}

      {showCategoryPicker && (
        <Modal transparent visible={showCategoryPicker} onRequestClose={() => setShowCategoryPicker(false)} animationType="fade">
          <Pressable style={[styles.modalOverlay, { opacity: overlayOpacity }]} onPress={() => setShowCategoryPicker(false)}>
            <Animated.View style={[styles.modalContent, { backgroundColor: colors.surfaceElevated }, modalTransform]}>
              <ThemedText type="subtitle" style={{ color: colors.text, marginBottom: 16 }}>Category</ThemedText>
              {DEFAULT_CATEGORIES.map((option) => (
                <AnimatedPressable
                  key={option.id}
                  style={{ paddingVertical: 14, paddingHorizontal: 16, borderRadius: 10, backgroundColor: option.color, marginBottom: 6, flexDirection: 'row', alignItems: 'center', gap: 8 }}
                  onPress={() => { setCategory(option.id); setShowCategoryPicker(false); }}
                >
                  <View style={[styles.badge, { backgroundColor: option.color }]} />
                  <ThemedText type="default" style={{ color: colors.text }}>{option.name}</ThemedText>
                  {category === option.id && <ThemedText type="smallBold" style={{ color: colors.tint }}>✓</ThemedText>}
                </AnimatedPressable>
              ))}
              <AnimatedPressable style={[styles.modalButton, { backgroundColor: colors.surface }]} onPress={() => setShowCategoryPicker(false)}>
                <ThemedText type="smallBold" style={{ color: colors.textSecondary, textAlign: 'center' }}>Cancel</ThemedText>
              </AnimatedPressable>
            </Animated.View>
          </Pressable>
        </Modal>
      )}

      {editing && (
        <Modal transparent visible={!!editing} onRequestClose={() => setEditing(null)} animationType="fade">
          <Pressable style={styles.modalOverlay} onPress={() => setEditing(null)}>
            <Animated.View style={[styles.modalContent, { backgroundColor: colors.surfaceElevated }]}>
              <ThemedText type="subtitle" style={{ color: colors.text, marginBottom: 16 }}>Edit Reminder</ThemedText>
              <TextInput
                style={{ fontSize: 17, paddingVertical: 12, color: colors.text, borderBottomWidth: 1, borderBottomColor: colors.border, marginBottom: 12 }}
                placeholder="Reminder message"
                value={editMessage}
                onChangeText={setEditMessage}
                placeholderTextColor={colors.textTertiary}
                autoCapitalize="sentences"
              />
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
                <AnimatedPressable style={{ flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, alignItems: 'center' }} onPress={handleTimePress}>
                  <ThemedText type="smallBold" style={{ color: colors.tint, fontSize: 16 }}>{time || 'Set Time'}</ThemedText>
                </AnimatedPressable>
                <AnimatedPressable style={{ flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, alignItems: 'center' }} onPress={() => setShowFrequencyPicker(true)}>
                  <ThemedText type="smallBold" style={{ color: colors.tint, fontSize: 16 }}>{frequency === 'once' ? 'Once' : frequency}</ThemedText>
                </AnimatedPressable>
                <AnimatedPressable style={{ flex: 1, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, alignItems: 'center' }} onPress={() => setShowCategoryPicker(true)}>
                  <ThemedText type="smallBold" style={{ color: colors.tint, fontSize: 16 }}>{category || 'Category'}</ThemedText>
                </AnimatedPressable>
              </View>
              <TextInput
                style={{ marginTop: 12, fontSize: 16, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background, color: colors.text }}
                placeholder="Add notes (optional)"
                value={notes}
                onChangeText={setNotes}
                placeholderTextColor={colors.textTertiary}
                multiline
              />
              <AnimatedPressable style={[styles.modalButton, { backgroundColor: colors.tint }]} onPress={handleEditSave}>
                <ThemedText type="smallBold" style={{ color: colors.background, textAlign: 'center' }}>{isSaving ? 'Saving…' : 'Save Changes'}</ThemedText>
              </AnimatedPressable>
            </Animated.View>
          </Pressable>
        </Modal>
      )}

      {showSnoozePicker && (
        <Modal transparent visible={!!showSnoozePicker} onRequestClose={() => setShowSnoozePicker(null)} animationType="fade">
          <Pressable style={[styles.modalOverlay, { opacity: overlayOpacity }]} onPress={() => setShowSnoozePicker(null)}>
            <Animated.View style={[styles.modalContent, { backgroundColor: colors.surfaceElevated }, modalTransform]}>
              <ThemedText type="subtitle" style={{ color: colors.text, marginBottom: 16 }}>Snooze for...</ThemedText>
              {SNOOZE_OPTIONS.map((option) => (
                <AnimatedPressable
                  key={option.label}
                  style={{ paddingVertical: 14, paddingHorizontal: 16, borderRadius: 10, backgroundColor: colors.background, marginBottom: 6 }}
                  onPress={() => handleSnooze(showSnoozePicker, option.minutes)}
                >
                  <ThemedText type="default" style={{ color: colors.text }}>{option.label}</ThemedText>
                </AnimatedPressable>
              ))}
              <AnimatedPressable style={[styles.modalButton, { backgroundColor: colors.surface }]} onPress={() => setShowSnoozePicker(null)}>
                <ThemedText type="smallBold" style={{ color: colors.textSecondary, textAlign: 'center' }}>Cancel</ThemedText>
              </AnimatedPressable>
            </Animated.View>
          </Pressable>
        </Modal>
      )}
    </SafeAreaView>
  );
}

/**
 * Reminder item with staggered slide-in entrance and press feedback animations
 */
function ReminderItem({ item, index, colors, onToggle, onDelete, onSnooze, onEdit }: {
  item: Reminder;
  index: number;
  colors: { [key: string]: string };
  onToggle: () => void;
  onDelete: () => void;
  onSnooze: () => void;
  onEdit: () => void;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(40)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 400, delay: index * 60, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
      Animated.timing(translateX, { toValue: 0, duration: 450, delay: index * 60, useNativeDriver: true, easing: Easing.out(Easing.back(1.1)) }),
    ]).start();
  }, [opacity, translateX, index]);

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 40, bounciness: 4 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 30, bounciness: 8 }).start();
  };

  return (
    <Animated.View style={{ opacity, transform: [{ translateX }, { scale }], marginBottom: 8 }}>
      <Pressable
        style={{ padding: 16, borderRadius: 12, backgroundColor: colors.surfaceElevated }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onToggle}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1, flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
            {/* Priority dot */}
            <View style={[styles.badge, { marginTop: 8, backgroundColor: priorityColor(item.priority) }]} />
            <View style={{ flex: 1 }}>
              <ThemedText style={[
                { fontSize: 17, lineHeight: 22, color: colors.text },
                item.isCompleted && { textDecorationLine: 'line-through' as const, color: colors.textTertiary },
              ]}>
                {item.message}
              </ThemedText>
              <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                {item.time && <ThemedText type="small" style={{ color: colors.textTertiary, marginTop: 4 }}>{item.time}</ThemedText>}
                {item.frequency && item.frequency !== 'once' && (
                  <ThemedText type="small" style={{ color: colors.textTertiary }}>{item.frequency}</ThemedText>
                )}
                {item.category && (
                  <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, backgroundColor: DEFAULT_CATEGORIES.find(c => c.value === item.category)?.color || colors.surface }}>
                    <ThemedText type="small" style={{ color: '#FFF', fontSize: 12 }}>{item.category}</ThemedText>
                  </View>
                )}
              </View>
              {item.notes && (
                <ThemedText type="small" style={{ color: colors.textSecondary, marginTop: 4 }}>{item.notes}</ThemedText>
              )}
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {!item.isCompleted && (
              <>
                <AnimatedPressable style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, backgroundColor: colors.surface }} onPress={onSnooze}>
                  <ThemedText type="small" style={{ color: colors.tint }}>Snooze</ThemedText>
                </AnimatedPressable>
                <AnimatedPressable style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, backgroundColor: colors.surface }} onPress={onEdit}>
                  <ThemedText type="small" style={{ color: colors.tint }}>Edit</ThemedText>
                </AnimatedPressable>
              </>
            )}
            <AnimatedPressable style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, backgroundColor: colors.surface }} onPress={onToggle}>
              <ThemedText type="small" style={{ color: item.isCompleted ? colors.success : colors.tint }}>
                {item.isCompleted ? 'Done' : 'Active'}
              </ThemedText>
            </AnimatedPressable>
            <AnimatedPressable style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, backgroundColor: colors.surface }} onPress={onDelete}>
              <ThemedText type="small" style={{ color: colors.destructive }}>Delete</ThemedText>
            </AnimatedPressable>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 16,
  },
  modalContent: {
    padding: 24,
    borderRadius: 16,
    maxHeight: '80%',
  },
  modalButton: {
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 12,
  },
  badge: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

registerRootComponent(ReminderScreen);
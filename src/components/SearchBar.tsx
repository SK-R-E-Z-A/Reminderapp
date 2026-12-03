import React from 'react';
import { TextInput, View, Pressable, StyleSheet } from 'react-native';
import { ThemedText } from './themed-text';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  colors: { [key: string]: string };
}

export function SearchBar({ value, onChangeText, placeholder = 'Search reminders...', colors }: SearchBarProps) {
  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <ThemedText type="small" style={{ color: colors.textTertiary, marginRight: 8, fontSize: 18 }}>⌕</ThemedText>
      <TextInput
        style={[styles.input, { color: colors.text }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        autoCorrect={false}
      />
      {value.length > 0 && (
        <Pressable onPress={() => onChangeText('')} style={styles.clearButton}>
          <ThemedText type="small" style={{ color: colors.textTertiary }}>⌫</ThemedText>
        </Pressable>
      )}
      {value.length > 0 && (
        <Pressable
          onPress={() => onChangeText('')}
          style={[styles.clearAllButton, { backgroundColor: colors.tintMuted }]}
        >
          <ThemedText type="small" style={{ color: colors.tint, fontSize: 16 }}>Clear All</ThemedText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  clearAllButton: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginLeft: 8,
  },
});
import React from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import { ThemedText } from './themed-text';

export type FilterType = 'all' | 'active' | 'completed';

interface FilterTabsProps {
  active: FilterType;
  onTabPress: (filter: FilterType) => void;
  colors: { [key: string]: string };
}

export function FilterTabs({ active, onTabPress, colors }: FilterTabsProps) {
  const tabs = [
    { id: 'all' as FilterType, label: 'All' },
    { id: 'active' as FilterType, label: 'Active' },
    { id: 'completed' as FilterType, label: 'Completed' },
  ];

  return (
    <View style={[styles.container, { borderColor: colors.border }]}>
      {tabs.map((tab) => (
        <Pressable
          key={tab.id}
          onPress={() => onTabPress(tab.id)}
          style={({ pressed }: { pressed: boolean }) => [
            styles.tab,
            { backgroundColor: active === tab.id ? colors.tintMuted : pressed ? colors.surface : 'transparent' },
          ]}
        >
          <ThemedText
            type="smallBold"
            style={[
              styles.tabText,
              { color: active === tab.id ? colors.tint : colors.textSecondary },
            ]}
          >
            {tab.label}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
  },
});
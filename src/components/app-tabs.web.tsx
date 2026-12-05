import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import type { ComponentRef, Ref } from 'react';
import { Pressable, View, StyleSheet, useWindowDimensions } from 'react-native';

import { MaxContentWidth, Spacing } from '@/constants/theme';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

// Sub această lățime (în pixeli) suntem pe un ecran îngust, de telefon: bara devine compactă.
const LATIME_INGUSTA = 600;

// Hook mic: `true` când fereastra e îngustă. Se recalculează când se rotește ecranul.
function useEcranIngust() {
  const { width } = useWindowDimensions();
  return width < LATIME_INGUSTA;
}

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href="/" asChild>
            <TabButton>Anunțuri</TabButton>
          </TabTrigger>
          <TabTrigger name="cauta" href="/cauta" asChild>
            <TabButton>Caută</TabButton>
          </TabTrigger>
          <TabTrigger name="adauga" href="/adauga" asChild>
            <TabButton>Adaugă</TabButton>
          </TabTrigger>
          <TabTrigger name="cont" href="/cont" asChild>
            <TabButton>Cont</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({ children, isFocused, ref, ...props }: TabTriggerSlotProps) {
  const ingust = useEcranIngust();
  return (
    <Pressable
      {...props}
      // Expo Router declară ref-ul ca fiind pentru `View`, dar Pressable așteaptă
      // alt tip. E o nepotrivire în tipurile librăriei; la rulare funcționează.
      ref={ref as Ref<ComponentRef<typeof Pressable>>}
      // Pe telefon, cele 4 butoane împart lățimea în mod egal (`flex: 1`).
      style={({ pressed }) => [ingust && styles.tabButtonIngust, pressed && styles.pressed]}>
      <ThemedView
        type={isFocused ? 'backgroundSelected' : 'backgroundElement'}
        style={[styles.tabButtonView, ingust && styles.tabButtonViewIngust]}>
        <ThemedText
          type="small"
          themeColor={isFocused ? 'text' : 'textSecondary'}
          numberOfLines={1}
          style={styles.tabButtonText}>
          {children}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const ingust = useEcranIngust();
  return (
    <View {...props} style={[styles.tabListContainer, ingust && styles.tabListContainerIngust]}>
      <ThemedView
        type="backgroundElement"
        style={[styles.innerContainer, ingust && styles.innerContainerIngust]}>
        {/* Pe telefon nu e loc și pentru nume: îl arătăm doar pe ecrane late. */}
        {!ingust && (
          <ThemedText type="smallBold" style={styles.brandText}>
            Anunțuri agricole
          </ThemedText>
        )}

        {props.children}
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    width: '100%',
    padding: Spacing.three,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  innerContainer: {
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.five,
    borderRadius: Spacing.five,
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: 1,
    gap: Spacing.two,
    maxWidth: MaxContentWidth,
  },
  tabListContainerIngust: {
    padding: Spacing.two,
  },
  innerContainerIngust: {
    paddingHorizontal: Spacing.two,
    gap: Spacing.one,
  },
  brandText: {
    marginRight: 'auto',
  },
  pressed: {
    opacity: 0.7,
  },
  tabButtonView: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  tabButtonIngust: {
    flex: 1,
  },
  tabButtonViewIngust: {
    paddingHorizontal: Spacing.one,
    paddingVertical: Spacing.two,
  },
  tabButtonText: {
    textAlign: 'center',
  },
});

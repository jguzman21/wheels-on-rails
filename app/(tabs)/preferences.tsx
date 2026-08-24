import { useCallback, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';

import {
  loadPreferences,
  savePreferences,
} from '../../storage/preferences';

const PRIMARY = '#0052CC';
const PRIMARY_DARK = '#003D99';
const PRIMARY_LIGHT = '#E8F0FE';
const PRIMARY_TINT = '#C5D8FF';

const TEXT_PRIMARY = '#001B4D';
const TEXT_SECONDARY = '#3D5280';
const TEXT_MUTED = '#6B82A8';

const BACKGROUND = '#FFFFFF';
const CARD_BG = '#FFFFFF';
const BORDER = '#D0DCF0';

type Preferences = {
  mobility_device:
    | 'manual_wheelchair'
    | 'power_wheelchair'
    | 'walker'
    | 'cane';

  stairs_comfort:
    | 'no_stairs'
    | 'comfortable_with_stairs';

  max_walking_minutes: number;

  transfer_preference: string;

  elevator_requirement:
    | 'must_have'
    | 'prefer_but_stairs_okay'
    | 'escalator_okay';

  avoid_ramps: boolean;
  avoid_long_underground_walks: boolean;
  prefer_fewer_entrances: boolean;
};

const DEFAULT_PREFS: Preferences = {
  mobility_device: 'manual_wheelchair',
  stairs_comfort: 'no_stairs',
  max_walking_minutes: 0,
  transfer_preference: 'minimize_transfers',
  elevator_requirement: 'must_have',
  avoid_ramps: false,
  avoid_long_underground_walks: false,
  prefer_fewer_entrances: false,
};

type SectionKey =
  | 'mobility'
  | 'stairs'
  | 'walking'
  | 'elevators'
  | 'other';

type SectionHeaderProps = {
  sectionKey: SectionKey;
  title: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  expanded: boolean;
  onPress: () => void;
};

function SectionHeader({
  title,
  icon,
  expanded,
  onPress,
}: SectionHeaderProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.sectionHeader,
        expanded && styles.sectionHeaderOpen,
      ]}
    >
      <View style={styles.sectionHeaderLeft}>
        <MaterialIcons
          name={icon}
          size={20}
          color={expanded ? PRIMARY : TEXT_SECONDARY}
        />

        <Text
          style={[
            styles.sectionHeaderText,
            expanded && styles.sectionHeaderTextOpen,
          ]}
        >
          {title}
        </Text>
      </View>

      <MaterialIcons
        name={expanded ? 'expand-less' : 'expand-more'}
        size={22}
        color={expanded ? PRIMARY : TEXT_MUTED}
      />
    </TouchableOpacity>
  );
}

type OptionRowProps = {
  label: string;
  description?: string;
  selected: boolean;
  onSelect: () => void;
};

function OptionRow({
  label,
  description,
  selected,
  onSelect,
}: OptionRowProps) {
  return (
    <TouchableOpacity
      onPress={onSelect}
      style={[
        styles.optionRow,
        selected && styles.optionRowSelected,
      ]}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
    >
      <View
        style={[
          styles.radioOuter,
          selected && styles.radioOuterSelected,
        ]}
      >
        {selected && <View style={styles.radioInner} />}
      </View>

      <View style={styles.optionTextContainer}>
        <Text
          style={[
            styles.optionLabel,
            selected && styles.optionLabelSelected,
          ]}
        >
          {label}
        </Text>

        {description && (
          <Text style={styles.optionDescription}>
            {description}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

type ToggleRowProps = {
  label: string;
  description?: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

function ToggleRow({
  label,
  description,
  value,
  onChange,
}: ToggleRowProps) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleTextContainer}>
        <Text style={styles.toggleLabel}>{label}</Text>

        {description && (
          <Text style={styles.optionDescription}>
            {description}
          </Text>
        )}
      </View>

      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{
          false: BORDER,
          true: PRIMARY_TINT,
        }}
        thumbColor={value ? PRIMARY : '#FFFFFF'}
      />
    </View>
  );
}

export default function PreferencesScreen() {
  const [prefs, setPrefs] =
    useState<Preferences>(DEFAULT_PREFS);

  const [saveMessage, setSaveMessage] = useState('');

  const [expanded, setExpanded] = useState<SectionKey[]>([
    'mobility',
  ]);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function loadSavedPreferences() {
        const savedPreferences =
          await loadPreferences(DEFAULT_PREFS);

        if (isActive) {
          setPrefs(savedPreferences);
        }
      }

      loadSavedPreferences();

      return () => {
        isActive = false;
      };
    }, [])
  );

  function toggleSection(section: SectionKey) {
    setExpanded((current) => {
      if (current.includes(section)) {
        return current.filter((item) => item !== section);
      }

      return [...current, section];
    });
  }

  function isExpanded(section: SectionKey) {
    return expanded.includes(section);
  }

  function updatePref<K extends keyof Preferences>(
    key: K,
    value: Preferences[K]
  ) {
    setPrefs((current) => {
      const next = {
        ...current,
        [key]: value,
      };

      if (
        key === 'mobility_device' &&
        (value === 'manual_wheelchair' ||
          value === 'power_wheelchair')
      ) {
        next.stairs_comfort = 'no_stairs';
        next.elevator_requirement = 'must_have';
      }

      return next;
    });
  }

  async function handleSave() {
    await savePreferences(prefs);

    setSaveMessage('Preferences saved');

    setTimeout(() => {
      setSaveMessage('');
    }, 2000);
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <MaterialIcons
          name="accessible"
          size={26}
          color={BACKGROUND}
        />

        <Text style={styles.headerTitle}>
          Accessibility Preferences
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.description}>
          Set your accessibility needs. Routes will be filtered
          to match.
        </Text>

        <View style={styles.sectionCard}>
          <SectionHeader
            sectionKey="mobility"
            title="Mobility Device"
            icon="accessible"
            expanded={isExpanded('mobility')}
            onPress={() => toggleSection('mobility')}
          />

          {isExpanded('mobility') && (
            <View style={styles.sectionContent}>
              <OptionRow
                label="Manual Wheelchair"
                description="Auto-sets: No stairs, Elevator required"
                selected={
                  prefs.mobility_device === 'manual_wheelchair'
                }
                onSelect={() =>
                  updatePref(
                    'mobility_device',
                    'manual_wheelchair'
                  )
                }
              />

              <OptionRow
                label="Power Wheelchair"
                description="Auto-sets: No stairs, Elevator required"
                selected={
                  prefs.mobility_device === 'power_wheelchair'
                }
                onSelect={() =>
                  updatePref(
                    'mobility_device',
                    'power_wheelchair'
                  )
                }
              />

              <OptionRow
                label="Walker / Rollator"
                selected={prefs.mobility_device === 'walker'}
                onSelect={() =>
                  updatePref('mobility_device', 'walker')
                }
              />

              <OptionRow
                label="Cane"
                selected={prefs.mobility_device === 'cane'}
                onSelect={() =>
                  updatePref('mobility_device', 'cane')
                }
              />
            </View>
          )}
        </View>

        <View style={styles.sectionCard}>
          <SectionHeader
            sectionKey="stairs"
            title="Stairs"
            icon="stairs"
            expanded={isExpanded('stairs')}
            onPress={() => toggleSection('stairs')}
          />

          {isExpanded('stairs') && (
            <View style={styles.sectionContent}>
              <OptionRow
                label="No stairs"
                selected={
                  prefs.stairs_comfort === 'no_stairs'
                }
                onSelect={() =>
                  updatePref('stairs_comfort', 'no_stairs')
                }
              />

              <OptionRow
                label="Comfortable with stairs"
                selected={
                  prefs.stairs_comfort ===
                  'comfortable_with_stairs'
                }
                onSelect={() =>
                  updatePref(
                    'stairs_comfort',
                    'comfortable_with_stairs'
                  )
                }
              />
            </View>
          )}
        </View>

        <View style={styles.sectionCard}>
          <SectionHeader
            sectionKey="walking"
            title="Walking Distance"
            icon="directions-walk"
            expanded={isExpanded('walking')}
            onPress={() => toggleSection('walking')}
          />

          {isExpanded('walking') && (
            <View style={styles.sectionContent}>
              <OptionRow
                label="No walking"
                selected={prefs.max_walking_minutes === 0}
                onSelect={() =>
                  updatePref('max_walking_minutes', 0)
                }
              />

              <OptionRow
                label="Maximum 5 minutes"
                selected={prefs.max_walking_minutes === 5}
                onSelect={() =>
                  updatePref('max_walking_minutes', 5)
                }
              />

              <OptionRow
                label="Maximum 10 minutes"
                selected={prefs.max_walking_minutes === 10}
                onSelect={() =>
                  updatePref('max_walking_minutes', 10)
                }
              />

              <OptionRow
                label="No walking restriction"
                selected={prefs.max_walking_minutes === -1}
                onSelect={() =>
                  updatePref('max_walking_minutes', -1)
                }
              />
            </View>
          )}
        </View>

        <View style={styles.sectionCard}>
          <SectionHeader
            sectionKey="elevators"
            title="Elevators"
            icon="elevator"
            expanded={isExpanded('elevators')}
            onPress={() => toggleSection('elevators')}
          />

          {isExpanded('elevators') && (
            <View style={styles.sectionContent}>
              <OptionRow
                label="Must have elevator"
                selected={
                  prefs.elevator_requirement === 'must_have'
                }
                onSelect={() =>
                  updatePref(
                    'elevator_requirement',
                    'must_have'
                  )
                }
              />

              <OptionRow
                label="Prefer elevator, stairs okay"
                selected={
                  prefs.elevator_requirement ===
                  'prefer_but_stairs_okay'
                }
                onSelect={() =>
                  updatePref(
                    'elevator_requirement',
                    'prefer_but_stairs_okay'
                  )
                }
              />

              <OptionRow
                label="Elevator or escalator okay"
                selected={
                  prefs.elevator_requirement ===
                  'escalator_okay'
                }
                onSelect={() =>
                  updatePref(
                    'elevator_requirement',
                    'escalator_okay'
                  )
                }
              />
            </View>
          )}
        </View>

        <View style={styles.sectionCard}>
          <SectionHeader
            sectionKey="other"
            title="Other Preferences"
            icon="tune"
            expanded={isExpanded('other')}
            onPress={() => toggleSection('other')}
          />

          {isExpanded('other') && (
            <View style={styles.sectionContent}>
              <ToggleRow
                label="Avoid ramps"
                description="Prefer flat routes over ramps"
                value={prefs.avoid_ramps}
                onChange={(value) =>
                  updatePref('avoid_ramps', value)
                }
              />

              <ToggleRow
                label="Avoid long underground walks"
                description="Skip routes with long transfer corridors"
                value={prefs.avoid_long_underground_walks}
                onChange={(value) =>
                  updatePref(
                    'avoid_long_underground_walks',
                    value
                  )
                }
              />

              <ToggleRow
                label="Prefer fewer station entrances"
                description="Routes with fewer entry/exit points"
                value={prefs.prefer_fewer_entrances}
                onChange={(value) =>
                  updatePref(
                    'prefer_fewer_entrances',
                    value
                  )
                }
              />
            </View>
          )}
        </View>

        <View style={styles.saveContainer}>
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
          >
            <Text style={styles.saveButtonText}>
              Save Preferences
            </Text>
          </TouchableOpacity>

          {saveMessage !== '' && (
            <Text style={styles.saveMessage}>
              {saveMessage}
            </Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F4F7FF',
  },

  header: {
    backgroundColor: PRIMARY,
    paddingTop: 54,
    paddingBottom: 16,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: BACKGROUND,
    marginLeft: 10,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: 30,
  },

  description: {
    fontSize: 14,
    color: TEXT_SECONDARY,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 12,
    lineHeight: 20,
  },

  sectionCard: {
    backgroundColor: CARD_BG,
    borderRadius: 14,
    marginHorizontal: 16,
    marginBottom: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: BORDER,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 18,
    backgroundColor: CARD_BG,
  },

  sectionHeaderOpen: {
    backgroundColor: PRIMARY_LIGHT,
  },

  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  sectionHeaderText: {
    fontSize: 16,
    fontWeight: '700',
    color: TEXT_PRIMARY,
    marginLeft: 10,
  },

  sectionHeaderTextOpen: {
    color: PRIMARY,
  },

  sectionContent: {
    borderTopWidth: 1,
    borderTopColor: BORDER,
  },

  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: CARD_BG,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
  },

  optionRowSelected: {
    backgroundColor: PRIMARY_LIGHT,
    borderLeftColor: PRIMARY,
  },

  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: BORDER,
    backgroundColor: BACKGROUND,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  radioOuterSelected: {
    borderColor: PRIMARY,
    backgroundColor: PRIMARY,
  },

  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: BACKGROUND,
  },

  optionTextContainer: {
    flex: 1,
  },

  optionLabel: {
    fontSize: 16,
    color: TEXT_PRIMARY,
    fontWeight: '400',
  },

  optionLabelSelected: {
    color: PRIMARY_DARK,
    fontWeight: '600',
  },

  optionDescription: {
    fontSize: 13,
    color: TEXT_MUTED,
    marginTop: 2,
  },

  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },

  toggleTextContainer: {
    flex: 1,
    marginRight: 16,
  },

  toggleLabel: {
    fontSize: 16,
    color: TEXT_PRIMARY,
    fontWeight: '500',
  },

  saveContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },

  saveButton: {
    backgroundColor: PRIMARY,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },

  saveButtonText: {
    fontSize: 17,
    fontWeight: '800',
    color: BACKGROUND,
  },

  saveMessage: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0A7A5C',
    textAlign: 'center',
    marginTop: 10,
  },
});
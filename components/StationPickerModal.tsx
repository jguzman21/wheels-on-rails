import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { MaterialIcons } from '@expo/vector-icons';

import { STATIONS } from '../data/stations';

const LINE_COLORS: Record<string, string> = {
  '1': '#EE352E',
  '2': '#EE352E',
  '3': '#EE352E',

  '4': '#00933C',
  '5': '#00933C',
  '6': '#00933C',

  '7': '#B933AD',

  A: '#0039A6',
  C: '#0039A6',
  E: '#0039A6',

  B: '#FF6319',
  D: '#FF6319',
  F: '#FF6319',

  G: '#996633',
  J: '#996633',
  Z: '#996633',

  L: '#A7A9AC',

  N: '#FCCC0A',
  Q: '#FCCC0A',
  R: '#FCCC0A',
  W: '#FCCC0A',

  S: '#808183',
};

type StationPickerModalProps = {
  visible: boolean;
  label: string;
  onClose: () => void;
  onSelect: (stationName: string) => void;

  // These are only used when the modal is choosing an origin.
  showCurrentLocation?: boolean;
  onSelectCurrentLocation?: () => void;
};

export default function StationPickerModal({
  visible,
  label,
  onClose,
  onSelect,
  showCurrentLocation = false,
  onSelectCurrentLocation,
}: StationPickerModalProps) {
  function handleCurrentLocationPress() {
    if (!onSelectCurrentLocation) {
      return;
    }

    onSelectCurrentLocation();
    onClose();
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Select {label}</Text>

            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
              accessibilityLabel="Close station picker"
            >
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView>
            {showCurrentLocation && (
              <TouchableOpacity
                style={[
                  styles.stationRow,
                  styles.currentLocationRow,
                ]}
                onPress={handleCurrentLocationPress}
                accessibilityLabel="Use current location as origin"
              >
                <View style={styles.currentLocationIcon}>
                  <MaterialIcons
                    name="my-location"
                    size={22}
                    color="#0052CC"
                  />
                </View>

                <View style={styles.stationInfo}>
                  <Text style={styles.currentLocationTitle}>
                    Current Location
                  </Text>

                  <Text style={styles.currentLocationSubtitle}>
                    Use your location and start from the nearest supported station
                  </Text>
                </View>

                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
            )}

            {STATIONS.map((station) => (
              <TouchableOpacity
                key={station.id}
                style={styles.stationRow}
                onPress={() => {
                  onSelect(station.name);
                  onClose();
                }}
              >
                <View style={styles.stationInfo}>
                  <Text style={styles.stationName}>
                    {station.name}
                  </Text>

                  <View style={styles.detailsRow}>
                    <View style={styles.linesContainer}>
                      {station.lines.map((line) => (
                        <View
                          key={line}
                          style={[
                            styles.lineBadge,
                            {
                              backgroundColor:
                                LINE_COLORS[line] || '#0039A6',
                            },
                          ]}
                        >
                          <Text style={styles.lineBadgeText}>
                            {line}
                          </Text>
                        </View>
                      ))}
                    </View>

                    <View
                      style={[
                        styles.accessibilityBadge,
                        station.fullyAccessible
                          ? styles.accessibleBadge
                          : styles.limitedBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.accessibilityText,
                          station.fullyAccessible
                            ? styles.accessibleText
                            : styles.limitedText,
                        ]}
                      >
                        {station.fullyAccessible
                          ? 'Accessible'
                          : 'Limited access'}
                      </Text>
                    </View>
                  </View>
                </View>

                <Text style={styles.chevron}>›</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },

  sheet: {
    backgroundColor: '#FFFFFF',
    maxHeight: '80%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#D0DCF0',
  },

  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#001B4D',
  },

  closeButton: {
    padding: 8,
  },

  closeText: {
    fontSize: 22,
    color: '#001B4D',
  },

  stationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#D0DCF0',
  },

  currentLocationRow: {
    backgroundColor: '#F7FAFF',
  },

  currentLocationIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#E8F0FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  currentLocationTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0052CC',
    marginBottom: 4,
  },

  currentLocationSubtitle: {
    fontSize: 12,
    color: '#3D5280',
    lineHeight: 17,
  },

  stationInfo: {
    flex: 1,
  },

  stationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#001B4D',
    marginBottom: 6,
  },

  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },

  linesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },

  lineBadge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },

  accessibilityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },

  accessibleBadge: {
    backgroundColor: '#E8F0FE',
  },

  limitedBadge: {
    backgroundColor: '#F5E6E6',
  },

  accessibilityText: {
    fontSize: 11,
    fontWeight: '600',
  },

  accessibleText: {
    color: '#003D99',
  },

  limitedText: {
    color: '#A30000',
  },

  chevron: {
    fontSize: 26,
    color: '#6B82A8',
    marginLeft: 10,
  },

  lineBadgeText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 11,
  },
});
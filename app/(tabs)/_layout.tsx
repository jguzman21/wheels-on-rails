import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { MaterialIcons } from '@expo/vector-icons';

const PRIMARY = '#0052CC';
const TEXT_MUTED = '#6B82A8';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,

        tabBarActiveTintColor: '#0052CC',
        tabBarInactiveTintColor: '#6B82A8',

        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#D0DCF0',
          height: 70,
          paddingTop: 6,
          paddingBottom: 8,
        },

        tabBarLabelStyle: {
         fontSize: 11,
         fontWeight: '600',
         marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Plan Route',
          tabBarIcon: ({ color }) => (
           <MaterialIcons
            name="map"
            size={24}
            color={color}
           />
          ),
        }}
      />

      <Tabs.Screen
        name="preferences"
        options={{
          title: 'Preferences',
          tabBarIcon: ({ color }) => (
           <MaterialIcons
            name="accessible"
            size={24}
            color={color}
           />
          ),
        }}
      />

      <Tabs.Screen
        name="saved"
        options={{
          title: 'Saved Routes',
          tabBarIcon: ({ color }) => (
           <MaterialIcons
            name="favorite"
            size={24}
            color={color}
           />
          ),
        }}
      />
    </Tabs>
  );
}
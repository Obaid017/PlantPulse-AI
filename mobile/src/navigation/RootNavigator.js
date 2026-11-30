
import React from 'react';
import {
  ActivityIndicator,
  View,
  Text,
} from 'react-native';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import {
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';

import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { supabaseConfigured } from '../services/supabaseClient';
import colors from '../constants/colors';

// Authentication screens
import SetupScreen from '../screens/SetupScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import SignInScreen from '../screens/SignInScreen';
import SignUpScreen from '../screens/SignUpScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';

// Main farmer screens
import HomeScreen from '../screens/HomeScreen';
import ScanScreen from '../screens/ScanScreen';
import HistoryScreen from '../screens/HistoryScreen';
import LearnScreen from '../screens/LearnScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Result screens
import ResultScreen from '../screens/ResultScreen';
import SavedScanDetailScreen from '../screens/SavedScanDetailScreen';
import TreatmentScreen from '../screens/TreatmentScreen';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function MainTabs() {
  const insets = useSafeAreaInsets();
  const icons = {
    Home: 'home-outline',
    Scan: 'camera-outline',
    History: 'time-outline',
    Learn: 'book-outline',
    Profile: 'person-outline',
  };
  const labeledTabOptions = {
    tabBarLabelPosition: 'below-icon',
    tabBarActiveTintColor: '#16803C',
    tabBarInactiveTintColor: '#5C6D62',
    tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
    tabBarIconStyle: { height: 32 },
    tabBarStyle: {
      height: 68 + insets.bottom,
      paddingTop: 7,
      paddingBottom: 8 + insets.bottom,
      backgroundColor: colors.white,
      borderTopColor: '#E3EAE4',
    },
  };

  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: '#84938A',

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },

        tabBarStyle: {
          height: 65,
          paddingTop: 7,
          paddingBottom: 7,
          backgroundColor: colors.white,
        },

        tabBarIcon: ({ color, size, focused }) => {
          const icon = <Ionicons name={icons[route.name]} size={size} color={color} />;
          return focused ? (
            <View style={{
              width: 60,
              height: 32,
              borderRadius: 16,
              backgroundColor: '#E6F4EA',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              {icon}
            </View>
          ) : icon;
        },
      })}
    >
      <Tabs.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarShowLabel: false,
          tabBarActiveTintColor: '#16803C',
          tabBarInactiveTintColor: '#5C6D62',
          tabBarStyle: {
            height: 44 + insets.bottom,
            paddingTop: 5,
            backgroundColor: colors.white,
            borderTopColor: '#E3EAE4',
          },
        }}
      />

      <Tabs.Screen
        name="Scan"
        component={ScanScreen}
        options={{
          ...labeledTabOptions,
          tabBarLabel: 'Check Leaf',
        }}
      />

      <Tabs.Screen
        name="History"
        component={HistoryScreen}
        options={labeledTabOptions}
      />

      <Tabs.Screen
        name="Learn"
        component={LearnScreen}
        options={labeledTabOptions}
      />

      <Tabs.Screen
        name="Profile"
        component={ProfileScreen}
        options={labeledTabOptions}
      />
    </Tabs.Navigator>
  );
}

export default function RootNavigator() {
  const { session, loading, recovery, returnToSignIn } = useAuth();

  if (!supabaseConfigured) {
    return <SetupScreen />;
  }

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator
          size="large"
          color={colors.green}
        />

        <Text
          style={{
            marginTop: 12,
            color: colors.muted,
          }}
        >
          Opening PlantPulse AI...
        </Text>
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      {recovery ? (
        recovery.status === 'request' ? (
          <Stack.Screen name="RecoveryRequest" component={ForgotPasswordScreen} />
        ) : (
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        )
      ) : session ? (
        <>
          <Stack.Screen
            name="MainTabs"
            component={MainTabs}
          />

          {/* Result shown after checking a new leaf */}
          <Stack.Screen
            name="Result"
            component={ResultScreen}
          />

          {/* Complete report from scan history */}
          <Stack.Screen
            name="SavedScanDetail"
            component={SavedScanDetailScreen}
          />

          <Stack.Screen
            name="Treatment"
            component={TreatmentScreen}
          />

          <Stack.Screen name="AccountPasswordRecovery" component={ForgotPasswordScreen} />

        </>
      ) : (
        <>
          {!returnToSignIn && <Stack.Screen name="Welcome" component={WelcomeScreen} />}

          <Stack.Screen
            name="SignIn"
            component={SignInScreen}
          />

          <Stack.Screen
            name="SignUp"
            component={SignUpScreen}
          />

          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          {returnToSignIn && <Stack.Screen name="Welcome" component={WelcomeScreen} />}
        </>
      )}
    </Stack.Navigator>
  );
}

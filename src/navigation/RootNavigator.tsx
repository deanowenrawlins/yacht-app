import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../hooks/useAuth';
import { useCurrentBoat } from '../hooks/useCurrentBoat';
import { AuthScreen } from '../screens/AuthScreen';
import { BoatSelectScreen } from '../screens/BoatSelectScreen';
import { AddBoatScreen } from '../screens/AddBoatScreen';
import { AddTaskScreen } from '../screens/AddTaskScreen';
import { AddMachineryScreen } from '../screens/AddMachineryScreen';
import { MachineryDetailScreen } from '../screens/MachineryDetailScreen';
import { TaskDetailScreen } from '../screens/TaskDetailScreen';
import { MainTabs } from './MainTabs';
import { colors } from '../theme/theme';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

function FullScreenLoader() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
      <ActivityIndicator size="large" color={colors.accent} />
    </View>
  );
}

export function RootNavigator() {
  const { session, loading: authLoading } = useAuth();
  const { boat, loading: boatLoading } = useCurrentBoat();

  if (authLoading || (session && boatLoading)) {
    return <FullScreenLoader />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerTintColor: colors.accent }}>
      {!session ? (
        <Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} />
      ) : !boat ? (
        <>
          <Stack.Screen name="BoatSelect" component={BoatSelectScreen} options={{ headerShown: false }} />
          <Stack.Screen name="AddBoat" component={AddBoatScreen} options={{ title: 'Add a boat' }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen name="BoatSelect" component={BoatSelectScreen} options={{ title: 'Switch boat' }} />
          <Stack.Screen name="AddBoat" component={AddBoatScreen} options={{ title: 'Add a boat' }} />
          <Stack.Screen
            name="AddTask"
            component={AddTaskScreen}
            options={{ title: 'Add task', presentation: 'modal' }}
          />
          <Stack.Screen
            name="AddMachinery"
            component={AddMachineryScreen}
            options={{ title: 'Add machinery', presentation: 'modal' }}
          />
          <Stack.Screen name="MachineryDetail" component={MachineryDetailScreen} options={{ title: '' }} />
          <Stack.Screen name="TaskDetail" component={TaskDetailScreen} options={{ title: 'Task' }} />
        </>
      )}
    </Stack.Navigator>
  );
}

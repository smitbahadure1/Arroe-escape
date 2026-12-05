import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';

import { LevelSelectScreen } from './src/screens/LevelSelectScreen';
import { GameScreen } from './src/screens/GameScreen';
import { ThemeProvider } from './src/styles/ThemeContext';
import { GameProvider } from './src/hooks/GameContext';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <ThemeProvider>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" />
        <NavigationContainer>
          <GameProvider>
          <Stack.Navigator 
            screenOptions={{ 
              headerShown: false,
            }}
            initialRouteName="Game"
          >
            <Stack.Screen name="Game" component={GameScreen} />
            <Stack.Screen name="LevelSelect" component={LevelSelectScreen} />
          </Stack.Navigator>
          </GameProvider>
        </NavigationContainer>
      </SafeAreaProvider>
    </ThemeProvider>
  );
}

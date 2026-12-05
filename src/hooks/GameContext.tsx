import React, { createContext, useContext } from 'react';
import { useGameState as useGameStateHook } from './useGameState';

const GameContext = createContext<any>(null);

export const GameProvider = ({ children }: any) => {
  const gameState = useGameStateHook();
  return <GameContext.Provider value={gameState}>{children}</GameContext.Provider>;
};

export const useGameContext = () => useContext(GameContext);


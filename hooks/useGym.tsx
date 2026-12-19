import React, { createContext, useContext, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { FlashScreen } from '../components/FlashScreen';
import { colors } from '../constants/theme';
import { clearGymData, loadGymData, saveGymData } from '../storage/repository';
import { GymData } from '../types';

interface GymContextValue {
  data: GymData;
  ready: boolean;
  updateData: (updater: (current: GymData) => GymData) => Promise<void>;
  clearData: () => Promise<void>;
  replayFlash: () => void;
}

const GymContext = createContext<GymContextValue | null>(null);

export function GymProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<GymData | null>(null);
  const [showFlash, setShowFlash] = useState(true);
  const [flashKey, setFlashKey] = useState(0);

  useEffect(() => {
    loadGymData().then(setData).catch(() => setData(null));
  }, []);

  const updateData = async (updater: (current: GymData) => GymData) => {
    if (!data) return;
    const next = updater(data);
    setData(next);
    await saveGymData(next);
  };

  const clearData = async () => {
    const next = await clearGymData();
    setData(next);
  };

  const replayFlash = () => {
    setFlashKey((k) => k + 1);
    setShowFlash(true);
  };

  return (
    <View style={styles.root}>
      {data ? (
        <GymContext.Provider value={{ data, ready: true, updateData, clearData, replayFlash }}>
          {children}
        </GymContext.Provider>
      ) : null}
      {showFlash ? (
        <FlashScreen
          key={flashKey}
          dataReady={Boolean(data)}
          onFinish={() => setShowFlash(false)}
        />
      ) : null}
    </View>
  );
}

export function useGym() {
  const context = useContext(GymContext);
  if (!context) throw new Error('useGym must be used inside GymProvider');
  return context;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});

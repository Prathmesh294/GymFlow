import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import { Check, ChevronRight, Download, Sparkles, Trash2, Upload } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BrandLogo } from '../components/BrandLogo';
import { FormInput, PrimaryButton, ScreenHeader, SectionHeader } from '../components/ui';
import { colors, radius } from '../constants/theme';
import { useGym } from '../hooks/useGym';
import { exportGymData, importGymData } from '../storage/repository';

export default function SettingsScreen() {
  const { data, updateData, clearData, replayFlash } = useGym();
  const insets = useSafeAreaInsets();
  const [gymName, setGymName] = useState(data.settings.gymName);
  const [phone, setPhone] = useState(data.settings.phone);
  const [address, setAddress] = useState(data.settings.address);
  const [email, setEmail] = useState(data.settings.email);
  const [saved, setSaved] = useState(false);

  const saveProfile = async () => {
    await updateData((current) => ({
      ...current,
      settings: {
        ...current.settings,
        gymName: gymName.trim() || 'My Gym',
        phone,
        address,
        email,
      },
    }));
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const exportData = async () => {
    const json = await exportGymData();
    await Share.share({ title: 'GymFlow backup', message: json });
  };

  const importData = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      const response = await fetch(result.assets[0].uri);
      const json = await response.text();
      await importGymData(json);
      Alert.alert('Backup restored', 'GymFlow data has been restored. Restart the app if needed.');
    } catch {
      Alert.alert('Import failed', 'Choose a valid GymFlow JSON backup.');
    }
  };

  const clear = () =>
    Alert.alert('Clear all data?', 'All gym, payment and attendance records will be deleted.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearData },
    ]);

  return (
    <View style={styles.page}>
      <ScreenHeader title="Settings" subtitle="Studio profile & backup" onBack={() => router.back()} />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brandBanner}>
          <BrandLogo size={52} withFrame />
          <View style={{ marginLeft: 14, flex: 1 }}>
            <Text style={styles.brandTitle}>{data.settings.gymName}</Text>
            <Text style={styles.brandMeta}>GymFlow Smart Studio OS · v1.0.0</Text>
          </View>
        </View>

        <SectionHeader title="Studio Profile" />
        <View style={styles.card}>
          <FormInput
            label="Gym Name"
            value={gymName}
            onChangeText={setGymName}
            placeholder="Your Gym Name"
            containerStyle={{ marginTop: -6 }}
          />
          <FormInput
            label="Contact Number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="+91 98765 43210"
          />
          <FormInput
            label="Studio Address"
            value={address}
            onChangeText={setAddress}
            placeholder="City, Area, Landmark"
          />
          <FormInput
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="studio@email.com"
          />
          <PrimaryButton
            label={saved ? 'Profile Saved' : 'Save Studio Profile'}
            onPress={saveProfile}
            icon={saved ? <Check size={18} color={colors.primaryText} strokeWidth={3} /> : undefined}
            style={{ marginTop: 18, height: 48 }}
          />
        </View>

        <SectionHeader title="Experience & Data" />
        <View style={styles.listCard}>
          <Pressable style={styles.option} onPress={replayFlash}>
            <View style={[styles.optionIcon, { backgroundColor: colors.primarySoft }]}>
              <Sparkles size={18} color={colors.primary} />
            </View>
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Replay Flash Screen</Text>
              <Text style={styles.optionMeta}>Preview the startup splash animation</Text>
            </View>
            <ChevronRight size={17} color={colors.dim} />
          </Pressable>

          <Pressable style={styles.option} onPress={exportData}>
            <View style={[styles.optionIcon, { backgroundColor: colors.secondarySoft }]}>
              <Download size={18} color={colors.secondary} />
            </View>
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Export Backup</Text>
              <Text style={styles.optionMeta}>Share a full JSON snapshot</Text>
            </View>
            <ChevronRight size={17} color={colors.dim} />
          </Pressable>

          <Pressable style={styles.option} onPress={importData}>
            <View style={[styles.optionIcon, { backgroundColor: colors.successSoft }]}>
              <Upload size={18} color={colors.success} />
            </View>
            <View style={styles.optionText}>
              <Text style={styles.optionTitle}>Import Backup</Text>
              <Text style={styles.optionMeta}>Restore data from JSON file</Text>
            </View>
            <ChevronRight size={17} color={colors.dim} />
          </Pressable>

          <Pressable style={[styles.option, styles.optionLast]} onPress={clear}>
            <View style={[styles.optionIcon, { backgroundColor: colors.dangerSoft }]}>
              <Trash2 size={18} color={colors.danger} />
            </View>
            <View style={styles.optionText}>
              <Text style={[styles.optionTitle, { color: colors.danger }]}>Clear All Data</Text>
              <Text style={styles.optionMeta}>Permanently delete local records</Text>
            </View>
            <ChevronRight size={17} color={colors.dim} />
          </Pressable>
        </View>

        <Text style={styles.version}>GYMFLOW · VERSION 1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 18, paddingTop: 6 },
  brandBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: 16,
  },
  brandTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  brandMeta: { color: colors.muted, fontSize: 11, marginTop: 3 },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  option: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionLast: { borderBottomWidth: 0 },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: { flex: 1, marginLeft: 12 },
  optionTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  optionMeta: { color: colors.muted, fontSize: 11, marginTop: 2 },
  version: {
    color: colors.dim,
    textAlign: 'center',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginTop: 24,
  },
});

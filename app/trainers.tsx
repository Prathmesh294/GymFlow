import { router } from 'expo-router';
import { Phone, Plus, Trash2, UserRoundCheck } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Avatar,
  BottomSheetModal,
  EmptyState,
  FormInput,
  HeaderIconButton,
  PrimaryButton,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
} from '../components/ui';
import { colors, radius } from '../constants/theme';
import { useGym } from '../hooks/useGym';
import { Trainer } from '../types';
import { formatCurrency, todayKey } from '../utils/membership';

export default function TrainersScreen() {
  const { data, updateData } = useGym();
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [salary, setSalary] = useState('');

  const save = () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Enter the trainer name.');
      return;
    }
    const trainer: Trainer = {
      id: Date.now().toString(),
      name: name.trim(),
      phone: phone.trim(),
      email: '',
      specialization: specialization.trim(),
      joiningDate: todayKey(),
      salary: Number(salary) || 0,
      active: true,
    };
    updateData((current) => ({ ...current, trainers: [trainer, ...current.trainers] })).then(() => {
      setVisible(false);
      setName('');
      setPhone('');
      setSpecialization('');
      setSalary('');
    });
  };

  const remove = (trainer: Trainer) =>
    Alert.alert('Delete trainer?', 'This trainer record will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          updateData((current) => ({
            ...current,
            trainers: current.trainers.filter((item) => item.id !== trainer.id),
          })),
      },
    ]);

  return (
    <View style={styles.page}>
      <ScreenHeader
        title="Trainers"
        subtitle={`${data.trainers.length} coaches`}
        onBack={() => router.back()}
        right={
          <HeaderIconButton tone="primary" onPress={() => setVisible(true)}>
            <Plus size={20} color={colors.primaryText} strokeWidth={2.8} />
          </HeaderIconButton>
        }
      />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 36 }]}
        showsVerticalScrollIndicator={false}
      >
        {data.trainers.length === 0 ? (
          <EmptyState
            icon={<UserRoundCheck size={26} color={colors.primary} />}
            title="No trainers added"
            subtitle="Manage your gym coaches, specializations, and monthly salaries."
            actionLabel="Add Trainer"
            onAction={() => setVisible(true)}
          />
        ) : (
          data.trainers.map((trainer) => (
            <View key={trainer.id} style={styles.card}>
              <Avatar name={trainer.name} size={48} />
              <View style={styles.cardText}>
                <Text style={styles.name}>{trainer.name}</Text>
                <Text style={styles.meta}>
                  {trainer.specialization || 'Personal Trainer'}
                  {trainer.phone ? ` · ${trainer.phone}` : ''}
                </Text>
                <View style={styles.badges}>
                  <StatusBadge label={trainer.active ? 'Active' : 'Inactive'} tone={trainer.active ? 'active' : 'inactive'} />
                  {trainer.salary > 0 ? (
                    <StatusBadge label={`${formatCurrency(trainer.salary)}/mo`} tone="neutral" showDot={false} />
                  ) : null}
                </View>
              </View>
              <View style={styles.rightActions}>
                {trainer.phone ? (
                  <Pressable
                    onPress={() => void Linking.openURL(`tel:${trainer.phone}`)}
                    style={styles.iconAction}
                    hitSlop={6}
                  >
                    <Phone size={16} color={colors.success} />
                  </Pressable>
                ) : null}
                <Pressable onPress={() => remove(trainer)} style={styles.iconAction} hitSlop={6}>
                  <Trash2 size={16} color={colors.dim} />
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <BottomSheetModal
        visible={visible}
        title="Add Trainer"
        subtitle="Add a coach to your studio team"
        onClose={() => setVisible(false)}
      >
        <FormInput
          label="Trainer Name"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Rohan Verma"
          containerStyle={{ marginTop: -6 }}
        />
        <FormInput
          label="Mobile Number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="+91 98765 43210"
        />
        <FormInput
          label="Specialization"
          value={specialization}
          onChangeText={setSpecialization}
          placeholder="Strength, HIIT, Cardio..."
        />
        <FormInput
          label="Monthly Salary (₹)"
          value={salary}
          onChangeText={setSalary}
          keyboardType="numeric"
          placeholder="25000"
        />
        <View style={styles.modalActions}>
          <SecondaryButton label="Cancel" onPress={() => setVisible(false)} style={{ flex: 1 }} />
          <PrimaryButton label="Save Trainer" onPress={save} style={{ flex: 1.4, height: 50 }} />
        </View>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 18, paddingTop: 6 },
  card: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardText: { flex: 1, marginHorizontal: 12 },
  name: { color: colors.text, fontSize: 15, fontWeight: '700' },
  meta: { color: colors.muted, fontSize: 12, marginTop: 3 },
  badges: { flexDirection: 'row', gap: 6, marginTop: 8 },
  rightActions: { flexDirection: 'row', gap: 6 },
  iconAction: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 22 },
});

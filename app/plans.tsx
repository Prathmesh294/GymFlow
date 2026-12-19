import { router } from 'expo-router';
import { Dumbbell, Pencil, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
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
import { Plan } from '../types';
import { formatCurrency } from '../utils/membership';

export default function PlansScreen() {
  const { data, updateData } = useGym();
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState<Plan | null>(null);
  const [name, setName] = useState('');
  const [months, setMonths] = useState('');
  const [price, setPrice] = useState('');

  const open = (plan?: Plan) => {
    setEditing(plan || null);
    setName(plan?.name || '');
    setMonths(plan ? String(plan.durationMonths) : '');
    setPrice(plan ? String(plan.price) : '');
    setVisible(true);
  };

  const save = () => {
    if (!name.trim() || !months.trim() || !price.trim()) {
      Alert.alert('Missing fields', 'Enter plan name, duration, and price.');
      return;
    }
    const plan: Plan = {
      id: editing?.id || Date.now().toString(),
      name: name.trim(),
      durationMonths: Number(months),
      price: Number(price),
      description: editing?.description || `${name.trim()} membership`,
      active: editing?.active ?? true,
    };
    updateData((current) => ({
      ...current,
      plans: editing
        ? current.plans.map((item) => (item.id === plan.id ? plan : item))
        : [plan, ...current.plans],
    })).then(() => setVisible(false));
  };

  const remove = (plan: Plan) => {
    Alert.alert('Delete plan?', 'Existing members will retain their current membership details.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          updateData((current) => ({
            ...current,
            plans: current.plans.filter((item) => item.id !== plan.id),
          })),
      },
    ]);
  };

  const toggle = (plan: Plan) =>
    updateData((current) => ({
      ...current,
      plans: current.plans.map((item) =>
        item.id === plan.id ? { ...item, active: !item.active } : item
      ),
    }));

  return (
    <View style={styles.page}>
      <ScreenHeader
        title="Membership Plans"
        subtitle={`${data.plans.filter((p) => p.active).length} active packages`}
        onBack={() => router.back()}
        right={
          <HeaderIconButton tone="primary" onPress={() => open()}>
            <Plus size={20} color={colors.primaryText} strokeWidth={2.8} />
          </HeaderIconButton>
        }
      />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 36 }]}
        showsVerticalScrollIndicator={false}
      >
        {data.plans.length === 0 ? (
          <EmptyState
            icon={<Dumbbell size={26} color={colors.primary} />}
            title="No plans yet"
            subtitle="Create membership packages for your studio."
            actionLabel="Create Plan"
            onAction={() => open()}
          />
        ) : (
          data.plans.map((plan) => {
            const perMonth = plan.durationMonths > 0 ? Math.round(plan.price / plan.durationMonths) : plan.price;
            return (
              <View key={plan.id} style={[styles.card, !plan.active && styles.cardInactive]}>
                <Pressable style={styles.cardTop} onPress={() => open(plan)}>
                  <View style={styles.planIcon}>
                    <Dumbbell size={19} color={plan.active ? colors.primary : colors.muted} />
                  </View>
                  <View style={{ flex: 1, marginHorizontal: 12 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={styles.planName}>{plan.name}</Text>
                      <StatusBadge
                        label={plan.active ? 'Active' : 'Paused'}
                        tone={plan.active ? 'active' : 'inactive'}
                      />
                    </View>
                    <Text style={styles.planMeta}>
                      {plan.durationMonths} {plan.durationMonths === 1 ? 'month' : 'months'} · {formatCurrency(perMonth)}/mo
                    </Text>
                  </View>
                  <Text style={styles.planPrice}>{formatCurrency(plan.price)}</Text>
                </Pressable>

                <View style={styles.cardActions}>
                  <Pressable onPress={() => toggle(plan)} style={styles.cardBtn}>
                    <Text style={[styles.cardBtnText, { color: plan.active ? colors.warning : colors.success }]}>
                      {plan.active ? 'Deactivate' : 'Activate'}
                    </Text>
                  </Pressable>
                  <Pressable onPress={() => open(plan)} style={styles.cardBtn}>
                    <Pencil size={13} color={colors.textSecondary} />
                    <Text style={styles.cardBtnText}>Edit</Text>
                  </Pressable>
                  <Pressable onPress={() => remove(plan)} style={styles.cardBtn}>
                    <Trash2 size={13} color={colors.danger} />
                    <Text style={[styles.cardBtnText, { color: colors.danger }]}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <BottomSheetModal
        visible={visible}
        title={editing ? 'Edit Plan' : 'New Membership Plan'}
        subtitle="Configure pricing and duration"
        onClose={() => setVisible(false)}
      >
        <FormInput
          label="Plan Name"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Quarterly Pro"
          containerStyle={{ marginTop: -6 }}
        />
        <View style={styles.twoCol}>
          <FormInput
            label="Duration (Months)"
            value={months}
            onChangeText={setMonths}
            keyboardType="numeric"
            placeholder="3"
            containerStyle={{ flex: 1 }}
          />
          <FormInput
            label="Price (₹)"
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
            placeholder="4000"
            containerStyle={{ flex: 1 }}
          />
        </View>
        <View style={styles.modalActions}>
          <SecondaryButton label="Cancel" onPress={() => setVisible(false)} style={{ flex: 1 }} />
          <PrimaryButton label={editing ? 'Update Plan' : 'Save Plan'} onPress={save} style={{ flex: 1.4, height: 50 }} />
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
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardInactive: { opacity: 0.7 },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
  },
  planIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planName: { color: colors.text, fontSize: 16, fontWeight: '800' },
  planMeta: { color: colors.muted, fontSize: 12, marginTop: 4 },
  planPrice: { color: colors.primary, fontSize: 18, fontWeight: '900', letterSpacing: -0.4 },
  cardActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  cardBtn: {
    flex: 1,
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  cardBtnText: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },

  twoCol: { flexDirection: 'row', gap: 10 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 22 },
});

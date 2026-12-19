import { router, useLocalSearchParams } from 'expo-router';
import { Check, RefreshCw } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, ChipButton, FormInput, PrimaryButton, ScreenHeader, SectionHeader } from '../../components/ui';
import { colors, radius } from '../../constants/theme';
import { useGym } from '../../hooks/useGym';
import { PaymentMethod } from '../../types';
import { addMonths, formatCurrency, formatDateShort, todayKey } from '../../utils/membership';

export default function RenewMemberScreen() {
  const { memberId } = useLocalSearchParams<{ memberId: string }>();
  const { data, updateData } = useGym();
  const insets = useSafeAreaInsets();
  const member = data.members.find((item) => item.id === memberId);

  const [planId, setPlanId] = useState(
    member?.planId || data.plans.find((plan) => plan.active)?.id || ''
  );
  const [startDate, setStartDate] = useState(
    member && new Date(`${member.endDate}T12:00:00`) >= new Date(`${todayKey()}T12:00:00`)
      ? member.endDate
      : todayKey()
  );
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const plan = data.plans.find((item) => item.id === planId);

  if (!member) {
    return (
      <View style={styles.page}>
        <ScreenHeader title="Renew Membership" onBack={() => router.back()} />
      </View>
    );
  }

  const save = () => {
    if (!plan) {
      Alert.alert('Select plan', 'Choose a membership plan.');
      return;
    }
    const numericAmount = Number(amount) || 0;
    const endDate = addMonths(startDate, plan.durationMonths);
    const now = new Date().toISOString();
    updateData((current) => ({
      ...current,
      members: current.members.map((item) =>
        item.id === member.id
          ? {
              ...item,
              planId: plan.id,
              planName: plan.name,
              startDate,
              endDate,
              totalAmount: plan.price,
              discount: 0,
              amountPaid: item.amountPaid + numericAmount,
              remainingAmount: Math.max(0, plan.price - numericAmount),
              paymentMethod: method,
              status: 'active',
              updatedAt: now,
            }
          : item
      ),
      renewals: [
        {
          id: Date.now().toString(),
          memberId: member.id,
          planId: plan.id,
          planName: plan.name,
          startDate,
          endDate,
          amount: numericAmount,
          date: todayKey(),
        },
        ...current.renewals,
      ],
      payments:
        numericAmount > 0
          ? [
              {
                id: `${Date.now()}-renewal`,
                transactionId: `TXN-${Date.now()}`,
                memberId: member.id,
                memberName: member.name,
                amount: numericAmount,
                date: todayKey(),
                method,
                type: 'Membership Renewal',
                notes: `${plan.name} renewal`,
                remainingBalance: Math.max(0, plan.price - numericAmount),
              },
              ...current.payments,
            ]
          : current.payments,
    })).then(() => router.back());
  };

  return (
    <View style={styles.page}>
      <ScreenHeader title="Renew Plan" subtitle={member.name} onBack={() => router.back()} />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 110 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.memberCard}>
          <Avatar name={member.name} size={48} />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={styles.memberName}>{member.name}</Text>
            <Text style={styles.memberMeta}>
              {member.planName} · Current expiry {formatDateShort(member.endDate)}
            </Text>
          </View>
        </View>

        <SectionHeader title="Select New Plan" />
        <View style={styles.planGrid}>
          {data.plans
            .filter((item) => item.active)
            .map((item) => {
              const selected = planId === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setPlanId(item.id)}
                  style={({ pressed }) => [
                    styles.planCard,
                    selected && styles.planCardActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.planTop}>
                    <Text style={[styles.planName, selected && { color: colors.primary }]}>
                      {item.name}
                    </Text>
                    {selected ? (
                      <View style={styles.checkDot}>
                        <Check size={11} color={colors.primaryText} strokeWidth={3} />
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.planPrice}>{formatCurrency(item.price)}</Text>
                  <Text style={styles.planDuration}>
                    {item.durationMonths} {item.durationMonths === 1 ? 'month' : 'months'}
                  </Text>
                </Pressable>
              );
            })}
        </View>

        <SectionHeader title="Schedule & Payment" />
        <View style={styles.card}>
          <FormInput
            label="Renewal Start Date (YYYY-MM-DD)"
            value={startDate}
            onChangeText={setStartDate}
            placeholder="YYYY-MM-DD"
            containerStyle={{ marginTop: -8 }}
          />
          {plan ? (
            <View style={styles.summary}>
              <Text style={styles.summaryLabel}>New Expiry Date</Text>
              <Text style={styles.summaryValue}>{formatDateShort(addMonths(startDate, plan.durationMonths))}</Text>
            </View>
          ) : null}

          <FormInput
            label="Payment Received (₹)"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder={plan ? String(plan.price) : '0'}
          />
          {plan && Number(amount) !== plan.price ? (
            <Pressable onPress={() => setAmount(String(plan.price))} style={styles.fillBtn}>
              <Text style={styles.fillBtnText}>Fill full fee ({formatCurrency(plan.price)})</Text>
            </Pressable>
          ) : null}

          <Text style={styles.fieldLabel}>PAYMENT METHOD</Text>
          <View style={styles.chips}>
            {(['UPI', 'Cash', 'Card', 'Other'] as PaymentMethod[]).map((item) => (
              <ChipButton key={item} label={item} active={method === item} onPress={() => setMethod(item)} />
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton
          label="Confirm Renewal"
          onPress={save}
          icon={<RefreshCw size={17} color={colors.primaryText} strokeWidth={2.5} />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 18 },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: 15,
    marginTop: 6,
  },
  memberName: { color: colors.text, fontSize: 16, fontWeight: '800' },
  memberMeta: { color: colors.muted, fontSize: 12, marginTop: 3 },

  planGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  planCard: {
    width: '48.4%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  planCardActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  planTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planName: { color: colors.text, fontSize: 14, fontWeight: '700' },
  checkDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planPrice: { color: colors.text, fontSize: 20, fontWeight: '900', marginTop: 8, letterSpacing: -0.4 },
  planDuration: { color: colors.muted, fontSize: 11, marginTop: 2 },
  pressed: { opacity: 0.8 },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  summary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  summaryLabel: { color: colors.textSecondary, fontSize: 12 },
  summaryValue: { color: colors.primary, fontSize: 14, fontWeight: '800' },

  fillBtn: {
    marginTop: 10,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  fillBtnText: { color: colors.primary, fontSize: 11, fontWeight: '700' },

  fieldLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 14,
    marginBottom: 8,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(9, 9, 11, 0.94)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 18,
    paddingTop: 12,
  },
});

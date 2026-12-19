import { router, useLocalSearchParams } from 'expo-router';
import { IndianRupee } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, ChipButton, FormInput, PrimaryButton, ScreenHeader, SectionHeader } from '../../components/ui';
import { colors, radius } from '../../constants/theme';
import { useGym } from '../../hooks/useGym';
import { PaymentMethod, PaymentType } from '../../types';
import { formatCurrency, todayKey } from '../../utils/membership';

export default function AddPaymentScreen() {
  const params = useLocalSearchParams<{ memberId?: string }>();
  const { data, updateData } = useGym();
  const insets = useSafeAreaInsets();

  const [memberId, setMemberId] = useState(params.memberId || data.members[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('UPI');
  const [type, setType] = useState<PaymentType>('Pending Dues');
  const [notes, setNotes] = useState('');
  const member = data.members.find((item) => item.id === memberId);

  const save = async () => {
    const numericAmount = Number(amount);
    if (!member) {
      Alert.alert('Select member', 'Choose a member for this payment.');
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      Alert.alert('Invalid amount', 'Enter a valid payment amount.');
      return;
    }
    const remaining = Math.max(0, member.remainingAmount - numericAmount);
    await updateData((current) => ({
      ...current,
      members: current.members.map((item) =>
        item.id === member.id
          ? {
              ...item,
              amountPaid: item.amountPaid + numericAmount,
              remainingAmount: remaining,
              updatedAt: new Date().toISOString(),
            }
          : item
      ),
      payments: [
        {
          id: Date.now().toString(),
          transactionId: `TXN-${Date.now()}`,
          memberId: member.id,
          memberName: member.name,
          amount: numericAmount,
          date: todayKey(),
          method,
          type,
          notes,
          remainingBalance: remaining,
        },
        ...current.payments,
      ],
    }));
    router.back();
  };

  return (
    <View style={styles.page}>
      <ScreenHeader title="Collect Payment" subtitle="Record fee transaction" onBack={() => router.back()} />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 110 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <SectionHeader title="Select Member" style={{ marginTop: 8 }} />
        {data.members.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>Add a member first to collect payments.</Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.memberStrip}>
            {data.members.map((item) => {
              const selected = memberId === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setMemberId(item.id)}
                  style={[styles.memberPill, selected && styles.memberPillActive]}
                >
                  <Avatar name={item.name} size={30} />
                  <View>
                    <Text style={[styles.memberPillName, selected && { color: colors.primary }]}>
                      {item.name}
                    </Text>
                    {item.remainingAmount > 0 ? (
                      <Text style={styles.memberPillDue}>Due {formatCurrency(item.remainingAmount)}</Text>
                    ) : (
                      <Text style={styles.memberPillPaid}>No dues</Text>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {member ? (
          <View style={styles.balanceCard}>
            <View>
              <Text style={styles.balanceLabel}>OUTSTANDING BALANCE</Text>
              <Text
                style={[
                  styles.balanceValue,
                  member.remainingAmount === 0 && { color: colors.success },
                ]}
              >
                {formatCurrency(member.remainingAmount)}
              </Text>
            </View>
            {member.remainingAmount > 0 ? (
              <Pressable
                onPress={() => setAmount(String(member.remainingAmount))}
                style={styles.payFullPill}
              >
                <Text style={styles.payFullPillText}>Pay Full</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        <SectionHeader title="Transaction Details" />
        <View style={styles.card}>
          <FormInput
            label="Amount (₹) *"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            placeholder="0"
            style={styles.amountInput}
            containerStyle={{ marginTop: -8 }}
          />

          <Text style={styles.fieldLabel}>PAYMENT METHOD</Text>
          <View style={styles.chips}>
            {(['UPI', 'Cash', 'Card', 'Other'] as PaymentMethod[]).map((item) => (
              <ChipButton key={item} label={item} active={method === item} onPress={() => setMethod(item)} />
            ))}
          </View>

          <Text style={styles.fieldLabel}>PAYMENT TYPE</Text>
          <View style={styles.chips}>
            {(
              [
                'Pending Dues',
                'New Membership',
                'Membership Renewal',
                'Partial Payment',
                'Other',
              ] as PaymentType[]
            ).map((item) => (
              <ChipButton key={item} label={item} size="sm" active={type === item} onPress={() => setType(item)} />
            ))}
          </View>

          <FormInput
            label="Notes (Optional)"
            value={notes}
            onChangeText={setNotes}
            multiline
            placeholder="Reference ID or payment remarks..."
          />
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton
          label={Number(amount) > 0 ? `Record ${formatCurrency(Number(amount))}` : 'Record Payment'}
          onPress={save}
          icon={<IndianRupee size={17} color={colors.primaryText} strokeWidth={2.5} />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 18 },
  emptyBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
    alignItems: 'center',
  },
  emptyText: { color: colors.muted, fontSize: 13 },

  memberStrip: { gap: 9, paddingVertical: 2 },
  memberPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  memberPillActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  memberPillName: { color: colors.text, fontSize: 13, fontWeight: '700' },
  memberPillDue: { color: colors.danger, fontSize: 10, fontWeight: '700', marginTop: 1 },
  memberPillPaid: { color: colors.success, fontSize: 10, fontWeight: '600', marginTop: 1 },

  balanceCard: {
    marginTop: 12,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  balanceLabel: { color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  balanceValue: { color: colors.danger, fontSize: 28, fontWeight: '900', marginTop: 4, letterSpacing: -0.6 },
  payFullPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  payFullPillText: { color: colors.primaryText, fontSize: 12, fontWeight: '800' },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  amountInput: { fontSize: 22, fontWeight: '800', height: 58 },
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

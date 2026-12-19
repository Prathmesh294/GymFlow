import { router } from 'expo-router';
import { Check, UserPlus } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChipButton, FormInput, PrimaryButton, ScreenHeader, SectionHeader } from '../../components/ui';
import { colors, radius } from '../../constants/theme';
import { useGym } from '../../hooks/useGym';
import { Member, PaymentMethod } from '../../types';
import { addMonths, formatCurrency, makeId, todayKey } from '../../utils/membership';

export default function AddMemberScreen() {
  const { data, updateData } = useGym();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState<Member['gender']>('Male');
  const [planId, setPlanId] = useState(data.plans.find((plan) => plan.active)?.id || '');
  const [joiningDate, setJoiningDate] = useState(todayKey());
  const [discount, setDiscount] = useState('');
  const [paid, setPaid] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('UPI');

  const plan = data.plans.find((item) => item.id === planId);
  const total = plan?.price || 0;
  const discountAmount = Number(discount) || 0;
  const amountPaid = Number(paid) || 0;
  const netAmount = Math.max(0, total - discountAmount);
  const remaining = Math.max(0, netAmount - amountPaid);

  const save = async () => {
    if (!name.trim() || !phone.trim()) {
      Alert.alert('Required fields', 'Enter the member name and mobile number.');
      return;
    }
    if (!plan) {
      Alert.alert('Select a plan', 'Choose an active membership plan.');
      return;
    }
    const now = new Date().toISOString();
    const memberId = makeId('mem');
    const txnId = makeId('TXN').toUpperCase();
    const member: Member = {
      id: memberId,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      gender,
      dob: '',
      address: '',
      planId: plan.id,
      planName: plan.name,
      joiningDate,
      startDate: joiningDate,
      endDate: addMonths(joiningDate, plan.durationMonths),
      trainerId: '',
      trainerName: '',
      totalAmount: netAmount,
      discount: discountAmount,
      amountPaid,
      remainingAmount: remaining,
      paymentMethod: method,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };
    await updateData((current) => ({
      ...current,
      members: [member, ...current.members],
      payments:
        amountPaid > 0
          ? [
              {
                id: `${memberId}-payment`,
                transactionId: txnId,
                memberId: member.id,
                memberName: member.name,
                amount: amountPaid,
                date: joiningDate,
                method,
                type: 'New Membership',
                notes: `${plan.name} membership`,
                remainingBalance: remaining,
              },
              ...current.payments,
            ]
          : current.payments,
    }));
    router.replace({ pathname: '/members/[id]', params: { id: member.id } });
  };

  return (
    <View style={styles.page}>
      <ScreenHeader title="Add Member" subtitle="Register new studio member" onBack={() => router.back()} />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 110 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <SectionHeader title="Personal Details" style={{ marginTop: 8 }} />
        <View style={styles.card}>
          <FormInput
            label="Full Name *"
            value={name}
            onChangeText={setName}
            placeholder="e.g. Aarav Sharma"
            containerStyle={{ marginTop: -8 }}
          />
          <FormInput
            label="Mobile Number *"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="+91 98765 43210"
          />
          <FormInput
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="name@email.com"
          />
          <Text style={styles.fieldLabel}>GENDER</Text>
          <View style={styles.chips}>
            {(['Male', 'Female', 'Other'] as Member['gender'][]).map((item) => (
              <ChipButton key={item} label={item} active={gender === item} onPress={() => setGender(item)} />
            ))}
          </View>
        </View>

        <SectionHeader title="Membership Plan" />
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
                    <Text style={[styles.planName, selected && styles.planNameActive]}>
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

        <View style={[styles.card, { marginTop: 12 }]}>
          <FormInput
            label="Joining Date (YYYY-MM-DD)"
            value={joiningDate}
            onChangeText={setJoiningDate}
            placeholder="YYYY-MM-DD"
            containerStyle={{ marginTop: -8 }}
          />
          {plan ? (
            <View style={styles.expiryPreview}>
              <Text style={styles.expiryPreviewLabel}>Estimated expiry</Text>
              <Text style={styles.expiryPreviewValue}>{addMonths(joiningDate, plan.durationMonths)}</Text>
            </View>
          ) : null}
        </View>

        <SectionHeader title="Payment Summary" />
        <View style={styles.card}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Plan Fee</Text>
            <Text style={styles.summaryValue}>{formatCurrency(total)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Discount</Text>
            <Text style={[styles.summaryValue, discountAmount > 0 && { color: colors.success }]}>
              -{formatCurrency(discountAmount)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Net Payable</Text>
            <Text style={styles.summaryValue}>{formatCurrency(netAmount)}</Text>
          </View>
          <View style={[styles.summaryRow, styles.summaryTotal]}>
            <Text style={styles.totalLabel}>Remaining Balance</Text>
            <Text style={[styles.totalValue, remaining > 0 && { color: colors.danger }]}>
              {formatCurrency(remaining)}
            </Text>
          </View>

          <View style={styles.twoCol}>
            <FormInput
              label="Discount (₹)"
              value={discount}
              onChangeText={setDiscount}
              keyboardType="numeric"
              placeholder="0"
              containerStyle={{ flex: 1 }}
            />
            <FormInput
              label="Amount Paid (₹)"
              value={paid}
              onChangeText={setPaid}
              keyboardType="numeric"
              placeholder={String(netAmount)}
              containerStyle={{ flex: 1 }}
            />
          </View>

          {netAmount > 0 && amountPaid !== netAmount ? (
            <Pressable
              onPress={() => setPaid(String(netAmount))}
              style={styles.payFullBtn}
            >
              <Text style={styles.payFullText}>Fill full amount ({formatCurrency(netAmount)})</Text>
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
          label="Save Member"
          onPress={save}
          icon={<UserPlus size={18} color={colors.primaryText} strokeWidth={2.5} />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 18 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  fieldLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 14,
    marginBottom: 8,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pressed: { opacity: 0.8 },

  planGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  planCard: {
    width: '48.4%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  planCardActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  planTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  planName: { color: colors.text, fontSize: 14, fontWeight: '700' },
  planNameActive: { color: colors.primary },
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

  expiryPreview: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
  },
  expiryPreviewLabel: { color: colors.textSecondary, fontSize: 12 },
  expiryPreviewValue: { color: colors.primary, fontSize: 13, fontWeight: '800' },

  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 32 },
  summaryLabel: { color: colors.muted, fontSize: 13 },
  summaryValue: { color: colors.text, fontSize: 13, fontWeight: '700' },
  summaryTotal: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: 6,
    paddingTop: 6,
    height: 40,
  },
  totalLabel: { color: colors.text, fontSize: 14, fontWeight: '700' },
  totalValue: { color: colors.primary, fontSize: 18, fontWeight: '900' },

  twoCol: { flexDirection: 'row', gap: 10 },
  payFullBtn: {
    marginTop: 10,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  payFullText: { color: colors.primary, fontSize: 11, fontWeight: '700' },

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

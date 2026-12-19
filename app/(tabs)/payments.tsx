import { router } from 'expo-router';
import {
  ArrowDownLeft,
  Banknote,
  CreditCard,
  Plus,
  ReceiptText,
  Smartphone,
  Wallet,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { ChipButton, EmptyState, SectionHeader } from '../../components/ui';
import { colors, radius, shadow } from '../../constants/theme';
import { useGym } from '../../hooks/useGym';
import { PaymentMethod } from '../../types';
import { formatCurrency, formatDateTiny, todayKey } from '../../utils/membership';

function MethodIcon({ method }: { method: PaymentMethod }) {
  if (method === 'UPI') return <Smartphone size={17} color={colors.secondary} />;
  if (method === 'Card') return <CreditCard size={17} color={colors.violet} />;
  if (method === 'Cash') return <Banknote size={17} color={colors.success} />;
  return <Wallet size={17} color={colors.primary} />;
}

function methodBg(method: PaymentMethod) {
  if (method === 'UPI') return colors.secondarySoft;
  if (method === 'Card') return colors.violetSoft;
  if (method === 'Cash') return colors.successSoft;
  return colors.primarySoft;
}

export default function PaymentsScreen() {
  const { data } = useGym();
  const insets = useSafeAreaInsets();
  const today = todayKey();
  const [methodFilter, setMethodFilter] = useState<'All' | PaymentMethod>('All');

  const revenue = data.payments.reduce((sum, p) => sum + p.amount, 0);
  const todayCollection = data.payments
    .filter((p) => p.date === today)
    .reduce((sum, p) => sum + p.amount, 0);
  const monthCollection = data.payments
    .filter((p) => p.date.startsWith(today.slice(0, 7)))
    .reduce((sum, p) => sum + p.amount, 0);
  const pending = data.members.reduce((sum, m) => sum + m.remainingAmount, 0);
  const pendingCount = data.members.filter((m) => m.remainingAmount > 0).length;

  const filtered = useMemo(
    () =>
      methodFilter === 'All'
        ? data.payments
        : data.payments.filter((p) => p.method === methodFilter),
    [data.payments, methodFilter]
  );

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 10) + 150 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.overline}>LEDGER</Text>
            <Text style={styles.title}>Payments</Text>
          </View>
          <Pressable
            onPress={() => router.push('/reports')}
            style={({ pressed }) => [styles.reportChip, pressed && styles.pressed]}
          >
            <Text style={styles.reportChipText}>Reports</Text>
          </Pressable>
        </View>

        {/* Hero Summary Card */}
        <View style={styles.heroCard}>
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <RadialGradient id="payGlow" cx="12%" cy="10%" rx="65%" ry="85%">
                <Stop offset="0%" stopColor="#22C55E" stopOpacity="0.22" />
                <Stop offset="60%" stopColor="#C8F542" stopOpacity="0.04" />
                <Stop offset="100%" stopColor="#121216" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx="12%" cy="10%" r="200" fill="url(#payGlow)" />
          </Svg>
          <View style={styles.heroBadge}>
            <ArrowDownLeft size={12} color={colors.success} strokeWidth={2.5} />
            <Text style={styles.heroBadgeText}>TOTAL COLLECTED REVENUE</Text>
          </View>
          <Text style={styles.heroValue}>{formatCurrency(revenue)}</Text>
          <Text style={styles.heroSub}>
            {data.payments.length} recorded {data.payments.length === 1 ? 'transaction' : 'transactions'}
          </Text>
        </View>

        {/* 2x2 Metrics */}
        <View style={styles.grid}>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Today</Text>
            <Text style={[styles.metricValue, { color: colors.primary }]}>{formatCurrency(todayCollection)}</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>This Month</Text>
            <Text style={[styles.metricValue, { color: colors.success }]}>{formatCurrency(monthCollection)}</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Pending Dues</Text>
            <Text style={[styles.metricValue, pending > 0 && { color: colors.danger }]}>{formatCurrency(pending)}</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricLabel}>Due Members</Text>
            <Text style={styles.metricValue}>{pendingCount}</Text>
          </View>
        </View>

        <SectionHeader title="Transactions" meta={`${filtered.length} shown`} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {(['All', 'UPI', 'Cash', 'Card', 'Other'] as ('All' | PaymentMethod)[]).map((m) => (
            <ChipButton key={m} label={m} size="sm" active={methodFilter === m} onPress={() => setMethodFilter(m)} />
          ))}
        </ScrollView>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<ReceiptText size={26} color={colors.primary} />}
            title="No payments found"
            subtitle="Collected fees and membership renewals will appear right here."
            actionLabel="Collect Payment"
            onAction={() => router.push('/payments/add')}
          />
        ) : (
          filtered.map((payment) => (
            <View key={payment.id} style={styles.row}>
              <View style={[styles.methodIcon, { backgroundColor: methodBg(payment.method) }]}>
                <MethodIcon method={payment.method} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.memberName} numberOfLines={1}>{payment.memberName}</Text>
                <Text style={styles.meta} numberOfLines={1}>
                  {formatDateTiny(payment.date)} · {payment.method} · {payment.type}
                </Text>
              </View>
              <View style={styles.amountBox}>
                <Text style={styles.amount}>+{formatCurrency(payment.amount)}</Text>
                <Text
                  style={[
                    styles.balance,
                    payment.remainingBalance > 0 && { color: colors.danger },
                  ]}
                >
                  {payment.remainingBalance > 0 ? `Bal ${formatCurrency(payment.remainingBalance)}` : 'Settled'}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Pressable
        onPress={() => router.push('/payments/add')}
        style={({ pressed }) => [
          styles.fab,
          { bottom: Math.max(insets.bottom, 10) + 84 },
          pressed && styles.fabPressed,
        ]}
      >
        <Plus size={25} color={colors.primaryText} strokeWidth={2.8} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 18 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 },
  overline: { color: colors.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 28, fontWeight: '900', letterSpacing: -0.6, marginTop: 2 },
  reportChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  reportChipText: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  pressed: { opacity: 0.78 },

  heroCard: {
    borderRadius: radius.xxl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: 20,
    overflow: 'hidden',
    ...shadow.card,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.successSoft,
    marginBottom: 10,
  },
  heroBadgeText: { color: colors.success, fontSize: 9, fontWeight: '800', letterSpacing: 0.9 },
  heroValue: { color: colors.text, fontSize: 34, fontWeight: '900', letterSpacing: -1 },
  heroSub: { color: colors.muted, fontSize: 12, marginTop: 4 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  metric: {
    width: '48.4%',
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
  },
  metricLabel: { color: colors.muted, fontSize: 11, fontWeight: '600' },
  metricValue: { color: colors.text, fontSize: 19, fontWeight: '800', marginTop: 6, letterSpacing: -0.3 },

  chips: { gap: 8, marginBottom: 14 },

  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 9,
  },
  methodIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1, marginHorizontal: 12 },
  memberName: { color: colors.text, fontSize: 14, fontWeight: '700' },
  meta: { color: colors.muted, fontSize: 11, marginTop: 3 },
  amountBox: { alignItems: 'flex-end' },
  amount: { color: colors.success, fontSize: 14, fontWeight: '800' },
  balance: { color: colors.dim, fontSize: 10, fontWeight: '600', marginTop: 3 },

  fab: {
    position: 'absolute',
    right: 20,
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.glow,
  },
  fabPressed: { transform: [{ scale: 0.94 }], backgroundColor: colors.primaryDark },
});

import { router } from 'expo-router';
import { ArrowUpRight, Plus, Trash2, WalletCards } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import {
  BottomSheetModal,
  ChipButton,
  EmptyState,
  FormInput,
  HeaderIconButton,
  PrimaryButton,
  ScreenHeader,
  SecondaryButton,
  SectionHeader,
} from '../components/ui';
import { colors, radius, shadow } from '../constants/theme';
import { useGym } from '../hooks/useGym';
import { Expense, PaymentMethod } from '../types';
import { formatCurrency, formatDateTiny, todayKey } from '../utils/membership';

const categories = ['Rent', 'Electricity', 'Equipment', 'Staff Salary', 'Maintenance', 'Cleaning', 'Marketing', 'Other'];

export default function ExpensesScreen() {
  const { data, updateData } = useGym();
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Other');
  const [method, setMethod] = useState<PaymentMethod>('UPI');

  const monthly = data.expenses
    .filter((expense) => expense.date.startsWith(todayKey().slice(0, 7)))
    .reduce((sum, expense) => sum + expense.amount, 0);
  const totalExpenses = data.expenses.reduce((sum, expense) => sum + expense.amount, 0);

  const save = () => {
    const numeric = Number(amount);
    if (!title.trim() || numeric <= 0) {
      Alert.alert('Missing details', 'Enter an expense title and valid amount.');
      return;
    }
    const expense: Expense = {
      id: Date.now().toString(),
      title: title.trim(),
      amount: numeric,
      category,
      date: todayKey(),
      method,
      description: '',
    };
    updateData((current) => ({ ...current, expenses: [expense, ...current.expenses] })).then(() => {
      setVisible(false);
      setTitle('');
      setAmount('');
    });
  };

  const remove = (expense: Expense) =>
    Alert.alert('Delete expense?', 'This expense will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          updateData((current) => ({
            ...current,
            expenses: current.expenses.filter((item) => item.id !== expense.id),
          })),
      },
    ]);

  return (
    <View style={styles.page}>
      <ScreenHeader
        title="Expenses"
        subtitle="Track studio operating costs"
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
        <View style={styles.heroCard}>
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <RadialGradient id="expGlow" cx="90%" cy="15%" rx="65%" ry="85%">
                <Stop offset="0%" stopColor="#EF4444" stopOpacity="0.22" />
                <Stop offset="100%" stopColor="#121216" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx="90%" cy="15%" r="200" fill="url(#expGlow)" />
          </Svg>
          <View style={styles.heroBadge}>
            <ArrowUpRight size={12} color={colors.danger} strokeWidth={2.5} />
            <Text style={styles.heroBadgeText}>THIS MONTH&apos;S SPEND</Text>
          </View>
          <Text style={styles.heroValue}>{formatCurrency(monthly)}</Text>
          <Text style={styles.heroSub}>All-time expenses: {formatCurrency(totalExpenses)}</Text>
        </View>

        <SectionHeader title="Expense Records" meta={`${data.expenses.length} entries`} />

        {data.expenses.length === 0 ? (
          <EmptyState
            icon={<WalletCards size={26} color={colors.primary} />}
            title="No expenses recorded"
            subtitle="Log rent, equipment, utilities, and salaries to calculate net profit."
            actionLabel="Add Expense"
            onAction={() => setVisible(true)}
          />
        ) : (
          data.expenses.map((expense) => (
            <View key={expense.id} style={styles.row}>
              <View style={styles.icon}>
                <WalletCards size={18} color={colors.danger} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.name} numberOfLines={1}>{expense.title}</Text>
                <Text style={styles.meta}>
                  {expense.category} · {expense.method} · {formatDateTiny(expense.date)}
                </Text>
              </View>
              <Text style={styles.amount}>-{formatCurrency(expense.amount)}</Text>
              <Pressable onPress={() => remove(expense)} style={styles.remove} hitSlop={8}>
                <Trash2 size={16} color={colors.dim} />
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>

      <BottomSheetModal
        visible={visible}
        title="Add Expense"
        subtitle="Record an operating cost"
        onClose={() => setVisible(false)}
      >
        <FormInput
          label="Expense Title"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Studio rent, Dumbbells"
          containerStyle={{ marginTop: -6 }}
        />
        <FormInput
          label="Amount (₹)"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          placeholder="0"
        />
        <Text style={styles.fieldLabel}>CATEGORY</Text>
        <View style={styles.chips}>
          {categories.map((item) => (
            <ChipButton key={item} label={item} size="sm" active={category === item} onPress={() => setCategory(item)} />
          ))}
        </View>
        <Text style={styles.fieldLabel}>PAYMENT METHOD</Text>
        <View style={styles.chips}>
          {(['UPI', 'Cash', 'Card', 'Other'] as PaymentMethod[]).map((item) => (
            <ChipButton key={item} label={item} size="sm" active={method === item} onPress={() => setMethod(item)} />
          ))}
        </View>
        <View style={styles.modalActions}>
          <SecondaryButton label="Cancel" onPress={() => setVisible(false)} style={{ flex: 1 }} />
          <PrimaryButton label="Save Expense" onPress={save} style={{ flex: 1.4, height: 50 }} />
        </View>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 18, paddingTop: 6 },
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
    backgroundColor: colors.dangerSoft,
    marginBottom: 10,
  },
  heroBadgeText: { color: colors.danger, fontSize: 9, fontWeight: '800', letterSpacing: 0.9 },
  heroValue: { color: colors.text, fontSize: 34, fontWeight: '900', letterSpacing: -1 },
  heroSub: { color: colors.muted, fontSize: 12, marginTop: 4 },

  row: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 9,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1, marginHorizontal: 12 },
  name: { color: colors.text, fontSize: 14, fontWeight: '700' },
  meta: { color: colors.muted, fontSize: 11, marginTop: 3 },
  amount: { color: colors.danger, fontSize: 14, fontWeight: '800' },
  remove: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },

  fieldLabel: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 14,
    marginBottom: 8,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 22 },
});

import * as Print from 'expo-print';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import {
  Ban,
  CalendarCheck,
  CalendarDays,
  FileText,
  IndianRupee,
  MessageCircle,
  RefreshCw,
  Snowflake,
  Trash2,
} from 'lucide-react-native';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { Avatar, HeaderIconButton, ScreenHeader, SectionHeader, StatusBadge } from '../../components/ui';
import { colors, radius, shadow } from '../../constants/theme';
import { useGym } from '../../hooks/useGym';
import { calculateMemberStatus, daysUntil, formatCurrency, formatDateShort, formatDateTiny, todayKey } from '../../utils/membership';

export default function MemberDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, updateData } = useGym();
  const insets = useSafeAreaInsets();
  const member = data.members.find((item) => item.id === id);

  if (!member) {
    return (
      <View style={styles.page}>
        <ScreenHeader title="Member" onBack={() => router.back()} />
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Member not found.</Text>
        </View>
      </View>
    );
  }

  const status = calculateMemberStatus(member);
  const left = daysUntil(member.endDate);
  const payments = data.payments.filter((item) => item.memberId === member.id);
  const attendance = data.attendances.filter((item) => item.memberId === member.id);

  const deleteMember = () => {
    Alert.alert(
      'Delete member?',
      'Member profile and current balance will be removed. Payment history will remain.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            updateData((current) => ({
              ...current,
              members: current.members.filter((item) => item.id !== member.id),
            })).then(() => router.back()),
        },
      ]
    );
  };

  const changeStatus = (nextStatus: 'frozen' | 'cancelled' | 'active') => {
    updateData((current) => ({
      ...current,
      members: current.members.map((item) =>
        item.id === member.id
          ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() }
          : item
      ),
    }));
  };

  const markAttendance = () => {
    const date = todayKey();
    if (attendance.some((item) => item.date === date)) {
      Alert.alert('Already checked in', 'This member is already marked present today.');
      return;
    }
    updateData((current) => ({
      ...current,
      attendances: [
        {
          id: `${member.id}-${date}`,
          memberId: member.id,
          memberName: member.name,
          date,
          checkInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...current.attendances,
      ],
    }));
    Alert.alert('Checked in', `${member.name} has been marked present today.`);
  };

  const renew = () => router.push({ pathname: '/members/renew', params: { memberId: member.id } });

  const shareWhatsapp = () => {
    const phone = member.phone.replace(/\D/g, '');
    const message = `Hello ${member.name}, your gym membership at ${data.settings.gymName} is expiring on ${member.endDate}. Please visit the gym to renew. Thank you!`;
    void Linking.openURL(
      `https://wa.me/${phone.startsWith('91') ? phone : `91${phone}`}?text=${encodeURIComponent(message)}`
    );
  };

  const exportReceipt = async () => {
    const latest = payments[0];
    if (!latest) {
      Alert.alert('No payment receipt', 'Record a payment before exporting a receipt.');
      return;
    }
    const html = `<html><body style="font-family:sans-serif;padding:30px"><h1>${data.settings.gymName}</h1><p>${data.settings.phone}<br/>${data.settings.address}</p><hr/><h2>Payment Receipt</h2><p>Receipt: ${latest.transactionId}</p><p>Member: ${latest.memberName}</p><p>Amount: ₹${latest.amount}</p><p>Method: ${latest.method}</p><p>Type: ${latest.type}</p><p>Date: ${latest.date}</p><p>Membership: ${member.planName}</p><p>Expiry: ${member.endDate}</p><p>Remaining balance: ₹${latest.remainingBalance}</p></body></html>`;
    try {
      const file = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', dialogTitle: 'Share receipt' });
    } catch {
      Alert.alert('Receipt unavailable', 'PDF sharing is not supported on this device.');
    }
  };

  const actions = [
    {
      label: 'Collect Fee',
      icon: IndianRupee,
      color: colors.primary,
      bg: colors.primarySoft,
      onPress: () => router.push({ pathname: '/payments/add', params: { memberId: member.id } }),
    },
    {
      label: 'Renew Plan',
      icon: RefreshCw,
      color: colors.success,
      bg: colors.successSoft,
      onPress: renew,
    },
    {
      label: 'Check-in',
      icon: CalendarCheck,
      color: colors.secondary,
      bg: colors.secondarySoft,
      onPress: markAttendance,
    },
    {
      label: 'WhatsApp',
      icon: MessageCircle,
      color: colors.success,
      bg: colors.successSoft,
      onPress: shareWhatsapp,
    },
    {
      label: 'PDF Receipt',
      icon: FileText,
      color: colors.violet,
      bg: colors.violetSoft,
      onPress: exportReceipt,
    },
    {
      label: member.status === 'frozen' ? 'Unfreeze' : 'Freeze',
      icon: Snowflake,
      color: colors.info,
      bg: colors.infoSoft,
      onPress: () => changeStatus(member.status === 'frozen' ? 'active' : 'frozen'),
    },
  ];

  return (
    <View style={styles.page}>
      <ScreenHeader
        title="Member Profile"
        onBack={() => router.back()}
        right={
          <HeaderIconButton tone="danger" onPress={deleteMember}>
            <Trash2 size={17} color={colors.danger} />
          </HeaderIconButton>
        }
      />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 36 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Profile Card */}
        <View style={styles.profileCard}>
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <RadialGradient id="profGlow" cx="50%" cy="0%" rx="70%" ry="85%">
                <Stop offset="0%" stopColor="#C8F542" stopOpacity="0.16" />
                <Stop offset="100%" stopColor="#121216" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx="50%" cy="0%" r="210" fill="url(#profGlow)" />
          </Svg>
          <Avatar name={member.name} size={74} />
          <Text style={styles.name}>{member.name}</Text>
          <Text style={styles.phone}>{member.phone}{member.email ? ` · ${member.email}` : ''}</Text>
          <View style={styles.badgeRow}>
            <StatusBadge label={status} tone={status} />
            <StatusBadge
              label={left < 0 ? 'Expired' : `${left} days left`}
              tone={left < 0 ? 'expired' : left <= 7 ? 'expiring' : 'neutral'}
              showDot={false}
            />
          </View>
        </View>

        {/* Key Metrics */}
        <View style={styles.summaryGrid}>
          <View style={styles.summary}>
            <CalendarDays size={17} color={colors.primary} />
            <Text style={styles.summaryLabel}>Expires On</Text>
            <Text style={styles.summaryValue}>{formatDateShort(member.endDate)}</Text>
          </View>
          <View style={styles.summary}>
            <IndianRupee size={17} color={member.remainingAmount > 0 ? colors.danger : colors.success} />
            <Text style={styles.summaryLabel}>Due Balance</Text>
            <Text style={[styles.summaryValue, member.remainingAmount > 0 && { color: colors.danger }]}>
              {formatCurrency(member.remainingAmount)}
            </Text>
          </View>
        </View>

        <SectionHeader title="Membership Details" />
        <View style={styles.card}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Active Plan</Text>
            <Text style={styles.detailValue}>{member.planName}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Start Date</Text>
            <Text style={styles.detailValue}>{formatDateShort(member.startDate)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Total Fee</Text>
            <Text style={styles.detailValue}>{formatCurrency(member.totalAmount)}</Text>
          </View>
          <View style={[styles.detailRow, styles.rowLast]}>
            <Text style={styles.detailLabel}>Amount Paid</Text>
            <Text style={[styles.detailValue, { color: colors.success }]}>
              {formatCurrency(member.amountPaid)}
            </Text>
          </View>
        </View>

        <SectionHeader title="Quick Actions" />
        <View style={styles.actionsGrid}>
          {actions.map((act) => (
            <Pressable
              key={act.label}
              onPress={act.onPress}
              style={({ pressed }) => [styles.action, pressed && styles.pressedCard]}
            >
              <View style={[styles.actionIcon, { backgroundColor: act.bg }]}>
                <act.icon size={17} color={act.color} />
              </View>
              <Text style={styles.actionText}>{act.label}</Text>
            </Pressable>
          ))}
        </View>

        {member.status !== 'cancelled' ? (
          <Pressable
            onPress={() => changeStatus('cancelled')}
            style={({ pressed }) => [styles.cancelPlanBtn, pressed && styles.pressedCard]}
          >
            <Ban size={16} color={colors.danger} />
            <Text style={styles.cancelPlanText}>Cancel Membership</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => changeStatus('active')}
            style={({ pressed }) => [styles.reactivateBtn, pressed && styles.pressedCard]}
          >
            <RefreshCw size={16} color={colors.success} />
            <Text style={styles.reactivateText}>Reactivate Membership</Text>
          </Pressable>
        )}

        <SectionHeader title="Payment History" meta={`${payments.length} records`} />
        <View style={styles.card}>
          {payments.length === 0 ? (
            <Text style={styles.emptyText}>No payments recorded yet.</Text>
          ) : (
            payments.slice(0, 6).map((payment, idx) => (
              <View
                key={payment.id}
                style={[styles.detailRow, idx === Math.min(payments.length, 6) - 1 && styles.rowLast]}
              >
                <View>
                  <Text style={styles.detailValue}>{formatCurrency(payment.amount)}</Text>
                  <Text style={styles.detailMeta}>
                    {formatDateTiny(payment.date)} · {payment.method} · {payment.type}
                  </Text>
                </View>
                <Text style={styles.txnId}>{payment.transactionId.slice(-8)}</Text>
              </View>
            ))
          )}
        </View>

        <SectionHeader title="Attendance Log" meta={`${attendance.length} visits`} />
        <View style={styles.card}>
          {attendance.length === 0 ? (
            <Text style={styles.emptyText}>No check-ins recorded yet.</Text>
          ) : (
            attendance.slice(0, 8).map((item, idx) => (
              <View
                key={item.id}
                style={[styles.detailRow, idx === Math.min(attendance.length, 8) - 1 && styles.rowLast]}
              >
                <Text style={styles.detailValue}>{formatDateShort(item.date)}</Text>
                <Text style={styles.detailMeta}>{item.checkInTime}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFoundText: { color: colors.muted, fontSize: 15 },
  content: { paddingHorizontal: 18 },

  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 18,
    overflow: 'hidden',
    ...shadow.card,
  },
  name: { color: colors.text, fontSize: 22, fontWeight: '900', marginTop: 12, letterSpacing: -0.4 },
  phone: { color: colors.muted, fontSize: 13, marginTop: 4 },
  badgeRow: { flexDirection: 'row', gap: 8, marginTop: 12 },

  summaryGrid: { flexDirection: 'row', gap: 10, marginTop: 12 },
  summary: {
    flex: 1,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 15,
  },
  summaryLabel: { color: colors.muted, fontSize: 11, fontWeight: '600', marginTop: 10 },
  summaryValue: { color: colors.text, fontSize: 16, fontWeight: '800', marginTop: 3 },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 15,
  },
  detailRow: {
    minHeight: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: 8,
  },
  rowLast: { borderBottomWidth: 0 },
  detailLabel: { color: colors.muted, fontSize: 13 },
  detailValue: { color: colors.text, fontSize: 14, fontWeight: '700' },
  detailMeta: { color: colors.muted, fontSize: 11, marginTop: 2 },
  txnId: { color: colors.dim, fontSize: 10, fontWeight: '700' },
  emptyText: { color: colors.muted, fontSize: 13, paddingVertical: 18, textAlign: 'center' },

  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  action: {
    width: '48.4%',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: { color: colors.text, fontSize: 12, fontWeight: '700', flexShrink: 1 },
  pressedCard: { opacity: 0.8, transform: [{ scale: 0.985 }] },

  cancelPlanBtn: {
    marginTop: 10,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.28)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  cancelPlanText: { color: colors.danger, fontSize: 13, fontWeight: '700' },
  reactivateBtn: {
    marginTop: 10,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.successSoft,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.28)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  reactivateText: { color: colors.success, fontSize: 13, fontWeight: '700' },
});

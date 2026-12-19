import { router } from 'expo-router';
import {
  ChevronRight,
  ClipboardList,
  Dumbbell,
  ReceiptText,
  Settings,
  Sparkles,
  UserRoundCheck,
  WalletCards,
} from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BrandLogo } from '../../components/BrandLogo';
import { SectionHeader } from '../../components/ui';
import { colors, radius, shadow } from '../../constants/theme';
import { useGym } from '../../hooks/useGym';

export default function MoreScreen() {
  const insets = useSafeAreaInsets();
  const { data, replayFlash } = useGym();

  const manageItems = [
    {
      label: 'Membership Plans',
      sub: `${data.plans.filter((p) => p.active).length} active packages`,
      icon: Dumbbell,
      color: colors.primary,
      bg: colors.primarySoft,
      path: '/plans' as const,
    },
    {
      label: 'Expenses',
      sub: `${data.expenses.length} recorded costs`,
      icon: WalletCards,
      color: colors.danger,
      bg: colors.dangerSoft,
      path: '/expenses' as const,
    },
    {
      label: 'Enquiries & Leads',
      sub: `${data.enquiries.filter((e) => e.status !== 'Joined' && e.status !== 'Not Interested').length} open follow-ups`,
      icon: ClipboardList,
      color: colors.warning,
      bg: colors.warningSoft,
      path: '/enquiries' as const,
    },
    {
      label: 'Trainers',
      sub: `${data.trainers.length} coaches`,
      icon: UserRoundCheck,
      color: colors.secondary,
      bg: colors.secondarySoft,
      path: '/trainers' as const,
    },
  ];

  const systemItems = [
    {
      label: 'Reports & Export',
      sub: 'PDF summary & net profit',
      icon: ReceiptText,
      color: colors.success,
      bg: colors.successSoft,
      path: '/reports' as const,
    },
    {
      label: 'Settings & Backup',
      sub: 'Studio profile, JSON backup',
      icon: Settings,
      color: colors.violet,
      bg: colors.violetSoft,
      path: '/settings' as const,
    },
  ];

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, 10) + 115 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.overline}>WORKSPACE</Text>
        <Text style={styles.title}>More</Text>

        {/* Studio Card */}
        <Pressable
          onPress={() => router.push('/settings')}
          style={({ pressed }) => [styles.studioCard, pressed && styles.pressedCard]}
        >
          <BrandLogo size={54} withFrame />
          <View style={styles.studioInfo}>
            <Text style={styles.studioName} numberOfLines={1}>{data.settings.gymName}</Text>
            <Text style={styles.studioMeta} numberOfLines={1}>
              {data.settings.phone || 'Tap to configure studio profile'}
            </Text>
            <View style={styles.studioPill}>
              <Text style={styles.studioPillText}>{data.members.length} members · {data.plans.length} plans</Text>
            </View>
          </View>
          <ChevronRight size={18} color={colors.muted} />
        </Pressable>

        <SectionHeader title="Studio Management" style={{ marginTop: 22 }} />
        <View style={styles.card}>
          {manageItems.map((item, idx) => (
            <Pressable
              key={item.label}
              onPress={() => router.push(item.path)}
              style={({ pressed }) => [
                styles.row,
                idx === manageItems.length - 1 && styles.rowLast,
                pressed && styles.pressedCard,
              ]}
            >
              <View style={[styles.icon, { backgroundColor: item.bg }]}>
                <item.icon size={19} color={item.color} />
              </View>
              <View style={styles.labelWrap}>
                <Text style={styles.label}>{item.label}</Text>
                <Text style={styles.sub}>{item.sub}</Text>
              </View>
              <ChevronRight size={17} color={colors.dim} />
            </Pressable>
          ))}
        </View>

        <SectionHeader title="System & Analytics" />
        <View style={styles.card}>
          {systemItems.map((item) => (
            <Pressable
              key={item.label}
              onPress={() => router.push(item.path)}
              style={({ pressed }) => [styles.row, pressed && styles.pressedCard]}
            >
              <View style={[styles.icon, { backgroundColor: item.bg }]}>
                <item.icon size={19} color={item.color} />
              </View>
              <View style={styles.labelWrap}>
                <Text style={styles.label}>{item.label}</Text>
                <Text style={styles.sub}>{item.sub}</Text>
              </View>
              <ChevronRight size={17} color={colors.dim} />
            </Pressable>
          ))}
          <Pressable
            onPress={replayFlash}
            style={({ pressed }) => [styles.row, styles.rowLast, pressed && styles.pressedCard]}
          >
            <View style={[styles.icon, { backgroundColor: colors.primarySoft }]}>
              <Sparkles size={19} color={colors.primary} />
            </View>
            <View style={styles.labelWrap}>
              <Text style={styles.label}>Preview Flash Screen</Text>
              <Text style={styles.sub}>Replay GymFlow intro animation</Text>
            </View>
            <ChevronRight size={17} color={colors.dim} />
          </Pressable>
        </View>

        <Text style={styles.footer}>GYMFLOW · SMART STUDIO OS · v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 18 },
  overline: { color: colors.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: colors.text, fontSize: 28, fontWeight: '900', letterSpacing: -0.6, marginTop: 2, marginBottom: 16 },

  studioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: 16,
    ...shadow.card,
  },
  studioInfo: { flex: 1, marginHorizontal: 14 },
  studioName: { color: colors.text, fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  studioMeta: { color: colors.muted, fontSize: 12, marginTop: 2 },
  studioPill: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  studioPillText: { color: colors.primary, fontSize: 10, fontWeight: '700' },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    height: 70,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLast: { borderBottomWidth: 0 },
  pressedCard: { backgroundColor: colors.surfaceBright },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelWrap: { flex: 1, marginHorizontal: 13 },
  label: { color: colors.text, fontSize: 15, fontWeight: '700' },
  sub: { color: colors.muted, fontSize: 11, marginTop: 2 },
  footer: {
    color: colors.dim,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
    textAlign: 'center',
    marginTop: 26,
  },
});

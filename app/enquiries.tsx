import { router } from 'expo-router';
import { Calendar, ClipboardList, Phone, Plus, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Avatar,
  BottomSheetModal,
  ChipButton,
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
import { Enquiry } from '../types';
import { formatDateTiny, todayKey } from '../utils/membership';

const statuses: Enquiry['status'][] = ['New', 'Contacted', 'Interested', 'Joined', 'Not Interested'];

function statusTone(status: Enquiry['status']) {
  if (status === 'Joined') return 'active' as const;
  if (status === 'Interested') return 'primary' as const;
  if (status === 'Contacted') return 'info' as const;
  if (status === 'Not Interested') return 'expired' as const;
  return 'expiring' as const;
}

export default function EnquiriesScreen() {
  const { data, updateData } = useGym();
  const insets = useSafeAreaInsets();
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [plan, setPlan] = useState('');
  const [followUp, setFollowUp] = useState(todayKey());
  const [status, setStatus] = useState<Enquiry['status']>('New');

  const save = () => {
    if (!name.trim() || !phone.trim()) {
      Alert.alert('Missing details', 'Enter name and mobile number.');
      return;
    }
    const enquiry: Enquiry = {
      id: Date.now().toString(),
      name: name.trim(),
      phone: phone.trim(),
      interestedPlan: plan || 'Not specified',
      enquiryDate: todayKey(),
      followUpDate: followUp,
      notes: '',
      status,
    };
    updateData((current) => ({ ...current, enquiries: [enquiry, ...current.enquiries] })).then(() => {
      setVisible(false);
      setName('');
      setPhone('');
      setPlan('');
    });
  };

  const remove = (enquiry: Enquiry) =>
    Alert.alert('Delete enquiry?', 'This enquiry record will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          updateData((current) => ({
            ...current,
            enquiries: current.enquiries.filter((item) => item.id !== enquiry.id),
          })),
      },
    ]);

  const cycleStatus = (enquiry: Enquiry) => {
    const nextIdx = (statuses.indexOf(enquiry.status) + 1) % statuses.length;
    const next = statuses[nextIdx];
    updateData((current) => ({
      ...current,
      enquiries: current.enquiries.map((item) =>
        item.id === enquiry.id ? { ...item, status: next } : item
      ),
    }));
  };

  return (
    <View style={styles.page}>
      <ScreenHeader
        title="Enquiries"
        subtitle={`${data.enquiries.length} total leads`}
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
        {data.enquiries.length === 0 ? (
          <EmptyState
            icon={<ClipboardList size={26} color={colors.primary} />}
            title="No enquiries yet"
            subtitle="Track walk-ins, phone leads, and follow-ups in one place."
            actionLabel="Add Lead"
            onAction={() => setVisible(true)}
          />
        ) : (
          data.enquiries.map((enquiry) => (
            <View key={enquiry.id} style={styles.card}>
              <View style={styles.cardTop}>
                <Avatar name={enquiry.name} size={44} />
                <View style={styles.cardText}>
                  <Text style={styles.name}>{enquiry.name}</Text>
                  <Text style={styles.meta}>
                    {enquiry.phone} · {enquiry.interestedPlan}
                  </Text>
                  <View style={styles.followRow}>
                    <Calendar size={11} color={colors.primary} />
                    <Text style={styles.follow}>Follow up {formatDateTiny(enquiry.followUpDate)}</Text>
                  </View>
                </View>
                <Pressable onPress={() => cycleStatus(enquiry)} hitSlop={6}>
                  <StatusBadge label={enquiry.status} tone={statusTone(enquiry.status)} />
                </Pressable>
              </View>
              <View style={styles.cardActions}>
                <Pressable
                  onPress={() => void Linking.openURL(`tel:${enquiry.phone}`)}
                  style={styles.cardBtn}
                >
                  <Phone size={13} color={colors.success} />
                  <Text style={[styles.cardBtnText, { color: colors.success }]}>Call</Text>
                </Pressable>
                <Pressable onPress={() => cycleStatus(enquiry)} style={styles.cardBtn}>
                  <Text style={[styles.cardBtnText, { color: colors.primary }]}>Next Status</Text>
                </Pressable>
                <Pressable onPress={() => remove(enquiry)} style={styles.cardBtn}>
                  <Trash2 size={13} color={colors.danger} />
                  <Text style={[styles.cardBtnText, { color: colors.danger }]}>Delete</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <BottomSheetModal
        visible={visible}
        title="New Enquiry"
        subtitle="Log a prospective member lead"
        onClose={() => setVisible(false)}
      >
        <FormInput
          label="Full Name"
          value={name}
          onChangeText={setName}
          placeholder="Prospective member"
          containerStyle={{ marginTop: -6 }}
        />
        <FormInput
          label="Mobile Number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="+91 98765 43210"
        />
        <View style={styles.twoCol}>
          <FormInput
            label="Interested Plan"
            value={plan}
            onChangeText={setPlan}
            placeholder="Quarterly"
            containerStyle={{ flex: 1 }}
          />
          <FormInput
            label="Follow-up Date"
            value={followUp}
            onChangeText={setFollowUp}
            placeholder="YYYY-MM-DD"
            containerStyle={{ flex: 1 }}
          />
        </View>
        <Text style={styles.fieldLabel}>LEAD STATUS</Text>
        <View style={styles.chips}>
          {statuses.map((item) => (
            <ChipButton key={item} label={item} size="sm" active={status === item} onPress={() => setStatus(item)} />
          ))}
        </View>
        <View style={styles.modalActions}>
          <SecondaryButton label="Cancel" onPress={() => setVisible(false)} style={{ flex: 1 }} />
          <PrimaryButton label="Save Lead" onPress={save} style={{ flex: 1.4, height: 50 }} />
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
    marginBottom: 11,
    overflow: 'hidden',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  cardText: { flex: 1, marginHorizontal: 12 },
  name: { color: colors.text, fontSize: 15, fontWeight: '700' },
  meta: { color: colors.muted, fontSize: 11, marginTop: 3 },
  followRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  follow: { color: colors.primary, fontSize: 11, fontWeight: '600' },
  cardActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  cardBtn: {
    flex: 1,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  cardBtnText: { fontSize: 12, fontWeight: '700' },

  twoCol: { flexDirection: 'row', gap: 10 },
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

import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { Member } from '../types';

export async function requestNotificationPermission() {
  if (Platform.OS === 'web') return false;
  const result = await Notifications.requestPermissionsAsync();
  return result.status === 'granted';
}

export async function scheduleExpiryReminders(members: Member[]) {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const member of members) {
    const end = new Date(`${member.endDate}T09:00:00`);
    const diff = Math.ceil((end.getTime() - Date.now()) / 86400000);
    if (diff >= 0 && diff <= 7) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Gym membership reminder', body: `${member.name}'s membership expires on ${member.endDate}` },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: end,
        },
      });
    }
  }
}

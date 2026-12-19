import AsyncStorage from '@react-native-async-storage/async-storage';
import { GymData, GymSettings, Plan } from '../types';

const KEY = '@gymflow/data';

const defaultPlans: Plan[] = [
  { id: 'plan-monthly', name: 'Monthly', durationMonths: 1, price: 1500, description: 'Monthly gym access', active: true },
  { id: 'plan-quarterly', name: 'Quarterly', durationMonths: 3, price: 4000, description: 'Three month gym access', active: true },
  { id: 'plan-half-year', name: 'Half Yearly', durationMonths: 6, price: 7200, description: 'Six month gym access', active: true },
  { id: 'plan-yearly', name: 'Yearly', durationMonths: 12, price: 12000, description: 'Annual gym access', active: true },
];

export const defaultSettings: GymSettings = {
  gymName: 'My Gym',
  logo: '',
  phone: '',
  address: '',
  email: '',
  currency: '₹',
  dateFormat: 'DD/MM/YYYY',
  theme: 'Light',
  notificationsEnabled: true,
};

export const defaultData: GymData = {
  members: [],
  plans: defaultPlans,
  payments: [],
  attendances: [],
  renewals: [],
  expenses: [],
  enquiries: [],
  trainers: [],
  settings: defaultSettings,
};

export async function loadGymData(): Promise<GymData> {
  const value = await AsyncStorage.getItem(KEY);
  if (!value) return defaultData;
  const parsed = JSON.parse(value) as Partial<GymData>;
  return {
    members: parsed.members || [],
    plans: parsed.plans || defaultPlans,
    payments: parsed.payments || [],
    attendances: parsed.attendances || [],
    renewals: parsed.renewals || [],
    expenses: parsed.expenses || [],
    enquiries: parsed.enquiries || [],
    trainers: parsed.trainers || [],
    settings: { ...defaultSettings, ...(parsed.settings || {}) },
  };
}

export async function saveGymData(data: GymData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}

export async function exportGymData(): Promise<string> {
  return JSON.stringify(await loadGymData(), null, 2);
}

export async function importGymData(json: string): Promise<GymData> {
  const parsed = JSON.parse(json) as GymData;
  if (!parsed || !Array.isArray(parsed.members) || !Array.isArray(parsed.plans)) {
    throw new Error('Invalid GymFlow backup file');
  }
  await saveGymData(parsed);
  return parsed;
}

export async function clearGymData(): Promise<GymData> {
  await AsyncStorage.removeItem(KEY);
  return defaultData;
}

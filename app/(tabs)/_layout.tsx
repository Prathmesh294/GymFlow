import { Tabs } from 'expo-router';
import { CalendarCheck, LayoutDashboard, MoreHorizontal, Users, WalletCards } from 'lucide-react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../../constants/theme';

function TabIcon({
  focused,
  children,
}: {
  focused: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      {children}
    </View>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 10);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarHideOnKeyboard: true,
        tabBarShowLabel: true,
        tabBarStyle: {
          position: 'absolute',
          left: 14,
          right: 14,
          bottom: bottomOffset,
          height: 68,
          borderRadius: radius.xl + 2,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 8 : 10,
          backgroundColor: 'rgba(18, 18, 24, 0.96)',
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: colors.borderStrong,
          borderTopColor: colors.borderStrong,
          ...shadow.tabBar,
        },
        tabBarItemStyle: {
          paddingVertical: 2,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          marginTop: 2,
          letterSpacing: 0.2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <LayoutDashboard color={color} size={19} strokeWidth={focused ? 2.4 : 2} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="members"
        options={{
          title: 'Members',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <Users color={color} size={19} strokeWidth={focused ? 2.4 : 2} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="payments"
        options={{
          title: 'Payments',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <WalletCards color={color} size={19} strokeWidth={focused ? 2.4 : 2} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="attendance"
        options={{
          title: 'Check-in',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <CalendarCheck color={color} size={19} strokeWidth={focused ? 2.4 : 2} />
            </TabIcon>
          ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'More',
          tabBarIcon: ({ color, focused }) => (
            <TabIcon focused={focused}>
              <MoreHorizontal color={color} size={19} strokeWidth={focused ? 2.4 : 2} />
            </TabIcon>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 40,
    height: 30,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: colors.primarySoft,
  },
});

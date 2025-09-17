import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../data/AuthContext';

interface MenuItem {
  icon: string;
  label: string;
  desc?: string;
  gradientColors: [string, string];
  action?: () => void;
}

interface MenuSectionProps {
  title?: string;
  items: MenuItem[];
}

const MenuSection: React.FC<MenuSectionProps> = ({ title, items }) => (
  <View style={styles.section}>
    {title && <Text style={styles.sectionTitle}>{title}</Text>}
    <View style={styles.sectionContainer}>
      {items.map((item, index) => (
        <TouchableOpacity
          key={index}
          onPress={item.action}
          style={styles.menuItem}
        >
          <LinearGradient
            colors={item.gradientColors}
            style={styles.iconContainer}
          >
            <FontAwesome5 name={item.icon} size={20} color="white" />
          </LinearGradient>
          <View style={styles.itemText}>
            <Text style={styles.itemLabel}>{item.label}</Text>
            {item.desc && <Text style={styles.itemDesc}>{item.desc}</Text>}
          </View>
          <FontAwesome5 name="chevron-right" size={16} color="#9ca3af" />
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

export default function MenuTab() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleEditProfile = () => {
    router.push('/MenuPages/Profile');
  };

  const handleSettingsClick = () => {
    console.log('Settings clicked');
  };

  const handleLogout = async () => {
    await logout();
    router.push('/loginPages/LoginTab');
  };

  const accountItems: MenuItem[] = [
    {
      icon: 'pencil-alt',
      label: 'Edit Profile',
      desc: 'Change your name, bio, and other details',
      gradientColors: ['#3b82f6', '#2563eb'],
      action: handleEditProfile
    },
    {
      icon: 'user',
      label: 'Account Settings',
      desc: 'Privacy, security, and account preferences',
      gradientColors: ['#a855f7', '#7e22ce'],
      action: handleSettingsClick
    },
    {
      icon: 'shield-alt',
      label: 'Privacy & Security',
      desc: 'Manage your privacy and security settings',
      gradientColors: ['#22c55e', '#15803d'],
      action: handleSettingsClick
    }
  ];

  const appItems: MenuItem[] = [
    {
      icon: 'bell',
      label: 'Notifications',
      desc: 'Push notifications and alerts',
      gradientColors: ['#f97316', '#ea580c'],
      action: handleSettingsClick
    },
    {
      icon: 'comment',
      label: 'Chat Settings',
      desc: 'Message preferences and chat options',
      gradientColors: ['#6366f1', '#4f46e5'],
      action: handleSettingsClick
    },
    {
      icon: 'user-times',
      label: 'Anonymous Chat',
      desc: 'Anonymous messaging preferences',
      gradientColors: ['#6b7280', '#4b5563'],
      action: handleSettingsClick
    },
    {
      icon: 'cog',
      label: 'General Settings',
      desc: 'App preferences and general settings',
      gradientColors: ['#64748b', '#475569'],
      action: handleSettingsClick
    }
  ];

  const supportItems: MenuItem[] = [
    {
      icon: 'question-circle',
      label: 'Help & Support',
      desc: 'Get help and contact support',
      gradientColors: ['#14b8a6', '#0f766e'],
      action: handleSettingsClick
    },
    {
      icon: 'sign-out-alt',
      label: 'Log Out',
      gradientColors: ['#ef4444', '#dc2626'],
      action: handleLogout
    }
  ];

  return (
    <ScrollView style={styles.container}>
      <LinearGradient colors={['#3b82f6', '#a78bfa']} style={styles.header}>
        <View style={styles.profileRow}>
          <View style={styles.avatarContainer}>
            <Image
              source={{ uri: user?.user.profilePicture }}
              style={styles.avatar}
              resizeMode="cover"
            />
            <TouchableOpacity style={styles.cameraButton}>
              <FontAwesome5 name="camera" size={16} color="#374151" />
            </TouchableOpacity>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.userName}>{user?.user.firstName} {user?.user.lastName}</Text>
            <Text style={styles.userHandle}>@{user?.user.email.split('@')[0]}</Text>
            <Text style={styles.userLocation}>📍 {user?.user.country}</Text>
          </View>
        </View>
        <LinearGradient colors={['#ffffff1a', '#ffffff1a']} style={styles.statsContainer}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>245</Text>
            <Text style={styles.statLabel}>Posts</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>1.2K</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>890</Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
        </LinearGradient>
      </LinearGradient>
      <View style={styles.menuContent}>
        <MenuSection title="Account" items={accountItems} />
        <MenuSection title="App Settings" items={appItems} />
        <MenuSection title="Support" items={supportItems} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  header: { paddingHorizontal: 24, paddingVertical: 32 },
  profileRow: { flexDirection: 'row', alignItems: 'center' },
  avatarContainer: { position: 'relative' },
  avatar: { width: 80, height: 80, borderRadius: 40, borderWidth: 4, borderColor: '#ffffff4d' },
  cameraButton: { position: 'absolute', bottom: -4, right: -4, width: 32, height: 32, backgroundColor: 'white', borderRadius: 16, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  profileInfo: { marginLeft: 20, flex: 1 },
  userName: { fontSize: 24, fontWeight: 'bold', color: 'white' },
  userHandle: { fontSize: 14, color: '#bfdbfe' },
  userLocation: { fontSize: 14, color: '#bfdbfe', marginTop: 4 },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 24, borderRadius: 12, padding: 16 },
  stat: { alignItems: 'center' },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: 'white' },
  statLabel: { fontSize: 12, color: '#bfdbfe' },
  menuContent: { paddingHorizontal: 16, paddingVertical: 24, marginTop: -16 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 14, fontWeight: '500', color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12, paddingHorizontal: 16 },
  sectionContainer: { backgroundColor: 'white', borderRadius: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  menuItem: { width: '100%', padding: 16, flexDirection: 'row', alignItems: 'center' },
  iconContainer: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  itemText: { flex: 1, alignItems: 'flex-start' },
  itemLabel: { fontWeight: '500', color: '#111827' },
  itemDesc: { fontSize: 12, color: '#6b7280' }
});
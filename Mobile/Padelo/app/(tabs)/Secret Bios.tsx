import { FontAwesome } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_BASE_URL, API_SECRET_URL } from '../data/API';
import { useAuth } from '../data/AuthContext';

interface SecretBio {
  id?: number;
  nickName?: string;
  aiAvatar?: string;
  aboutMe?: string;
  age?: number;
  country?: string;
  hobbiesList?: string[];
  gender?: string | null;
  race?: string | null;
  skinColor?: string | null;
  zodiac?: string | null;
  tattoo?: boolean;
  user?: { online?: boolean; gender?: string; race?: string };
}

interface AnonymousChat {
  id: number;
  name: string;
  age: number | string;
  location: string;
  hobbies: string[];
  about: string;
  avatar: string;
  isOnline: boolean;
  gender: string | null;
  race: string | null;
  skinColor: string | null;
  zodiac: string | null;
  tattoo: boolean;
}

interface BioForm {
  nickName: string;
  aiAvatar: string;
  aboutMe: string;
  skinColor: string;
  tattoo: boolean;
}

const AnonymousChatTab: React.FC = () => {
  const { token } = useAuth();
  const [secretBioData, setSecretBioData] = useState<SecretBio | null>(null);
  const [isLoadingBio, setIsLoadingBio] = useState(true);
  const [isCreatingBio, setIsCreatingBio] = useState(false);
  const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);
  const [avatarData, setAvatarData] = useState<any | null>(null);
  const [availableUsers, setAvailableUsers] = useState<AnonymousChat[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'discover'>('profile'); // New state for tab switching
  const [bioForm, setBioForm] = useState<BioForm>({
    nickName: '',
    aiAvatar: '',
    aboutMe: '',
    skinColor: '',
    tattoo: false,
  });
  const [alert, setAlert] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Custom alert function
  const showAlert = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 3000);
  };

  // Fetch user's secret bio
  const getSecretBio = async () => {
    setIsLoadingBio(true);
    try {
      const response = await fetch(`${API_SECRET_URL}/get-secret-bio`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const result = await response.json();
        setSecretBioData(result.data || null);
      } else {
        setSecretBioData(null);
      }
    } catch (error) {
      console.error('Error fetching secret bio:', error);
      setSecretBioData(null);
    }
    setIsLoadingBio(false);
  };

  // Fetch secret bio on mount
  useEffect(() => {
    getSecretBio();
  }, [token]);

  // Fetch matches when secret bio exists
  useEffect(() => {
    if (secretBioData && activeTab === 'discover') {
      fetchMatches();
    }
  }, [secretBioData, token, activeTab]);

  const fetchMatches = async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch(`${API_SECRET_URL}/matches`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const result = await response.json();
        const matches = result.data || [];
        const mappedUsers: AnonymousChat[] = matches.map((match: any) => ({
          id: match.id,
          name: match.nickName || match.user?.firstName || 'Anonymous',
          age: match.age || 'Unknown',
          location: match.country || 'Unknown',
          hobbies: match.hobbiesList || [],
          about: match.aboutMe || '',
          isOnline: match.user?.online || false,
          avatar: match.aiAvatar || '🧑',
          gender: match.gender || match.user?.gender || null,
          race: match.race || match.user?.race || null,
          skinColor: match.skinColor || null,
          zodiac: match.zodiac || null,
          tattoo: match.tattoo || false,
        }));
        setAvailableUsers(mappedUsers);
      } else {
        console.error('Failed to fetch matches');
        console.log(response)
        setAvailableUsers([]);
      }
    } catch (error) {
      console.error('Error fetching matches:', error);
      setAvailableUsers([]);
    }
    setIsRefreshing(false);
  };

  const matchUser = async (user: AnonymousChat) => {
    showAlert(`Sending match request to ${user.name}! 💫`, 'info');
    try {
      const response = await fetch(`${API_SECRET_URL}/send/${user.id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        showAlert('Match request sent successfully!', 'success');
        setAvailableUsers((prevUsers) => prevUsers.filter((u) => u.id !== user.id));
      } else {
        showAlert('Error sending match request. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error sending match request:', error);
      showAlert('Error sending match request. Please try again.', 'error');
    }
  };

  const createSecretBio = async () => {
    if (!bioForm.nickName.trim() || !bioForm.aboutMe.trim()) {
      showAlert('Please fill in all required fields (Nickname and About Me)', 'error');
      return;
    }
    if (!bioForm.aiAvatar) {
      showAlert('Please generate an avatar before creating your bio', 'error');
      return;
    }
    setIsCreatingBio(true);
    try {
      const response = await fetch(`${API_SECRET_URL}/create-secret-bio`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(bioForm),
      });
      if (response.ok) {
        const result = await response.json();
        setSecretBioData(result.data || bioForm);
        showAlert('Secret bio created successfully!', 'success');
      } else {
        const errorText = await response.text();
        showAlert(`Error creating secret bio: ${errorText}`, 'error');
      }
    } catch (error) {
      console.error('Error creating secret bio:', error);
      showAlert('Error creating secret bio. Please try again.', 'error');
    }
    setIsCreatingBio(false);
  };

  const handleFormChange = (field: keyof BioForm, value: string | boolean) => {
    setBioForm((prev) => ({ ...prev, [field]: value }));
  };

  const getAvatarOptions = async () => {
    setIsGeneratingAvatar(true);
    try {
      const response = await fetch(`${API_BASE_URL}/get-all-behavior`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await response.json();
      setAvatarData(result.data);
    } catch (error) {
      console.error('API error:', error);
      showAlert('Error fetching avatar options.', 'error');
    }
    setIsGeneratingAvatar(false);
  };

  const handleAvatarGenerated = (newAvatar: string) => {
    if (secretBioData) {
      setSecretBioData((prev) => prev ? { ...prev, aiAvatar: newAvatar } : null);
    } else {
      handleFormChange('aiAvatar', newAvatar);
    }
    setAvatarData(null);
  };

  const renderAvatar = (avatar: string) => {
    if (avatar.startsWith('http') || avatar.startsWith('data:')) {
      return <Image source={{ uri: avatar }} style={styles.avatarImage} />;
    }
    return <Text style={styles.avatarText}>{avatar}</Text>;
  };

  // Loading state
  if (isLoadingBio) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Loading your profile...</Text>
      </View>
    );
  }

  // No secret bio: show creation form
  if (!secretBioData) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Create Your Secret Bio</Text>
          <Text style={styles.headerSubtitle}>Set up your anonymous profile to start matching</Text>
        </View>

        <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.formCard}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Nickname *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your nickname"
                value={bioForm.nickName}
                onChangeText={(text) => handleFormChange('nickName', text)}
                placeholderTextColor="#9ca3af"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>AI Avatar *</Text>
              <TouchableOpacity
                style={styles.generateButton}
                onPress={getAvatarOptions}
                disabled={isGeneratingAvatar}
              >
                <FontAwesome name="magic" size={16} color="#ffffff" style={styles.buttonIcon} />
                <Text style={styles.generateButtonText}>
                  {isGeneratingAvatar ? 'Generating...' : 'Generate Avatar'}
                </Text>
              </TouchableOpacity>
              <View style={styles.avatarPreviewContainer}>
                {renderAvatar(bioForm.aiAvatar || '🧑')}
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>About Me *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Tell others about yourself..."
                value={bioForm.aboutMe}
                onChangeText={(text) => handleFormChange('aboutMe', text)}
                multiline
                numberOfLines={4}
                placeholderTextColor="#9ca3af"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Skin Color</Text>
              <TextInput
                style={styles.input}
                placeholder="Optional"
                value={bioForm.skinColor}
                onChangeText={(text) => handleFormChange('skinColor', text)}
                placeholderTextColor="#9ca3af"
              />
            </View>

            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => handleFormChange('tattoo', !bioForm.tattoo)}
            >
              <View style={[styles.checkbox, bioForm.tattoo && styles.checkboxChecked]}>
                {bioForm.tattoo && <FontAwesome name="check" size={12} color="#ffffff" />}
              </View>
              <Text style={styles.checkboxLabel}>I have tattoos</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.createButton, (!bioForm.aiAvatar || isCreatingBio) && styles.createButtonDisabled]}
              onPress={createSecretBio}
              disabled={!bioForm.aiAvatar || isCreatingBio}
            >
              <Text style={styles.createButtonText}>
                {isCreatingBio ? 'Creating Profile...' : 'Create Secret Bio'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    );
  }

  // Secret bio exists: show profile and matches with tabs
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Anonymous Chat</Text>
        <Text style={styles.headerSubtitle}>Connect anonymously with like-minded people</Text>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'profile' && styles.activeTab]}
          onPress={() => setActiveTab('profile')}
        >
          <FontAwesome name="user" size={16} color={activeTab === 'profile' ? '#6366f1' : '#6b7280'} />
          <Text style={[styles.tabText, activeTab === 'profile' && styles.activeTabText]}>My Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'discover' && styles.activeTab]}
          onPress={() => setActiveTab('discover')}
        >
          <FontAwesome name="compass" size={16} color={activeTab === 'discover' ? '#6366f1' : '#6b7280'} />
          <Text style={[styles.tabText, activeTab === 'discover' && styles.activeTabText]}>Secret Bio</Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'profile' ? (
        // My Profile Tab
        <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.profileCard}>
            <View style={styles.profileHeader}>
              <View style={styles.avatarContainer}>
                {renderAvatar(secretBioData.aiAvatar || '🧑')}
              </View>
              <Text style={styles.profileName}>{secretBioData.nickName || 'You'}</Text>
              <TouchableOpacity style={styles.editButton}>
                <FontAwesome name="edit" size={14} color="#6366f1" />
                <Text style={styles.editButtonText}>Edit Profile</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.profileDetails}>
              <View style={styles.detailRow}>
                <FontAwesome name="birthday-cake" size={16} color="#6b7280" />
                <Text style={styles.detailText}>{secretBioData.age || 'Age not specified'}</Text>
              </View>
              <View style={styles.detailRow}>
                <FontAwesome name="map-marker" size={16} color="#6b7280" />
                <Text style={styles.detailText}>{secretBioData.country || 'Location not specified'}</Text>
              </View>
              <View style={styles.detailRow}>
                <FontAwesome name="venus-mars" size={16} color="#6b7280" />
                <Text style={styles.detailText}>{secretBioData.gender || 'Gender not specified'}</Text>
              </View>
            </View>

            {secretBioData.hobbiesList && secretBioData.hobbiesList.length > 0 && (
              <View style={styles.hobbiesSection}>
                <Text style={styles.sectionTitle}>Hobbies & Interests</Text>
                <View style={styles.hobbiesGrid}>
                  {secretBioData.hobbiesList.map((hobby, index) => (
                    <View key={index} style={styles.hobbyChip}>
                      <Text style={styles.hobbyText}>{hobby}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {secretBioData.aboutMe && (
              <View style={styles.aboutSection}>
                <Text style={styles.sectionTitle}>About Me</Text>
                <Text style={styles.aboutText}>{secretBioData.aboutMe}</Text>
              </View>
            )}

            <View style={styles.additionalInfo}>
              <Text style={styles.sectionTitle}>Additional Information</Text>
              <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Race</Text>
                  <Text style={styles.infoValue}>{secretBioData.race || 'Not specified'}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Skin Color</Text>
                  <Text style={styles.infoValue}>{secretBioData.skinColor || 'Not specified'}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Zodiac</Text>
                  <Text style={styles.infoValue}>{secretBioData.zodiac || 'Not specified'}</Text>
                </View>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Tattoos</Text>
                  <Text style={styles.infoValue}>{secretBioData.tattoo ? 'Yes' : 'No'}</Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      ) : (
        // Discover Tab
        <View style={styles.discoverContainer}>
          <View style={styles.searchSection}>
            <View style={styles.searchContainer}>
              <FontAwesome name="search" size={16} color="#9ca3af" style={styles.searchIcon} />
              <TextInput
                placeholder="Search profiles..."
                style={styles.searchInput}
                placeholderTextColor="#9ca3af"
              />
            </View>
            <TouchableOpacity
              style={styles.refreshButton}
              onPress={fetchMatches}
              disabled={isRefreshing}
            >
              <FontAwesome
                name="refresh"
                size={16}
                color="#6366f1"
                style={isRefreshing ? styles.spinning : {}}
              />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.profilesList} showsVerticalScrollIndicator={false}>
            {isRefreshing ? (
              <View style={styles.loadingState}>
                <ActivityIndicator size="large" color="#6366f1" />
                <Text style={styles.loadingText}>Finding profiles...</Text>
              </View>
            ) : availableUsers.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateIcon}>🔍</Text>
                <Text style={styles.emptyStateTitle}>No Profiles Found</Text>
                <Text style={styles.emptyStateText}>Try refreshing to discover new people!</Text>
              </View>
            ) : (
              availableUsers.map((user) => (
                <View key={user.id} style={styles.userCard}>
                  <View style={styles.userHeader}>
                    <View style={styles.userAvatarContainer}>
                      {renderAvatar(user.avatar)}
                      <View style={[styles.statusIndicator, user.isOnline && styles.onlineIndicator]} />
                    </View>
                    <View style={styles.userInfo}>
                      <Text style={styles.userName}>{user.name}</Text>
                      <Text style={styles.userAgeLocation}>{user.age} • {user.location}</Text>
                      <View style={styles.statusContainer}>
                        <View style={[styles.statusDot, user.isOnline && styles.onlineDot]} />
                        <Text style={styles.statusText}>{user.isOnline ? 'Online' : 'Offline'}</Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      style={styles.matchButton}
                      onPress={() => matchUser(user)}
                    >
                      <FontAwesome name="heart" size={16} color="#ffffff" />
                    </TouchableOpacity>
                  </View>

                  {user.about && (
                    <Text style={styles.userAbout} numberOfLines={2}>{user.about}</Text>
                  )}

                  {user.hobbies.length > 0 && (
                    <View style={styles.userHobbies}>
                      {user.hobbies.slice(0, 3).map((hobby, index) => (
                        <View key={index} style={styles.hobbyTag}>
                          <Text style={styles.hobbyTagText}>{hobby}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ))
            )}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },

  // Loading
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 12,
  },

  // Header
  header: {
    backgroundColor: '#ffffff',
    paddingTop: 50,
    paddingHorizontal: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1e293b',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#64748b',
  },

  // Tabs
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    marginHorizontal: 24,
    marginTop: 20,
    borderRadius: 16,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  activeTab: {
    backgroundColor: '#f1f5f9',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
    marginLeft: 8,
  },
  activeTabText: {
    color: '#6366f1',
  },

  // Scroll Container
  scrollContainer: {
    flex: 1,
    paddingTop: 20,
  },

  // Form Card (Bio Creation)
  formCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 24,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 24,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1e293b',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  generateButton: {
    backgroundColor: '#6366f1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  buttonIcon: {
    marginRight: 8,
  },
  generateButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  avatarPreviewContainer: {
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: '#6366f1',
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#374151',
  },
  createButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  createButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },

  // Profile Card
  profileCard: {
    backgroundColor: '#ffffff',
    marginHorizontal: 24,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 24,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarText: {
    fontSize: 60,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f1f5f9',
    borderRadius: 20,
  },
  editButtonText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  profileDetails: {
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailText: {
    fontSize: 16,
    color: '#64748b',
    marginLeft: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 12,
  },
  hobbiesSection: {
    marginBottom: 24,
  },
  hobbiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  hobbyChip: {
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  hobbyText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '600',
  },
  aboutSection: {
    marginBottom: 24,
  },
  aboutText: {
    fontSize: 16,
    color: '#64748b',
    lineHeight: 24,
  },
  additionalInfo: {
    marginBottom: 16,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  infoItem: {
    width: '50%',
    paddingRight: 12,
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    color: '#1e293b',
  },

  // Discover Tab
  discoverContainer: {
    flex: 1,
    paddingTop: 20,
  },
  searchSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1e293b',
  },
  refreshButton: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
  },


  title: { fontSize: 22, fontWeight: "700", color: "#111827" },
  plusButton: { padding: 8 },

  // TEXTS
  description: { fontSize: 15, color: "#6b7280", marginTop: 8, marginHorizontal: 20, lineHeight: 20 },
  formText: { fontSize: 12, color: "#6b7280", marginTop: 4 },

  // FORM
  formContainer: { padding: 20 },

  selectContainer: { width: "100%" },

  // CHECKBOX

  submitButton: {
    backgroundColor: "#2563eb",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 8,
  },
  submitButtonDisabled: { backgroundColor: "#9ca3af" },
  submitButtonText: { fontSize: 16, color: "#ffffff", fontWeight: "700" },

  // ALERT
  alert: {
    position: "absolute",
    top: 20,
    left: 20,
    right: 20,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  alertSuccess: { backgroundColor: "#22c55e" },
  alertError: { backgroundColor: "#ef4444" },
  alertInfo: { backgroundColor: "#3b82f6" },
  alertText: { color: "#ffffff", fontSize: 14, fontWeight: "500" },

  // PROFILE
  profileSection: { padding: 20, backgroundColor: "#ffffff", borderRadius: 16, margin: 16, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  profileAvatarContainer: { alignItems: "center", marginBottom: 16 },
  profileDetail: { flexDirection: "row", marginVertical: 4 },
  detailLabel: { fontSize: 14, fontWeight: "600", color: "#6b7280", marginRight: 6 },
  detailValue: { fontSize: 14, color: "#111827" },
  hobbiesContainer: { flexDirection: "row", flexWrap: "wrap", marginTop: 6 },
  hobbyTag: {
    backgroundColor: "#e0f2fe",
    color: "#0369a1",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 14,
    marginRight: 6,
    marginBottom: 6,
    fontSize: 12,
    fontWeight: "500",
  },
  aboutTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },

  matchButton: {
    marginTop: 8,
    backgroundColor: '#3b82f6',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  matchButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },


  // MATCHES
  matchesContainer: { flex: 1, paddingHorizontal: 16 },
  matchesHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  matchesTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },
  refreshButtonText: { fontSize: 14, color: "#374151", fontWeight: "500" },

  profileItem: {
    flexDirection: "row",
    padding: 14,
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  mediumAvatar: { width: 80, height: 80, justifyContent: "center", alignItems: "center", marginRight: 14 },

  profileInfo: { flex: 1 },
  profileAgeLocation: { fontSize: 13, color: "#6b7280", marginTop: 2 },
  onlineStatus: { flexDirection: "row", alignItems: "center", marginVertical: 4 },
  offlineStatus: { flexDirection: "row", alignItems: "center", marginVertical: 4 },
  onlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#22c55e", marginRight: 6 },
  offlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#9ca3af", marginRight: 6 },
  statusText: { fontSize: 12, color: "#6b7280" },

  // STATES
  emptyState: { alignItems: "center", padding: 24 },
  emptyStateIcon: { fontSize: 28, color: "#9ca3af" },
  emptyStateText: { fontSize: 14, color: "#6b7280", textAlign: "center", marginTop: 6 },
});


export default AnonymousChatTab;
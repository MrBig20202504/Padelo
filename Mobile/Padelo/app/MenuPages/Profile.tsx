import { FontAwesome5 } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import { Image, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../data/AuthContext';

export default function EditProfile() {
    const { user, token } = useAuth();
    const [profile, setProfile] = useState({
        firstName: user?.user.firstName || '',
        lastName: user?.user.lastName || '',
        email: user?.user.email || '',
        phoneNumber: user?.user.phoneNumber || '',
        address: user?.user.address || '',
        profilePicture: user?.user.profilePicture || '',
        dateOfBirth: new Date(user?.user.dateOfBirth || Date.now()),
        country: user?.user.country || '',
        gender: user?.user.gender || '',
        race: user?.user.race || '',
        hobbies: user?.user.hobbiesList?.join(', ') || '',
    });
    const [showDatePicker, setShowDatePicker] = useState(false);

    useEffect(() => {
        (async () => {
            if (Platform.OS !== 'web') {
                const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
                if (status !== 'granted') {
                    alert('Sorry, we need camera roll permissions to make this work!');
                }
            }
        })();
    }, []);

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setProfile({ ...profile, profilePicture: result.assets[0].uri });
        }
    };

    const handleSave = async () => {
        // TODO: Implement API call to update profile
        console.log('Saving profile:', profile);
        // Example: await fetch(`${API_USER_URL}/update`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(profile) });
    };

    const handleChange = (field: string, value: any) => {
        setProfile({ ...profile, [field]: value });
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Edit Profile</Text>
            </View>
            <View style={styles.avatarContainer}>
                <Image source={{ uri: profile.profilePicture }} style={styles.avatar} />
                <TouchableOpacity style={styles.cameraButton} onPress={pickImage}>
                    <FontAwesome5 name="camera" size={20} color="#fff" />
                </TouchableOpacity>
            </View>
            <View style={styles.form}>
                <Text style={styles.label}>First Name</Text>
                <TextInput style={styles.input} value={profile.firstName} onChangeText={(v) => handleChange('firstName', v)} />

                <Text style={styles.label}>Last Name</Text>
                <TextInput style={styles.input} value={profile.lastName} onChangeText={(v) => handleChange('lastName', v)} />

                <Text style={styles.label}>Email</Text>
                <TextInput style={styles.input} value={profile.email} onChangeText={(v) => handleChange('email', v)} keyboardType="email-address" />

                <Text style={styles.label}>Phone Number</Text>
                <TextInput style={styles.input} value={profile.phoneNumber} onChangeText={(v) => handleChange('phoneNumber', v)} keyboardType="phone-pad" />

                <Text style={styles.label}>Address</Text>
                <TextInput style={styles.input} value={profile.address} onChangeText={(v) => handleChange('address', v)} />

                <Text style={styles.label}>Date of Birth</Text>
                <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                    <TextInput style={styles.input} value={profile.dateOfBirth.toDateString()} editable={false} />
                </TouchableOpacity>
                {showDatePicker && (
                    <DateTimePicker
                        value={profile.dateOfBirth}
                        mode="date"
                        display="default"
                        onChange={(event, selectedDate) => {
                            setShowDatePicker(Platform.OS === 'ios');
                            handleChange('dateOfBirth', selectedDate || profile.dateOfBirth);
                        }}
                    />
                )}

                <Text style={styles.label}>Country</Text>
                <TextInput style={styles.input} value={profile.country} onChangeText={(v) => handleChange('country', v)} />

                <Text style={styles.label}>Gender</Text>
                <TextInput style={styles.input} value={profile.gender} onChangeText={(v) => handleChange('gender', v)} />

                <Text style={styles.label}>Race</Text>
                <TextInput style={styles.input} value={profile.race} onChangeText={(v) => handleChange('race', v)} />

                <Text style={styles.label}>Hobbies (comma-separated)</Text>
                <TextInput style={styles.input} value={profile.hobbies} onChangeText={(v) => handleChange('hobbies', v)} multiline />

                <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                    <Text style={styles.saveText}>Save Changes</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff', paddingBottom: 20, paddingTop: 20 },
    header: { padding: 20, alignItems: 'center' },
    title: { fontSize: 24, fontWeight: 'bold' },
    avatarContainer: { alignItems: 'center', marginVertical: 20 },
    avatar: { width: 120, height: 120, borderRadius: 60 },
    cameraButton: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#3b82f6', borderRadius: 20, padding: 10 },
    form: { paddingHorizontal: 20 },
    label: { fontSize: 16, fontWeight: '500', marginBottom: 5 },
    input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 15 },
    saveButton: { backgroundColor: '#3b82f6', borderRadius: 8, padding: 15, alignItems: 'center', marginTop: 20, marginBottom: 80 },
    saveText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});
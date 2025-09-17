import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, SafeAreaView, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_BASE_URL } from '../data/API';
// import { getFCMToken } from '../Data/Firebase'; // Adjust path
import { useAuth } from '../data/AuthContext';

export default function Login() {
    const router = useRouter();
    const { isLoggedIn, login } = useAuth();
    const { token: confirm } = useLocalSearchParams<{ token?: string }>();
    const [formData, setFormData] = useState<{ email: string; password: string }>({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');
    const [rememberMe, setRememberMe] = useState(true);
    const [focusedInput, setFocusedInput] = useState('');

    useEffect(() => {
        if (isLoggedIn) {
            router.replace('/(tabs)/HomeTab');
        }
    }, [isLoggedIn]);

    const handleInputChange = (name: 'email' | 'password', value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }));
        setAlertMessage('');
    };

    useEffect(() => {
        if (confirm) {
            const confirmToken = async () => {
                try {
                    const response = await fetch(`${API_BASE_URL}/confirm?token=${confirm}`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                    });
                    const result = await response.json();
                    if (result.status === 'success') {
                        setAlertMessage('Token confirmed successfully.');
                    } else {
                        setAlertMessage('Error confirming token.');
                    }
                } catch (error) {
                    setAlertMessage('Error confirming token.');
                }
            };
            confirmToken();
        }
    }, [confirm]);

    const validateToken = async (token: string): Promise<boolean> => {
        try {
            const response = await fetch(`${API_BASE_URL}/introspect`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token }),
            });
            const result = await response.json();
            return result.status === 'success' && result.data.valid;
        } catch (error) {
            return false;
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        setAlertMessage('');

        const notiToken = ""

        // const notiToken = await getFCMToken();
        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, notificationToken: notiToken }),
            });
            const result = await response.json();
            if (result.status === 'success' && result.data.authenticated) {
                const token = result.data.token;
                const isValid = await validateToken(token);
                if (isValid) {
                    await login(result.data, token);
                    router.replace('/(tabs)/HomeTab');
                } else {
                    setAlertMessage('Authentication failed.');
                }
            } else {
                setAlertMessage(result.message || 'Login failed.');
            }
        } catch (error) {
            setAlertMessage('Wrong password or email.');
        } finally {
            setLoading(false);
        }
    };

    const isFormValid = formData.email.trim() !== '' && formData.password.trim() !== '';
    const isSuccessMessage = alertMessage.toLowerCase().includes('success');

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Image
                    source={require('../images/logo.png')}
                    style={styles.logo}
                />

                <Text style={styles.title}>Welcome back</Text>
                <Text style={styles.subtitle}>Sign in to your account to continue</Text>

                {alertMessage && (
                    <Text style={isSuccessMessage ? styles.success : styles.alert}>
                        {alertMessage}
                    </Text>
                )}

                <View style={[
                    styles.inputContainer,
                    focusedInput === 'email' && styles.inputContainerFocused
                ]}>
                    <Feather
                        name="mail"
                        size={18}
                        color={focusedInput === 'email' ? '#3b82f6' : '#64748b'}
                        style={styles.icon}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your email"
                        placeholderTextColor="#94a3b8"
                        value={formData.email}
                        onChangeText={value => handleInputChange('email', value)}
                        onFocus={() => setFocusedInput('email')}
                        onBlur={() => setFocusedInput('')}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        editable={!loading}
                    />
                </View>

                <View style={[
                    styles.inputContainer,
                    focusedInput === 'password' && styles.inputContainerFocused
                ]}>
                    <Feather
                        name="lock"
                        size={18}
                        color={focusedInput === 'password' ? '#3b82f6' : '#64748b'}
                        style={styles.icon}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Enter your password"
                        placeholderTextColor="#94a3b8"
                        value={formData.password}
                        onChangeText={value => handleInputChange('password', value)}
                        onFocus={() => setFocusedInput('password')}
                        onBlur={() => setFocusedInput('')}
                        secureTextEntry
                        editable={!loading}
                    />
                </View>

                <View style={styles.row}>
                    <View style={styles.checkboxContainer}>
                        <Switch
                            value={rememberMe}
                            onValueChange={setRememberMe}
                            disabled={loading}
                            trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
                            thumbColor={rememberMe ? '#3b82f6' : '#f4f3f4'}
                            ios_backgroundColor="#d1d5db"
                            style={styles.switch}
                        />
                        <Text style={styles.label}>Remember Me</Text>
                    </View>
                    <TouchableOpacity onPress={() => router.push('/(tabs)/HomeTab')} disabled={loading}>
                        <Text style={styles.link}>Forgot password?</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={[
                        styles.button,
                        (loading || !isFormValid) && styles.buttonDisabled
                    ]}
                    onPress={handleSubmit}
                    disabled={loading || !isFormValid}
                >
                    {loading ? (
                        <View style={styles.outlineButton}>
                            <ActivityIndicator color="white" size="small" />
                            <Text style={styles.buttonText}>Signing in...</Text>
                        </View>
                    ) : (
                        <Text style={styles.buttonText}>Sign In</Text>
                    )}
                </TouchableOpacity>

                <Text style={styles.smallText}>
                    Don't have an account?{' '}
                    <TouchableOpacity onPress={() => router.push('/loginPages/Signup')} disabled={loading}>
                        <Text style={styles.link}>Sign up</Text>
                    </TouchableOpacity>
                </Text>

                <View style={styles.divider}>
                    <View style={styles.dividerLine} />
                    <Text style={styles.dividerText}>OR</Text>
                    <View style={styles.dividerLine} />
                </View>

                <TouchableOpacity
                    style={styles.googleButton}
                    disabled={loading}
                    activeOpacity={0.7}
                >
                    <Text style={styles.googleText}>Continue with Google</Text>
                </TouchableOpacity>

                <Text style={styles.terms}>
                    By signing up you accept the{' '}
                    <Text style={styles.link}>Terms of Service</Text>,{' '}
                    <Text style={styles.link}>Privacy Policy</Text>{' '}
                    and use of <Text style={styles.link}>Cookies</Text>.
                </Text>
            </ScrollView>

            {loading && (
                <View style={styles.loadingOverlay}>
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#3b82f6" />
                        <Text style={styles.loadingText}>Signing you in...</Text>
                    </View>
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc'
    },

    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
        maxWidth: 400,
        alignSelf: 'center',
        width: '100%',
    },

    // Enhanced logo styling
    logo: {
        height: 100,
        width: 100,
        marginLeft: 'auto',
        marginRight: 'auto',
        resizeMode: 'contain',
        marginBottom: 32,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },

    // Enhanced title
    title: {
        fontSize: 32,
        fontWeight: '800',
        marginBottom: 8,
        color: '#0f172a',
        textAlign: 'center',
        letterSpacing: -0.5,
    },

    // Subtitle for better UX
    subtitle: {
        fontSize: 16,
        color: '#64748b',
        textAlign: 'center',
        marginBottom: 32,
        fontWeight: '500',
        lineHeight: 24,
    },

    // Enhanced alert styling
    alert: {
        color: '#dc2626',
        backgroundColor: '#fef2f2',
        padding: 12,
        borderRadius: 12,
        marginBottom: 20,
        textAlign: 'center',
        fontSize: 14,
        fontWeight: '600',
        borderWidth: 1,
        borderColor: '#fecaca',
    },

    // Success message styling
    success: {
        color: '#059669',
        backgroundColor: '#ecfdf5',
        padding: 12,
        borderRadius: 12,
        marginBottom: 20,
        textAlign: 'center',
        fontSize: 14,
        fontWeight: '600',
        borderWidth: 1,
        borderColor: '#a7f3d0',
    },

    // Enhanced input container
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderWidth: 2,
        borderColor: '#e2e8f0',
        borderRadius: 16,
        marginBottom: 20,
        paddingHorizontal: 16,
        paddingVertical: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },

    // Input container focus state (you can add this logic in component)
    inputContainerFocused: {
        borderColor: '#3b82f6',
        shadowColor: '#3b82f6',
        shadowOpacity: 0.1,
    },

    // Enhanced icon styling
    icon: {
        marginRight: 12,
        color: '#64748b',
    },

    // Enhanced input styling
    input: {
        flex: 1,
        paddingVertical: 16,
        fontSize: 16,
        color: '#1e293b',
        fontWeight: '500',
    },

    // Enhanced row styling
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 32,
    },

    // Enhanced checkbox container
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    // Enhanced label
    label: {
        marginLeft: 12,
        fontSize: 15,
        color: '#475569',
        fontWeight: '600',
    },

    // Enhanced link styling
    link: {
        color: '#3b82f6',
        fontWeight: '600',
        fontSize: 15,
    },

    // Enhanced primary button
    button: {
        backgroundColor: '#3b82f6',
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: 20,
        shadowColor: '#3b82f6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 4,
    },

    // Disabled button state
    buttonDisabled: {
        backgroundColor: '#94a3b8',
        shadowOpacity: 0,
    },

    // Enhanced button text
    buttonText: {
        color: '#ffffff',
        fontWeight: '700',
        fontSize: 16,
        letterSpacing: 0.5,
    },

    // Enhanced small text
    smallText: {
        textAlign: 'center',
        marginBottom: 24,
        fontSize: 15,
        color: '#64748b',
        fontWeight: '500',
    },

    // Enhanced Google button
    googleButton: {
        backgroundColor: '#ffffff',
        borderWidth: 2,
        borderColor: '#e2e8f0',
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: 24,
        flexDirection: 'row',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },

    // Google button hover/pressed state
    googleButtonPressed: {
        backgroundColor: '#f8fafc',
        borderColor: '#cbd5e1',
    },

    // Enhanced Google text
    googleText: {
        color: '#374151',
        fontWeight: '600',
        fontSize: 16,
        marginLeft: 8,
    },

    // Google icon styling (if you want to add Google icon)
    googleIcon: {
        width: 20,
        height: 20,
    },

    // Enhanced terms text
    terms: {
        textAlign: 'center',
        color: '#64748b',
        fontSize: 13,
        lineHeight: 20,
        fontWeight: '500',
    },

    // Loading overlay
    loadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },

    // Activity indicator container
    loadingContainer: {
        backgroundColor: '#ffffff',
        padding: 20,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },

    // Loading text
    loadingText: {
        marginTop: 12,
        color: '#64748b',
        fontSize: 14,
        fontWeight: '600',
    },

    // Divider styling (if you want to add OR divider)
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 24,
    },

    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#e2e8f0',
    },

    dividerText: {
        marginHorizontal: 16,
        color: '#64748b',
        fontSize: 14,
        fontWeight: '600',
    },

    // Alternative button styles
    outlineButton: {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: '#3b82f6',
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: 16,
    },

    outlineButtonText: {
        color: '#3b82f6',
        fontWeight: '700',
        fontSize: 16,
    },

    // Switch styling enhancements
    switch: {
        transform: [{ scaleX: 1.1 }, { scaleY: 1.1 }],
    },
});
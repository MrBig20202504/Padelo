import * as eva from '@eva-design/eva';
import { FontAwesome } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { ApplicationProvider, CheckBox } from '@ui-kitten/components';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, FlatList, Image, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function Signup() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [date, setDate] = useState(new Date());
    const [hobbiesOptions] = useState(['Hobby1', 'Hobby2', 'Hobby3']);
    const [racesOptions] = useState(['Race1', 'Race2']);
    const [countriesOptions] = useState(['Country1', 'Country2']);

    const { control, handleSubmit, formState: { errors }, setValue, trigger, watch } = useForm({
        mode: 'onChange',
        defaultValues: {
            firstName: '',
            lastName: '',
            email: '',
            password: '',
            confirmPassword: '',
            phoneNumber: '',
            address: '',
            dateOfBirth: '',
            gender: '',
            terms: false,
            hobbies: [] as string[],
            race: '',
            country: ''
        }
    });

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission required', 'Please allow access to your photo library.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setAvatarPreview(result.assets[0].uri);
        }
    };

    const onSubmit = () => {
        Alert.alert('Form Submitted');
    };

    const goToSignin = () => {
        router.push('/loginPages/LoginTab');
    };

    interface DateChangeEvent {
        type: string;
        nativeEvent: any;
    }

    const onDateChange = (
        event: DateChangeEvent | undefined,
        selectedDate?: Date | undefined
    ) => {
        const currentDate = selectedDate || date;
        setShowDatePicker(Platform.OS === 'ios');
        setDate(currentDate);
        setValue('dateOfBirth', currentDate.toISOString().split('T')[0]);
        trigger('dateOfBirth');
    };

    function handleNext() {
        // Validate all fields in step 1 before proceeding
        trigger([
            'firstName',
            'lastName',
            'email',
            'password',
            'confirmPassword',
            'phoneNumber',
            'dateOfBirth',
            'address',
            'gender',
            'terms'
        ]).then((isValid) => {
            if (isValid) {
                setCurrentStep(2);
            }
        });
    }

    return (
        <ApplicationProvider {...eva} theme={eva.light}>
            <ScrollView style={styles.container}>
                <View style={styles.innerContainer}>
                    <Image source={require('../images/logo.png')} style={styles.logo} />
                    <Text style={styles.title}>Create your account</Text>
                    <Text style={styles.subtitle}>Join our community</Text>

                    {currentStep === 1 && (
                        <>
                            <Controller
                                control={control}
                                name="firstName"
                                rules={{ required: 'First name is required' }}
                                render={({ field: { onChange, value } }) => (
                                    <View style={styles.inputContainer}>
                                        <FontAwesome name="user" size={16} color="gray" style={styles.icon} />
                                        <TextInput
                                            style={[styles.input, errors.firstName && styles.invalidInput]}
                                            placeholder="First Name"
                                            value={value}
                                            onChangeText={(text) => { onChange(text); trigger('firstName'); }}
                                        />
                                        {errors.firstName && <Text style={styles.error}>{errors.firstName.message}</Text>}
                                    </View>
                                )}
                            />

                            <Controller
                                control={control}
                                name="lastName"
                                rules={{ required: 'Last name is required' }}
                                render={({ field: { onChange, value } }) => (
                                    <View style={styles.inputContainer}>
                                        <FontAwesome name="user" size={16} color="gray" style={styles.icon} />
                                        <TextInput
                                            style={[styles.input, errors.lastName && styles.invalidInput]}
                                            placeholder="Last Name"
                                            value={value}
                                            onChangeText={(text) => { onChange(text); trigger('lastName'); }}
                                        />
                                        {errors.lastName && <Text style={styles.error}>{errors.lastName.message}</Text>}
                                    </View>
                                )}
                            />

                            <Controller
                                control={control}
                                name="email"
                                rules={{
                                    required: 'Email is required',
                                    pattern: { value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, message: 'Invalid email' }
                                }}
                                render={({ field: { onChange, value } }) => (
                                    <View style={styles.inputContainer}>
                                        <FontAwesome name="envelope" size={16} color="gray" style={styles.icon} />
                                        <TextInput
                                            style={[styles.input, errors.email && styles.invalidInput]}
                                            placeholder="Email"
                                            value={value}
                                            onChangeText={(text) => { onChange(text); trigger('email'); }}
                                            keyboardType="email-address"
                                        />
                                        {errors.email && <Text style={styles.error}>{errors.email.message}</Text>}
                                    </View>
                                )}
                            />

                            <Controller
                                control={control}
                                name="password"
                                rules={{
                                    required: 'Password is required',
                                    minLength: { value: 8, message: 'At least 8 characters' },
                                    pattern: { value: /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, message: 'Include letters, numbers, special chars' }
                                }}
                                render={({ field: { onChange, value } }) => (
                                    <View style={styles.inputContainer}>
                                        <FontAwesome name="lock" size={16} color="gray" style={styles.icon} />
                                        <TextInput
                                            style={[styles.input, errors.password && styles.invalidInput]}
                                            placeholder="Password"
                                            value={value}
                                            onChangeText={(text) => { onChange(text); trigger('password'); }}
                                            secureTextEntry={!showPassword}
                                        />
                                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                            <FontAwesome name={showPassword ? 'eye-slash' : 'eye'} size={16} color="gray" />
                                        </TouchableOpacity>
                                        {errors.password && <Text style={styles.error}>{errors.password.message}</Text>}
                                    </View>
                                )}
                            />

                            <Controller
                                control={control}
                                name="confirmPassword"
                                rules={{
                                    required: 'Confirm password is required',
                                    validate: value => value === watch('password') || 'Passwords do not match'
                                }}
                                render={({ field: { onChange, value } }) => (
                                    <View style={styles.inputContainer}>
                                        <FontAwesome name="lock" size={16} color="gray" style={styles.icon} />
                                        <TextInput
                                            style={[styles.input, errors.confirmPassword && styles.invalidInput]}
                                            placeholder="Confirm Password"
                                            value={value}
                                            onChangeText={(text) => { onChange(text); trigger('confirmPassword'); }}
                                            secureTextEntry={!showConfirmPassword}
                                        />
                                        <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                                            <FontAwesome name={showConfirmPassword ? 'eye-slash' : 'eye'} size={16} color="gray" />
                                        </TouchableOpacity>
                                        {errors.confirmPassword && <Text style={styles.error}>{errors.confirmPassword.message}</Text>}
                                    </View>
                                )}
                            />

                            <Controller
                                control={control}
                                name="phoneNumber"
                                rules={{
                                    pattern: { value: /^0\d{9}$/, message: 'Must start with 0 and have 10 digits' }
                                }}
                                render={({ field: { onChange, value } }) => (
                                    <View style={styles.inputContainer}>
                                        <FontAwesome name="phone" size={16} color="gray" style={styles.icon} />
                                        <TextInput
                                            style={[styles.input, errors.phoneNumber && styles.invalidInput]}
                                            placeholder="Phone Number"
                                            value={value}
                                            onChangeText={(text) => { onChange(text); trigger('phoneNumber'); }}
                                            keyboardType="phone-pad"
                                        />
                                        {errors.phoneNumber && <Text style={styles.error}>{errors.phoneNumber.message}</Text>}
                                    </View>
                                )}
                            />

                            <Controller
                                control={control}
                                name="dateOfBirth"
                                rules={{
                                    validate: value => {
                                        if (!value) return true;
                                        const selectedDate = new Date(value);
                                        const minAgeDate = new Date(new Date().setFullYear(new Date().getFullYear() - 18));
                                        return selectedDate <= minAgeDate || 'Must be at least 18';
                                    }
                                }}
                                render={({ field: { value } }) => (
                                    <View style={styles.inputContainer}>
                                        <FontAwesome name="calendar" size={16} color="gray" style={styles.icon} />
                                        <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                                            <TextInput
                                                style={styles.input}
                                                value={value}
                                                placeholder="Date of Birth"
                                                editable={false}
                                            />
                                        </TouchableOpacity>
                                        {showDatePicker && (
                                            <DateTimePicker
                                                value={date}
                                                mode="date"
                                                display="default"
                                                onChange={onDateChange}
                                                maximumDate={new Date(new Date().setFullYear(new Date().getFullYear() - 18))}
                                            />
                                        )}
                                        {errors.dateOfBirth && <Text style={styles.error}>{errors.dateOfBirth.message}</Text>}
                                    </View>
                                )}
                            />

                            <Controller
                                control={control}
                                name="address"
                                render={({ field: { onChange, value } }) => (
                                    <View style={styles.inputContainer}>
                                        <FontAwesome name="map-marker" size={16} color="gray" style={styles.icon} />
                                        <TextInput
                                            style={styles.input}
                                            placeholder="Address"
                                            value={value}
                                            onChangeText={(text) => { onChange(text); trigger('address'); }}
                                        />
                                    </View>
                                )}
                            />

                            <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                                <FontAwesome name="image" size={16} color="gray" style={styles.icon} />
                                <Text style={styles.imageText}>Select Profile Picture</Text>
                            </TouchableOpacity>
                            {avatarPreview && <Image source={{ uri: avatarPreview }} style={styles.previewImg} />}

                            <Text style={styles.label}>Gender *</Text>
                            <Controller
                                control={control}
                                name="gender"
                                rules={{ required: 'Gender is required' }}
                                render={({ field: { onChange, value } }) => (
                                    <View style={styles.genderContainer}>
                                        <TouchableOpacity style={styles.radio} onPress={() => onChange('male')}>
                                            <CheckBox checked={value === 'male'} onChange={() => onChange('male')} />
                                            <Text>Male</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity style={styles.radio} onPress={() => onChange('female')}>
                                            <CheckBox checked={value === 'female'} onChange={() => onChange('female')} />
                                            <Text>Female</Text>
                                        </TouchableOpacity>
                                        {errors.gender && <Text style={styles.error}>{errors.gender.message}</Text>}
                                    </View>
                                )}
                            />

                            <Controller
                                control={control}
                                name="terms"
                                rules={{ required: 'Accept terms' }}
                                render={({ field: { onChange, value } }) => (
                                    <View style={styles.checkboxContainer}>
                                        <CheckBox checked={value} onChange={onChange} />
                                        <Text>I agree to Terms and Privacy Policy</Text>
                                        {errors.terms && <Text style={styles.error}>{errors.terms.message}</Text>}
                                    </View>
                                )}
                            />

                            <TouchableOpacity style={styles.button} onPress={handleNext}>
                                <Text style={styles.buttonText}>Next</Text>
                            </TouchableOpacity>
                        </>
                    )}

                    {currentStep === 2 && (
                        <>
                            <Text style={styles.label}>Hobbies</Text>
                            <Controller
                                control={control}
                                name="hobbies"
                                render={({ field: { onChange, value } }) => (
                                    <FlatList
                                        data={hobbiesOptions}
                                        keyExtractor={(item) => item}
                                        renderItem={({ item }) => (
                                            <TouchableOpacity style={styles.checkboxItem} onPress={() => {
                                                const newValue = value.includes(item) ? value.filter(h => h !== item) : [...value, item];
                                                onChange(newValue);
                                            }}>
                                                <CheckBox checked={value.includes(item)} />
                                                <Text>{item}</Text>
                                            </TouchableOpacity>
                                        )}
                                    />
                                )}
                            />

                            <Text style={styles.label}>Race</Text>
                            <Controller
                                control={control}
                                name="race"
                                render={({ field: { onChange, value } }) => (
                                    <Picker
                                        selectedValue={value}
                                        onValueChange={(itemValue) => { onChange(itemValue); trigger('race'); }}
                                        style={styles.picker}
                                    >
                                        <Picker.Item label="Select Race" value="" />
                                        {racesOptions.map(race => (
                                            <Picker.Item key={race} label={race} value={race} />
                                        ))}
                                    </Picker>
                                )}
                            />
                            {errors.race && <Text style={styles.error}>{errors.race.message}</Text>}

                            <Text style={styles.label}>Country</Text>
                            <Controller
                                control={control}
                                name="country"
                                render={({ field: { onChange, value } }) => (
                                    <Picker
                                        selectedValue={value}
                                        onValueChange={(itemValue) => { onChange(itemValue); trigger('country'); }}
                                        style={styles.picker}
                                    >
                                        <Picker.Item label="Select Country" value="" />
                                        {countriesOptions.map(country => (
                                            <Picker.Item key={country} label={country} value={country} />
                                        ))}
                                    </Picker>
                                )}
                            />
                            {errors.country && <Text style={styles.error}>{errors.country.message}</Text>}

                            <View style={styles.buttonContainer}>
                                <TouchableOpacity style={styles.buttonSecondary} onPress={() => setCurrentStep(1)}>
                                    <Text style={styles.buttonText}>Back</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.button} onPress={handleSubmit(onSubmit)}>
                                    <Text style={styles.buttonText}>Create Account</Text>
                                </TouchableOpacity>
                            </View>
                        </>
                    )}

                    <TouchableOpacity onPress={goToSignin}>
                        <Text style={styles.link}>Already have an account? Sign In</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </ApplicationProvider>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa' },
    innerContainer: { padding: 20, alignItems: 'center' },
    logo: { height: 100, resizeMode: 'contain' },
    title: { fontSize: 24, fontWeight: 'bold', marginVertical: 10 },
    subtitle: { fontSize: 16, color: 'gray' },
    inputContainer: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#ddd', borderRadius: 8, marginBottom: 15, paddingHorizontal: 10 },
    icon: { marginRight: 10 },
    input: { flex: 1, padding: 10 },
    invalidInput: { borderColor: 'red' },
    error: { color: 'red', fontSize: 12 },
    imagePicker: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 15 },
    imageText: { marginLeft: 10 },
    previewImg: { width: 150, height: 150, borderRadius: 8, marginBottom: 15 },
    label: { fontSize: 16, fontWeight: '500', alignSelf: 'flex-start', marginBottom: 5 },
    genderContainer: { flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginBottom: 15 },
    radio: { flexDirection: 'row', alignItems: 'center' },
    checkboxContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
    button: { backgroundColor: '#007bff', padding: 15, borderRadius: 8, alignItems: 'center', width: '100%', marginBottom: 10 },
    buttonText: { color: 'white', fontWeight: 'bold' },
    checkboxItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    picker: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, marginBottom: 15 },
    buttonContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%' },
    buttonSecondary: { backgroundColor: '#6c757d', padding: 15, borderRadius: 8, alignItems: 'center', flex: 1, marginRight: 10 },
    link: { color: '#007bff', marginTop: 10 }
});
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import Cropper from 'react-easy-crop';
import 'react-easy-crop/react-easy-crop.css';
import { FaUser, FaEnvelope, FaLock, FaPhone, FaCalendar, FaMapMarkerAlt, FaImage, FaKey, FaEye, FaEyeSlash } from 'react-icons/fa';
import { API_BASE_URL, API_HOBBIES_URL } from '../Data/API';
import { getFCMToken } from '../Data/Firebase';
import HobbySelector from '../Components/Hobbies';
import { Container, Row, Col } from 'react-bootstrap';
import SignupHeader from '../Components/SignupHeader';

function Signup() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [originalImage, setOriginalImage] = useState(null);
  const [showCropper, setShowCropper] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [fcmToken, setFcmToken] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [hobbiesOptions, setHobbiesOptions] = useState([]);
  const [racesOptions, setRacesOptions] = useState([]);
  const [countriesOptions, setCountriesOptions] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    async function fetchToken() {
      const token = await getFCMToken();
      console.log("FCM Token:", token);
      setFcmToken(token);
    }
    fetchToken();
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        const hobbiesRes = await fetch(`${API_HOBBIES_URL}/hobbies`);
        const hobbiesData = await hobbiesRes.json();
        setHobbiesOptions(hobbiesData.data.map(item => item.hobby));

        const racesRes = await fetch(`${API_HOBBIES_URL}/races`);
        const racesData = await racesRes.json();
        setRacesOptions(racesData.data.map(item => item.raceName));

        const countriesRes = await fetch(`${API_HOBBIES_URL}/countries`);
        const countriesData = await countriesRes.json();
        setCountriesOptions(countriesData.data.map(item => item.countryName));
      } catch (err) {
        console.error('Fetch error:', err);
      }
    }
    fetchData();
  }, []);

  const { register, handleSubmit, formState: { errors }, setValue, trigger, watch, control } = useForm({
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
      hobbies: [],
      race: '',
      country: ''
    }
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setAvatarFile(file);
    setServerError('');
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setOriginalImage(previewUrl);
      setShowCropper(true);
    } else {
      setOriginalImage(null);
      setAvatarPreview(null);
      setShowCropper(false);
    }
  };

  const onCropComplete = (croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const getCroppedImg = async (imageSrc, pixelCrop) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const image = new Image();
    image.src = imageSrc;
    await new Promise(resolve => { image.onload = resolve; });
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );
    return new Promise(resolve => {
      canvas.toBlob(blob => {
        resolve(blob);
      }, 'image/jpeg');
    });
  };

  const handleCrop = async () => {
    if (croppedAreaPixels && originalImage) {
      const croppedBlob = await getCroppedImg(originalImage, croppedAreaPixels);
      const croppedFile = new File([croppedBlob], 'avatar.jpg', { type: 'image/jpeg' });
      setAvatarFile(croppedFile);
      const newPreviewUrl = URL.createObjectURL(croppedFile);
      setAvatarPreview(newPreviewUrl);
    }
    setShowCropper(false);
  };

  const handleCancelCrop = () => {
    setShowCropper(false);
  };

  const handleNext = async () => {
    const step1Fields = ['firstName', 'lastName', 'email', 'password', 'confirmPassword', 'phoneNumber', 'dateOfBirth', 'address', 'gender', 'terms'];
    const isValid = await trigger(step1Fields);
    if (isValid) {
      setCurrentStep(2);
    }
  };

  const handleBack = () => {
    setCurrentStep(1);
  };

  const onSubmit = async (data) => {
    setServerError('');
    setLoading(true);

    const userRegister = {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      password: data.password,
      phoneNumber: data.phoneNumber,
      address: data.address,
      profilePicture: null,
      dateOfBirth: data.dateOfBirth,
      gender: data.gender,
      notificationToken: fcmToken,
      hobbies: data.hobbies,
      race: data.race,
      country: data.country,
    };

    const submitData = new FormData();
    const userBlob = new Blob([JSON.stringify(userRegister)], { type: 'application/json' });
    submitData.append('newUser', userBlob);

    if (avatarFile) {
      submitData.append('avatarImage', avatarFile);
    }

    try {
      const response = await fetch(`${API_BASE_URL}/register`, {
        method: 'POST',
        body: submitData
      });

      if (response.ok) {
        navigate('/emailSentConfirmation');
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Registration failed' }));
        setServerError(errorData.message || 'Registration failed');
      }
    } catch (err) {
      console.error('Registration error:', err);
      setServerError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const goToSignin = () => {
    navigate('/signin');
  };

  useEffect(() => {
    return () => {
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
      if (originalImage) URL.revokeObjectURL(originalImage);
    };
  }, [avatarPreview, originalImage]);

  const today = new Date().toISOString().split('T')[0];
  const minAgeDate = new Date();
  minAgeDate.setFullYear(minAgeDate.getFullYear() - 18);
  const maxDate = minAgeDate.toISOString().split('T')[0];

  return (
    <div className="signup-layout">
      <Container className='signup-background'>
        <SignupHeader>
        </SignupHeader>
        <div className="row h-100">
          <div className="col-lg-12 d-flex align-items-center justify-content-center bg-light">
            <div className="w-100">
              <div className="text-start mb-4">
              </div>

              {serverError && (
                <div className="alert alert-danger" role="alert">
                  {serverError}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="needs-validation text-start" noValidate>
                {currentStep === 1 && (
                  <>
                    <div className="row mb-3">
                      <div className="col-md-6">
                        <label htmlFor="firstName" className="form-label">First Name *</label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <FaUser size={16} />
                          </span>
                          <input
                            type="text"
                            className={`form-control ${errors.firstName ? 'is-invalid' : ''}`}
                            id="firstName"
                            {...register('firstName', { required: 'First name is required' })}
                            placeholder="First Name"
                            onChange={(e) => {
                              setValue('firstName', e.target.value);
                              trigger('firstName');
                              setServerError('');
                            }}
                          />
                          <div className="invalid-feedback d-block" style={{ color: errors.firstName ? '#dc3545' : '#F8F9FA' }}>
                            {errors.firstName ? errors.firstName.message : 'First name is required'}
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <label htmlFor="lastName" className="form-label">Last Name *</label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <FaUser size={16} />
                          </span>
                          <input
                            type="text"
                            className={`form-control ${errors.lastName ? 'is-invalid' : ''}`}
                            id="lastName"
                            {...register('lastName', { required: 'Last name is required' })}
                            placeholder="Last Name"
                            onChange={(e) => {
                              setValue('lastName', e.target.value);
                              trigger('lastName');
                              setServerError('');
                            }}
                          />
                          <div className="invalid-feedback d-block" style={{ color: errors.lastName ? '#dc3545' : '#F8F9FA' }}>
                            {errors.lastName ? errors.lastName.message : 'Last name is required'}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="row mb-3">
                      <div className="col-md-6">
                        <label htmlFor="email" className="form-label">Email *</label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <FaEnvelope size={16} />
                          </span>
                          <input
                            type="email"
                            className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                            id="email"
                            {...register('email', {
                              required: 'Email is required',
                              pattern: {
                                value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                                message: 'Invalid email format'
                              }
                            })}
                            placeholder="Email @"
                            onChange={(e) => {
                              setValue('email', e.target.value);
                              trigger('email');
                              setServerError('');
                            }}
                          />
                          <div className="invalid-feedback d-block" style={{ color: errors.email ? '#dc3545' : '#F8F9FA' }}>
                            {errors.email ? errors.email.message : 'Email is required'}
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <label htmlFor="password" className="form-label">Password *</label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <FaLock size={16} />
                          </span>
                          <input
                            type={showPassword ? "text" : "password"}
                            className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                            id="password"
                            {...register('password', {
                              required: 'Password is required',
                              minLength: { value: 8, message: 'Password must be at least 8 characters' },
                              pattern: {
                                value: /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                                message: 'Password must include letters, numbers, and special characters'
                              }
                            })}
                            placeholder="••••••••••"
                            onChange={(e) => {
                              setValue('password', e.target.value);
                              trigger('password');
                              setServerError('');
                            }}
                          />
                          <button
                            className="btn btn-outline-secondary"
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                          </button>
                          <div className="invalid-feedback d-block" style={{ color: errors.password ? '#dc3545' : '#F8F9FA' }}>
                            {errors.password ? errors.password.message : 'Password is required'}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="row mb-3">
                      <div className="col-md-6"></div>
                      <div className="col-md-6">
                        <label htmlFor="confirmPassword" className="form-label">Confirm Password *</label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <FaLock size={16} />
                          </span>
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                            id="confirmPassword"
                            {...register('confirmPassword', {
                              required: 'Confirm password is required',
                              validate: value => value === watch('password') || 'Passwords do not match'
                            })}
                            placeholder="••••••••••"
                            onChange={(e) => {
                              setValue('confirmPassword', e.target.value);
                              trigger('confirmPassword');
                              setServerError('');
                            }}
                          />
                          <button
                            className="btn btn-outline-secondary"
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                          </button>
                          <div className="invalid-feedback d-block" style={{ color: errors.confirmPassword ? '#dc3545' : '#F8F9FA' }}>
                            {errors.confirmPassword ? errors.confirmPassword.message : 'Confirm password is required'}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="row mb-3">
                      <div className="col-md-6">
                        <label htmlFor="phoneNumber" className="form-label">Phone Number</label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <FaPhone size={16} />
                          </span>
                          <input
                            type="tel"
                            className={`form-control ${errors.phoneNumber ? 'is-invalid' : ''}`}
                            id="phoneNumber"
                            {...register('phoneNumber', {
                              pattern: {
                                value: /^0\d{9}$/,
                                message: 'Phone number must start with 0 and have exactly 10 digits'
                              }
                            })}
                            placeholder="+1234567890"
                            onChange={(e) => {
                              setValue('phoneNumber', e.target.value);
                              trigger('phoneNumber');
                              setServerError('');
                            }}
                          />
                          <div className="invalid-feedback d-block" style={{ color: errors.phoneNumber ? '#dc3545' : '#F8F9FA' }}>
                            {errors.phoneNumber ? errors.phoneNumber.message : ' '}
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <label htmlFor="dateOfBirth" className="form-label">Date of Birth</label>
                        <div className="input-group">
                          <span className="input-group-text">
                            <FaCalendar size={16} />
                          </span>
                          <input
                            type="date"
                            className={`form-control ${errors.dateOfBirth ? 'is-invalid' : ''}`}
                            id="dateOfBirth"
                            max={maxDate}
                            {...register('dateOfBirth', {
                              validate: value => {
                                if (!value) return true;
                                const selectedDate = new Date(value);
                                const today = new Date();
                                const minAgeDate = new Date();
                                minAgeDate.setFullYear(today.getFullYear() - 18);
                                return selectedDate <= minAgeDate || 'You must be at least 18 years old';
                              }
                            })}
                            onChange={(e) => {
                              setValue('dateOfBirth', e.target.value);
                              trigger('dateOfBirth');
                              setServerError('');
                            }}
                          />
                          <div className="invalid-feedback d-block" style={{ color: errors.dateOfBirth ? '#dc3545' : '#F8F9FA' }}>
                            {errors.dateOfBirth ? errors.dateOfBirth.message : ' '}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="address" className="form-label">Address</label>
                      <div className="input-group">
                        <span className="input-group-text">
                          <FaMapMarkerAlt size={16} />
                        </span>
                        <input
                          type="text"
                          className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                          id="address"
                          {...register('address')}
                          placeholder="123 Main Street, City, Country"
                          onChange={(e) => {
                            setValue('address', e.target.value);
                            trigger('address');
                            setServerError('');
                          }}
                        />
                        <div className="invalid-feedback d-block" style={{ color: errors.address ? '#dc3545' : '#F8F9FA' }}>
                          {errors.address ? errors.address.message : ' '}
                        </div>
                      </div>
                    </div>

                    <Row>

                      <Col>
                        <div className="mb-3">
                          <label className="form-label">Gender *</label>
                          <div className="d-flex gap-4">
                            <div className="form-check">
                              <input
                                className={`form-check-input ${errors.gender ? 'is-invalid' : ''}`}
                                type="radio"
                                id="male"
                                value="male"
                                {...register('gender', { required: 'Gender is required' })}
                                onChange={() => {
                                  setValue('gender', 'male');
                                  trigger('gender');
                                  setServerError('');
                                }}
                              />
                              <label className="form-check-label" htmlFor="male">
                                Male
                              </label>
                            </div>
                            <div className="form-check">
                              <input
                                className={`form-check-input ${errors.gender ? 'is-invalid' : ''}`}
                                type="radio"
                                id="female"
                                value="female"
                                {...register('gender', { required: 'Gender is required' })}
                                onChange={() => {
                                  setValue('gender', 'female');
                                  trigger('gender');
                                  setServerError('');
                                }}
                              />
                              <label className="form-check-label" htmlFor="female">
                                Female
                              </label>
                            </div>

                          </div>
                          <div className="invalid-feedback d-block" style={{ color: errors.gender ? '#dc3545' : '#F8F9FA' }}>
                            {errors.gender ? errors.gender.message : 'Gender is required'}
                          </div>
                        </div>
                      </Col>

                      <Col>
                        <div className="mb-3">
                          <label htmlFor="avatarImage" className="form-label">Profile Picture</label>
                          <div className="input-group">
                            <span className="input-group-text">
                              <FaImage size={16} />
                            </span>
                            <input
                              type="file"
                              className="form-control"
                              id="avatarImage"
                              name="avatarImage"
                              accept="image/*"
                              onChange={handleFileChange}
                            />
                          </div>
                          {showCropper && createPortal(
                            <div className="su-cropper-modal">
                              <div className="su-cropper-container">
                                <div className="su-cropper-wrapper">
                                  <Cropper
                                    image={originalImage}
                                    crop={crop}
                                    zoom={zoom}
                                    aspect={1}
                                    onCropChange={setCrop}
                                    onZoomChange={setZoom}
                                    onCropComplete={onCropComplete}
                                  />
                                </div>
                                <div className="su-cropper-controls">
                                  <button type="button" className="btn btn-danger me-2" onClick={handleCancelCrop}>
                                    Cancel
                                  </button>
                                  <button type="button" className="btn btn-secondary" onClick={handleCrop}>
                                    Crop Image
                                  </button>
                                </div>
                              </div>
                            </div>,
                            document.body
                          )}
                          <div className="su-preview-container">
                            {avatarPreview ? (
                              <img
                                src={avatarPreview}
                                alt="Profile Preview"
                                className="su-preview-img"
                              />
                            ) : (
                              <div className="su-placeholder-img" />
                            )}
                          </div>
                        </div>
                      </Col>

                    </Row>

                    <div className="mb-3">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="terms"
                          {...register('terms', { required: 'You must accept the terms and conditions' })}
                          onChange={(e) => {
                            setValue('terms', e.target.checked);
                            trigger('terms');
                            setServerError('');
                          }}
                        />
                        <label className="form-check-label" htmlFor="terms">
                          I agree to the <a href="#" className="text-decoration-none">Terms of Service</a> and acknowledge the <a href="#" className="text-decoration-none">Privacy Policy</a>
                        </label>
                        <div className="invalid-feedback d-block" style={{ color: errors.terms ? '#dc3545' : '#F8F9FA' }}>
                          {errors.terms ? errors.terms.message : 'You must accept the terms and conditions'}
                        </div>
                      </div>
                    </div>

                    <button
                      className="btn btn-primary w-100 mb-3"
                      type="button"
                      onClick={handleNext}
                    >
                      Next
                    </button>
                  </>
                )}

                {currentStep === 2 && (
                  <>
                    <div className="mb-4">
                      <Controller
                        name="hobbies"
                        control={control}
                        render={({ field }) => (
                          <HobbySelector
                            selectedHobbies={field.value}
                            onHobbiesChange={field.onChange}
                            hobbiesOptions={hobbiesOptions}
                          />
                        )}
                      />
                    </div>

                    <div className="mb-3">
                      <label htmlFor="race" className="form-label">Race</label>
                      <select
                        className={`form-select ${errors.race ? 'is-invalid' : ''}`}
                        id="race"
                        {...register('race')}
                        onChange={(e) => {
                          setValue('race', e.target.value);
                          trigger('race');
                        }}
                      >
                        <option value="">Select Race</option>
                        {racesOptions.map(race => (
                          <option key={race} value={race}>{race}</option>
                        ))}
                      </select>
                      <div className="invalid-feedback d-block" style={{ color: errors.race ? '#dc3545' : '#F8F9FA' }}>
                        {errors.race?.message}
                      </div>
                    </div>

                    <div className="mb-3">
                      <label htmlFor="country" className="form-label">Country</label>
                      <select
                        className={`form-select ${errors.country ? 'is-invalid' : ''}`}
                        id="country"
                        {...register('country')}
                        onChange={(e) => {
                          setValue('country', e.target.value);
                          trigger('country');
                        }}
                      >
                        <option value="">Select Country</option>
                        {countriesOptions.map(country => (
                          <option key={country} value={country}>{country}</option>
                        ))}
                      </select>
                      <div className="invalid-feedback d-block" style={{ color: errors.country ? '#dc3545' : '#F8F9FA' }}>
                        {errors.country?.message}
                      </div>
                    </div>

                    <div className="d-flex justify-content-between mb-3">
                      <button
                        className="btn btn-secondary"
                        type="button"
                        onClick={handleBack}
                      >
                        Back
                      </button>
                      <button
                        className="btn btn-primary"
                        type="submit"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Creating Account...
                          </>
                        ) : (
                          <>
                            <FaKey className="me-2" size={16} />
                            Create Account
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )}

                <p className="text-center small">
                  Already have an account?
                  <button
                    type="button"
                    onClick={goToSignin}
                    className="btn btn-link p-0 ms-1 text-decoration-none"
                    style={{ verticalAlign: 'baseline' }}
                  >
                    Sign In
                  </button>
                </p>
              </form>
            </div>
          </div>
        </div>

        <style>
          {`
            .signup-layout {
              position: relative;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              padding: 2rem 0;
            }

            .signup-background {
              background: rgba(255, 255, 255, 0.95);
              backdrop-filter: blur(20px);
              border-radius: 24px;
              padding: 3rem;
              box-shadow: 0 25px 50px rgba(0, 0, 0, 0.15);
              border: 1px solid rgba(255, 255, 255, 0.2);
              position: relative;
              overflow: hidden;
            }

            .alert.alert-danger {
              background-color: #f8d7da;
              color: #721c24;
              border: 1px solid #f5c6cb;
              border-radius: 4px;
              padding: 10px;
              margin-bottom: 1rem;
            }

            .is-invalid ~ .invalid-feedback {
              display: block;
            }
            
            .su-preview-container {
              margin-top: 10px;
              display: flex;
              justify-content: flex-start;
            }

            .su-preview-img {
              width: 150px;
              height: 150px;
              object-fit: cover;
              border-radius: 8px;
              border: 2px dashed #6c757d;
              box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            }

            .su-placeholder-img {
              width: 150px;
              height: 150px;
              border-radius: 8px;
              border: 2px dashed #6c757d;
              box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
              background-color: #f8f9fa;
              display: flex;
              align-items: center;
              justify-content: center;
              color: #6c757d;
              font-size: 14px;
              text-align: center;
            }

            .su-placeholder-img::before {
              content: "No image selected";
            }

            .su-cropper-modal {
              position: fixed !important;
              top: 0 !important;
              left: 0 !important;
              right: 0 !important;
              bottom: 0 !important;
              width: 100vw !important;
              height: 100vh !important;
              background: rgba(0, 0, 0, 0.8) !important;
              z-index: 999999 !important;
              display: flex !important;
              align-items: center !important;
              justify-content: center !important;
              padding: 20px !important;
              box-sizing: border-box !important;
              margin: 0 !important;
              transform: none !important;
            }

            .su-cropper-container {
              background: white !important;
              border-radius: 12px !important;
              padding: 20px !important;
              box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3) !important;
              max-width: 90vw !important;
              max-height: 90vh !important;
              display: flex !important;
              flex-direction: column !important;
              position: relative !important;
            }

            .su-cropper-wrapper {
              position: relative !important;
              width: 80vmin !important;
              height: 60vmin !important;
              max-width: 600px !important;
              max-height: 450px !important;
              min-width: 300px !important;
              min-height: 300px !important;
              background: #f5f5f5 !important;
              border-radius: 8px !important;
              overflow: hidden !important;
            }

            .su-cropper-controls {
              display: flex !important;
              justify-content: center !important;
              gap: 10px !important;
              margin-top: 15px !important;
              padding-top: 15px !important;
              border-top: 1px solid #eee !important;
            }
          
          `}
        </style>
      </Container>
    </div>
  );
}

export default Signup;
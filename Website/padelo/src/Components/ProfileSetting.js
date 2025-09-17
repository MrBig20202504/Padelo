import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Cropper from 'react-easy-crop';
import 'react-easy-crop/react-easy-crop.css';
import { FaImage, FaUser, FaSave } from 'react-icons/fa';
import { API_BASE_URL } from '../Data/API';
import { useAuth } from '../Data/AuthContext';

const AvatarCrop = ({ onAvatarUpdate }) => {
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [originalImage, setOriginalImage] = useState(null);
    const [showCropper, setShowCropper] = useState(false);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [serverError, setServerError] = useState('');
    const [loading, setLoading] = useState(false);
    const { user, token, updateAccount } = useAuth();

    useEffect(() => {
        setAvatarPreview(user.profilePicture);
    }, [user.profilePicture]);

    useEffect(() => {
        return () => {
            if (avatarPreview && avatarPreview.startsWith('blob:')) {
                URL.revokeObjectURL(avatarPreview);
            }
        };
    }, [avatarPreview]);

    useEffect(() => {
        return () => {
            if (originalImage) {
                URL.revokeObjectURL(originalImage);
            }
        };
    }, [originalImage]);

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
            setAvatarPreview(user.profilePicture || null);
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
        setAvatarFile(null);
        setOriginalImage(null);
        setAvatarPreview(user.profilePicture || null);
    };

    const onSubmit = async () => {
        if (!avatarFile) {
            setServerError('Please select an image to upload');
            return;
        }

        setServerError('');
        setLoading(true);

        const submitData = new FormData();
        submitData.append('avatarImage', avatarFile);

        try {
            const response = await fetch(`${API_BASE_URL}/update-profile-image`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: submitData
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Avatar upload failed' }));
                throw new Error(errorData.message || 'Avatar upload failed');
            }

            const result = await response.json();
            updateAccount(result.data);
            onAvatarUpdate(result.data.profilePicture);
            setServerError('');
        } catch (err) {
            console.error('Upload error:', err);
            setServerError(err.message || 'Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="av-avatar-crop-container">
            {serverError && (
                <div className="av-alert av-alert-danger" role="alert">
                    {serverError}
                </div>
            )}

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
                    <div className="av-cropper-modal">
                        <div className="av-cropper-container">
                            <div className="av-cropper-wrapper">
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
                            <div className="av-cropper-controls">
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
                <div className="av-preview-container">
                    {avatarPreview ? (
                        <img
                            src={avatarPreview}
                            alt="Profile Preview"
                            className="av-preview-img"
                        />
                    ) : (
                        <div className="av-placeholder-img" />
                    )}
                </div>
            </div>

            <button
                className="btn btn-primary w-100 mb-3"
                type="button"
                onClick={onSubmit}
                disabled={loading || !avatarFile}
            >
                {loading ? (
                    <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Uploading...
                    </>
                ) : (
                    'Upload Avatar'
                )}
            </button>

            <style>
                {`
                    .av-avatar-crop-container {
                        padding: 2rem;
                    }

                    .av-alert.av-alert-danger {
                        background-color: #f8d7da;
                        color: #721c24;
                        border: 1px solid #f5c6cb;
                        border-radius: 4px;
                        padding: 10px;
                        margin-bottom: 1rem;
                    }

                    .av-preview-container {
                        margin-top: 10px;
                        display: flex;
                        justify-content: flex-start;
                    }

                    .av-preview-img {
                        width: 150px;
                        height: 150px;
                        object-fit: cover;
                        border-radius: 8px;
                        border: 2px dashed #6c757d;
                        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
                    }

                    .av-placeholder-img {
                        width: 150px;
                        height: 150px;
                        border-radius: 8px;
                        border: 2px dashed #6c757d;
                        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
                    }

                    .av-cropper-modal {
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

                    .av-cropper-container {
                        background: white;
                        border-radius: 12px;
                        padding: 20px;
                        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
                        max-width: 90vw;
                        max-height: 90vh;
                        display: flex;
                        flex-direction: column;
                    }

                    .av-cropper-wrapper {
                        position: relative;
                        width: 80vmin;
                        height: 60vmin;
                        max-width: 600px;
                        max-height: 450px;
                        min-width: 300px;
                        min-height: 300px;
                        background: #f5f5f5;
                        border-radius: 8px;
                        overflow: hidden;
                    }

                    .av-cropper-controls {
                        display: flex;
                        justify-content: center;
                        gap: 10px;
                        margin-top: 15px;
                        padding-top: 15px;
                        border-top: 1px solid #eee;
                    }

                    /* Responsive adjustments */
                    @media (max-width: 768px) {
                        .av-cropper-modal {
                            padding: 10px;
                        }
                        
                        .av-cropper-wrapper {
                            width: 85vw;
                            height: 85vw;
                            max-width: none;
                            max-height: 70vh;
                        }
                        
                        .av-cropper-container {
                            max-width: 95vw;
                            padding: 15px;
                        }
                    }
                `}
            </style>
        </div>
    );
};

const ProfileSettings = ({ profileData, handleProfileChange }) => {
    const handleAvatarUpdate = (newAvatarUrl) => {
        // Update parent component with new avatar URL
        handleProfileChange('profilePicture', newAvatarUrl);
    };

    return (
        <div className="card">
            <div className="card-header d-flex align-items-center">
                <FaUser className="me-2" />
                <h5 className="mb-0">Edit Profile</h5>
            </div>
            <div className="card-body">
                <div>
                    <AvatarCrop onAvatarUpdate={handleAvatarUpdate} />
                    <div className="row">
                        <div className="col-md-6 mb-3">
                            <label className="form-label">First Name</label>
                            <input
                                type="text"
                                className="form-control"
                                value={profileData.firstName}
                                onChange={(e) => handleProfileChange('firstName', e.target.value)}
                            />
                        </div>
                        <div className="col-md-6 mb-3">
                            <label className="form-label">Last Name</label>
                            <input
                                type="text"
                                className="form-control"
                                value={profileData.lastName}
                                onChange={(e) => handleProfileChange('lastName', e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Email</label>
                        <input
                            type="email"
                            className="form-control"
                            value={profileData.email}
                            onChange={(e) => handleProfileChange('email', e.target.value)}
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Phone</label>
                        <input
                            type="tel"
                            className="form-control"
                            value={profileData.phone}
                            onChange={(e) => handleProfileChange('phone', e.target.value)}
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Bio</label>
                        <textarea
                            className="form-control"
                            rows="4"
                            value={profileData.bio}
                            onChange={(e) => handleProfileChange('bio', e.target.value)}
                        />
                    </div>
                    <button type="button" className="btn btn-primary">
                        <FaSave className="me-2" />
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProfileSettings;
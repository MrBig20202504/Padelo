// AvatarGeneratorContent.js
import{ useState } from 'react';

const AvatarGeneratorContent = ({ avatarData, onClose, onGenerated, token, API_CLOUD_URL }) => {
    const [selectedAttributes, setSelectedAttributes] = useState({});
    const [isSubmittingAvatar, setIsSubmittingAvatar] = useState(false);

    const categoryToApiKey = {
        skinColors: 'skinColor',
        eyeColors: 'eyeColor',
        hairStyles: 'hairStyle',
        hairColors: 'hairColor',
        clothings: 'clothingType',
        backgrounds: 'background',
        styles: 'imageStyle',
        races: 'race'
    };

    const handleSelect = (category, value) => {
        const apiKey = categoryToApiKey[category];
        setSelectedAttributes(prev => ({ ...prev, [apiKey]: value }));
    };

    const getItemValue = (item, category) => {
        switch (category) {
            case 'skinColors': return item.tone;
            case 'eyeColors': return item.color;
            case 'hairStyles': return item.hairStyleName;
            case 'hairColors': return item.color;
            case 'clothings': return item.style;
            case 'backgrounds': return item.backgroundName;
            case 'styles': return item.styleName;
            case 'races': return item.raceName;
            default: return '';
        }
    };

    const getItemDescription = (item, category) => {
        switch (category) {
            case 'skinColors': return item.hexCode;
            case 'eyeColors': return item.description;
            case 'hairStyles': return item.hairDescribe;
            case 'hairColors': return item.description;
            case 'clothings': return item.describeStyle;
            case 'backgrounds': return item.description;
            case 'styles': return item.description;
            case 'races': return item.raceName;
            default: return '';
        }
    };

    const getItemImage = (item, category) => {
        if (category === 'hairStyles' && item.hairImgUrl) {
            return item.hairImgUrl;
        }
        return null;
    };

    const formatCategoryName = (cat) => {
        return cat.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/s$/, '');
    };

    const generateAvatar = async () => {
        const requiredFields = [
            'race',
            'age',
            'gender',
            'skinColor',
            'eyeColor',
            'hairStyle',
            'hairColor',
            'clothingType',
            'background',
            'imageStyle'
        ];

        const isComplete = requiredFields.every(field => selectedAttributes[field]);
        if (!isComplete) {
            alert("Please select all options before generating your avatar!");
            return;
        }

        setIsSubmittingAvatar(true);
        try {
            const response = await fetch(`${API_CLOUD_URL}/generate-avatar`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(selectedAttributes)
            });
            const result = await response.json();

            if (result?.data) {
                onGenerated(result.data);
            } else {
                alert("Avatar generation failed. Please try again.");
            }
        } catch (error) {
            console.error('Generate avatar error:', error);
            alert("Something went wrong while generating avatar.");
        }
        setIsSubmittingAvatar(false);
    };

    return (
        <>
            {/* Header */}
            <div className="gen-avatar-generation-header">
                <h3>Create Your Avatar</h3>
                <button className="gen-close-btn" onClick={onClose}>
                    ×
                </button>
            </div>

            {/* Main Content */}
            <div className="gen-avatar-generation-body">
                {/* Left Panel - Options */}
                <div className="gen-options-panel">
                    {/* Gender Selection */}
                    <div className="gen-category-section">
                        <h4>Gender</h4>
                        <div className="gen-gender-grid">
                            {['male', 'female'].map((g) => (
                                <div
                                    key={g}
                                    onClick={() => setSelectedAttributes(prev => ({ ...prev, gender: g }))}
                                    className={`gen-option-card ${selectedAttributes.gender === g ? 'selected' : ''}`}
                                >
                                    <div className="gen-option-title">
                                        {g.charAt(0).toUpperCase() + g.slice(1)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Age Selection */}
                    <div className="gen-category-section">
                        <h4>Age</h4>
                        <input
                            type="number"
                            className="gen-age-input"
                            placeholder="Enter age"
                            max={100}
                            min={18}
                            value={selectedAttributes.age || ''}
                            onChange={(e) => setSelectedAttributes(prev => ({ ...prev, age: e.target.value }))}
                        />
                    </div>

                    {/* Other Categories */}
                    {Object.keys(avatarData).map((category) => {
                        let filtered = avatarData[category];
                        if (['hairStyles', 'clothings'].includes(category) && selectedAttributes.gender) {
                            filtered = filtered.filter(item => item.gender.toLowerCase() === selectedAttributes.gender);
                        }

                        const isDropdown = ['clothings', 'backgrounds', 'styles', 'races'].includes(category);

                        return (
                            <div key={category} className="gen-category-section">
                                <h4>{formatCategoryName(category)}</h4>

                                {isDropdown ? (
                                    <select
                                        className="gen-dropdown"
                                        value={selectedAttributes[categoryToApiKey[category]] || ''}
                                        onChange={(e) => handleSelect(category, e.target.value)}
                                    >
                                        <option value="">Select {formatCategoryName(category)}</option>
                                        {filtered.map((item) => {
                                            const value = getItemValue(item, category);
                                            return (
                                                <option key={item.id} value={value}>
                                                    {value}
                                                </option>
                                            );
                                        })}
                                    </select>
                                ) : (
                                    <div className="gen-option-grid">
                                        {filtered.map((item) => {
                                            const value = getItemValue(item, category);
                                            const description = getItemDescription(item, category);
                                            const image = getItemImage(item, category);
                                            const isSelected = selectedAttributes[categoryToApiKey[category]] === value;
                                            return (
                                                <div
                                                    key={item.id}
                                                    onClick={() => handleSelect(category, value)}
                                                    className={`gen-option-card ${isSelected ? 'selected' : ''}`}
                                                >
                                                    {image && (
                                                        <img src={image} alt={value} />
                                                    )}

                                                    {/^#([0-9A-F]{3}){1,2}$/i.test(description) ? (
                                                        <div
                                                            className="color-preview"
                                                            style={{
                                                                width: "30px",
                                                                height: "30px",
                                                                borderRadius: "50%",
                                                                backgroundColor: description,
                                                                margin: "0 auto 5px"
                                                            }}
                                                        ></div>
                                                    ) : null}

                                                    <div className="gen-option-title">{value}</div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Right Panel - Preview */}
                <div className="gen-preview-panel">
                    <div className="gen-preview-section">
                        {/* Selected Options Summary */}
                        <div className="gen-selected-options">
                            <h6>Selected Options</h6>
                            {Object.entries(selectedAttributes).map(([key, value]) => (
                                value && (
                                    <div key={key} className="gen-selected-option-item">
                                        <span className="gen-selected-option-label">
                                            {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:
                                        </span>
                                        <span className="gen-selected-option-value">{value}</span>
                                    </div>
                                )
                            ))}
                            {Object.keys(selectedAttributes).length === 0 && (
                                <p style={{ color: '#6c757d', fontSize: '0.85rem', textAlign: 'center', margin: 0 }}>
                                    No options selected yet
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="gen-avatar-generation-footer">
                <button className="gen-cancel-btn" onClick={onClose}>
                    Cancel
                </button>
                <button
                    className="gen-generate-avatar-btn"
                    onClick={generateAvatar}
                    disabled={isSubmittingAvatar}
                >
                    {isSubmittingAvatar ? (
                        <>
                            <span className="loading"></span> Generating Avatar...
                        </>
                    ) : (
                        "Generate Avatar"
                    )}
                </button>
            </div>
        </>
    );
};

export default AvatarGeneratorContent;
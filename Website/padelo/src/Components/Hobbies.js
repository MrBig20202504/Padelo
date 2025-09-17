import { useState, useEffect } from "react";
import "../css/Hobbies.css";

const HobbySelector = ({ selectedHobbies, onHobbiesChange, hobbiesOptions }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredHobbies, setFilteredHobbies] = useState(hobbiesOptions);
  const [error, setError] = useState('');

  // Filter hobbies based on search term
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredHobbies(hobbiesOptions);
    } else {
      const filtered = hobbiesOptions.filter(hobby =>
        hobby.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredHobbies(filtered);
    }
  }, [searchTerm, hobbiesOptions]);

  const handleHobbyToggle = (hobby) => {
    let updatedHobbies;
    if (selectedHobbies.includes(hobby)) {
      updatedHobbies = selectedHobbies.filter(h => h !== hobby);
      setError('');
    } else {
      if (selectedHobbies.length >= 10) {
        setError('You can select at most 10 hobbies.');
        return;
      }
      updatedHobbies = [...selectedHobbies, hobby];
      setError('');
    }
    onHobbiesChange(updatedHobbies);
  };

  const clearSearch = () => {
    setSearchTerm('');
  };

  return (
    <div className="hobby-selector">
      <div className="mb-3">
        <label className="form-label hobby-label">
          Select Your Hobbies
          <span className="selected-count">({selectedHobbies.length} selected)</span>
        </label>
        <p className="text-muted small">Search and tap on up to 10 hobbies that interest you</p>
        {selectedHobbies.length === 0 && (
          <p className="text-danger small">Please select at least one hobby</p>
        )}
        {error && <p className="text-danger small">{error}</p>}
      </div>

      {/* Search Filter */}
      <div className="search-container mb-3">
        <div className="search-input-wrapper">
          <input
            type="text"
            className="search-input"
            placeholder="Search hobbies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="search-icon">🔍</div>
          {searchTerm && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={clearSearch}
            >
              ×
            </button>
          )}
        </div>
        {searchTerm && (
          <div className="search-results-info">
            {filteredHobbies.length} of {hobbiesOptions.length} hobbies found
          </div>
        )}
      </div>

      {/* Scrollable Hobbies Grid */}
      <div className="hobbies-container">
        <div className="hobbies-grid">
          {filteredHobbies.length > 0 ? (
            filteredHobbies.map((hobby, index) => (
              <div
                key={hobby}
                className={`hobby-card ${selectedHobbies.includes(hobby) ? 'selected' : ''}`}
                onClick={() => handleHobbyToggle(hobby)}
                style={{ animationDelay: `${index * 0.03}s` }}
              >
                <span className="hobby-text">{hobby}</span>
                {selectedHobbies.includes(hobby) && (
                  <div className="check-icon">✓</div>
                )}
              </div>
            ))
          ) : (
            <div className="no-results">
              <p>No hobbies found for "{searchTerm}"</p>
              <button
                type="button"
                className="clear-filter-btn"
                onClick={clearSearch}
              >
                Clear search
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Selected Hobbies Preview */}
      {selectedHobbies.length > 0 && (
        <div className="selected-hobbies-preview">
          <h6>Selected Hobbies:</h6>
          <div className="selected-list">
            {selectedHobbies.map(hobby => (
              <span key={hobby} className="selected-hobby-tag">
                {hobby}
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => handleHobbyToggle(hobby)}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default HobbySelector;
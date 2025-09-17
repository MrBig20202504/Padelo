import React, { useState, useEffect, useRef } from 'react';
import { FaSearch } from 'react-icons/fa';
import { useAuth } from '../Data/AuthContext';
import { API_BASE_URL } from '../Data/API';
import { Overlay, Popover } from 'react-bootstrap';
import '../css/Searcher.css';
import { useNavigate } from 'react-router-dom';

const Search = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [error, setError] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const navigate = useNavigate();
    const inputRef = useRef(null);
    const { token } = useAuth();

    useEffect(() => {
        if (searchTerm.trim()) {
            fetchSuggestions();
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    }, [searchTerm]);

    const fetchSuggestions = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/search?keyword=${encodeURIComponent(searchTerm)}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch users: ${response.status}`);
            }

            const data = await response.json();
            console.log('Suggestions API response:', data);
            setSuggestions(data.data || []);
            setShowSuggestions(data.data?.length > 0);
        } catch (err) {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchTerm.trim()) {
            return;
        }
        setShowSuggestions(false);
        try {
            const response = await fetch(`${API_BASE_URL}/search?keyword=${encodeURIComponent(searchTerm)}`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch users: ${response.status}`);
            }

            const data = await response.json();
            console.log('Search API response:', data);
            setSuggestions(data.data || []);
            setShowSuggestions(data.data?.length > 0);
        } catch (err) {
            setSuggestions([]);
        } 
    };

    const handleSuggestionClick = (user) => {
        setSearchTerm(`${user.firstName} ${user.lastName}`);
        setSuggestions([user]);
        setShowSuggestions(true);
        navigate(`/profile/${user.id}`);
    };

    return (
        <div className="searches sc-search-component">
            <form className="form sc-form" onSubmit={handleSearch}>
                <input
                    className="input sc-input"
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setError('');
                    }}
                    ref={inputRef}
                />
                <button className="sc-button" type="submit">
                    <FaSearch />
                </button>
            </form>
            <Overlay
                show={showSuggestions}
                target={inputRef.current}
                placement="bottom-start"
                container={document.body}
                rootClose
                onHide={() => setShowSuggestions(false)}
            >
                <Popover id="suggestions-popover" className="popover sc-popover">
                    <Popover.Body>
                        {suggestions.length > 0 ? (
                            suggestions.map((user, index) => (
                                <div
                                    key={index}
                                    className="suggestion-item sc-suggestion-item"
                                    onClick={() => handleSuggestionClick(user)}
                                >
                                    <img
                                        src={user.profilePicture || 'https://via.placeholder.com/50'}
                                        alt="Profile"
                                        className="suggestion-avatar sc-suggestion-avatar"
                                    />
                                    <div className="suggestion-info sc-suggestion-info">
                                        <span>{user.firstName} {user.lastName}</span>
                                        <span>{user.email}</span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div>No users found</div>
                        )}
                    </Popover.Body>
                </Popover>
            </Overlay>
            {error && <div className="error-message sc-error-message">{error}</div>}
        </div>
    );
};

export default Search;
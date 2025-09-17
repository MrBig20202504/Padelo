import { AiOutlineClose } from 'react-icons/ai';
import { BsImage, BsEmojiSmile } from 'react-icons/bs';
import { useAuth } from '../Data/AuthContext';
import { API_POST_URL } from '../Data/API';
import { useState, useRef, useEffect } from 'react';
import emojis from '../Data/Emojis';
import '../css/CreatePost.css';

const CreatePost = ({ mode = 'create', postId = null, initialContent = '', initialImageUrls = [], onClose = () => {}, onSuccess = () => {} }) => {
  const [showOverlay, setShowOverlay] = useState(mode === 'edit');
  const [content, setContent] = useState(initialContent);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [previewData, setPreviewData] = useState(initialImageUrls.map(url => ({ type: 'old', url })));
  const [errors, setErrors] = useState({});
  const [privacy, setPrivacy] = useState('friends');
  const [isLoading, setIsLoading] = useState(false);
  const emojiButtonRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const { user, token } = useAuth();

  useEffect(() => {
    if (showOverlay) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showOverlay]);

  const handleEmojiClick = (emojiObj) => {
    setContent((prev) => prev + emojiObj.emoji);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(event.target) &&
        emojiButtonRef.current &&
        !emojiButtonRef.current.contains(event.target)
      ) {
        setShowEmojiPicker(false);
      }
    };

    if (showEmojiPicker) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showEmojiPicker]);

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    const validFiles = files.filter((file) => {
      const isValidType = file.type.startsWith('image/');
      const isValidSize = file.size <= 10 * 1024 * 1024;
      if (!isValidType) setErrors((prev) => ({ ...prev, file: 'Invalid file type' }));
      if (!isValidSize) setErrors((prev) => ({ ...prev, file: 'File too large' }));
      return isValidType && isValidSize;
    });

    const newPreviewData = validFiles.map(file => ({
      type: 'new',
      url: URL.createObjectURL(file),
      file,
    }));

    setPreviewData((prev) => [...prev, ...newPreviewData]);
  };

  const removeFile = (index) => {
    const item = previewData[index];
    if (item.type === 'new') {
      URL.revokeObjectURL(item.url);
    }
    setPreviewData((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!content.trim()) {
      setErrors({ content: 'Please write something before posting' });
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();

      const oldImages = previewData.filter(p => p.type === 'old').map(p => p.url);
      const newFiles = previewData.filter(p => p.type === 'new').map(p => p.file);

      const jsonData = mode === 'create'
        ? { content, privacy }
        : { postId, content, oldImages };

      formData.append('post', new Blob([JSON.stringify(jsonData)], { type: 'application/json' }));

      newFiles.forEach(file => {
        formData.append('images', file, file.name);
      });

      const url = mode === 'create' ? `${API_POST_URL}/create` : `${API_POST_URL}/update-post`;
      const method = mode === 'create' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const body = await response.json();
        setErrors({ submit: body.message });
        throw new Error(`Failed to ${mode} post: ${body.message}`);
      }

      setContent('');
      setPreviewData([]);
      setShowOverlay(false);
      setErrors({});
      window.location.reload();
      onSuccess();
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const emojiCategories = [
    { name: 'Smileys', emojis: emojis.slice(0, 40) },
    { name: 'People', emojis: emojis.slice(40, 80) },
    { name: 'Hearts', emojis: emojis.slice(80, 100) },
    { name: 'Gestures', emojis: emojis.slice(100, 120) },
    { name: 'Celebration', emojis: emojis.slice(120) }
  ];

  return (
    <div className="create-post-wrapper">
      {mode === 'create' && (
        <div className="create-post-card">
          <div className="post-header">
            <h3>Create Post</h3>
          </div>

          <div className="post-input-section">
            <button
              className="post-input-trigger"
              onClick={() => setShowOverlay(true)}
            >
              What's on your mind, {user?.firstName}?
            </button>
          </div>

          <div className="post-options">
            <button className="option-btn" onClick={() => setShowOverlay(true)}>
              <BsImage size={20} color={"green"} />
              <span>Photo/Video</span>
            </button>
            <button
              className="option-btn"
              onClick={() => setShowOverlay(true)}
            >
              <BsEmojiSmile size={20} color='orange' />
            </button>
          </div>
        </div>
      )}

      {showOverlay && (
        <div className="overlay" onClick={(e) => e.target.className === 'overlay' && (mode === 'create' ? setShowOverlay(false) : onClose())}>
          <div className="cre-modal-content">
            <div className="modal-header">
              <h3>{mode === 'create' ? 'Create Post' : 'Edit Post'}</h3>
              <button className="close-btn" onClick={() => (mode === 'create' ? setShowOverlay(false) : onClose())}>
                <AiOutlineClose size={24} />
              </button>
            </div>

            <div className="modal-user-info">
              <div className="user-details">
                <span className="user-name">{user?.firstName} {user?.lastName}</span>
                <select
                  className="privacy-select"
                  value={privacy}
                  onChange={(e) => setPrivacy(e.target.value)}
                >
                  <option value="friends">👥 Friends</option>
                </select>
              </div>
            </div>

            <div>
              <textarea
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  setErrors((prev) => ({ ...prev, content: '' }));
                }}
                placeholder={`What's on your mind, ${user?.firstName}?`}
                className="post-textarea"
                rows={4}
              />

              {errors.content && <div className="error-message">{errors.content}</div>}
              {errors.file && <div className="error-message">{errors.file}</div>}

              {previewData.length > 0 && (
                <div className="file-preview">
                  {previewData.map((item, index) => (
                    <div key={index} className="file-item">
                      <img src={item.url} alt="Preview" className="preview-img" />
                      <button className="remove-file" onClick={() => removeFile(index)}>
                        <AiOutlineClose size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="modal-options">
                <span className="options-label">Add to your post</span>
                <div className="options-buttons">
                  <label className="option-btn">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileSelect}
                      style={{ display: 'none' }}
                    />
                    <BsImage size={20} color='green' />
                  </label>
                  <button
                    ref={emojiButtonRef}
                    className="option-btn"
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  >
                    <BsEmojiSmile size={20} color='orange' />
                  </button>
                </div>
              </div>

              <div className="emoji-container">
                {showEmojiPicker && (
                  <div ref={emojiPickerRef} className="emoji-popover">
                    <div className="emoji-popover-header">
                      <span>Emojis</span>
                    </div>
                    <div className="emoji-popover-content">
                      {emojiCategories.map((category, categoryIndex) => (
                        <div key={categoryIndex} className="emoji-category">
                          <div className="emoji-category-title">{category.name}</div>
                          <div className="emoji-grid">
                            {category.emojis.map((emojiObj, index) => (
                              <button
                                key={index}
                                className="emoji-btn"
                                onClick={() => handleEmojiClick(emojiObj)}
                                title={emojiObj.name}
                              >
                                {emojiObj.emoji}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {errors.submit && <div className="error-message">{errors.submit}</div>}

              <button
                onClick={handleSubmit}
                className={`post-submit-btn ${!content.trim() || isLoading ? 'disabled' : ''}`}
                disabled={!content.trim() || isLoading}
              >
                {isLoading ? (
                  <span className="loader">Loading...</span>
                ) : (
                  mode === 'create' ? 'Post' : 'Update'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>
        {`
          .preview-img {
            width: 150px;
            height: 150px;
            object-fit: cover;
            border-radius: 8px;
            border: 2px dashed #6c757d;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          }

          .file-item {
            position: relative;
            display: inline-block;
            margin-right: 10px;
          }

          .remove-file {
            position: absolute;
            top: 5px;
            right: 5px;
            background: rgba(0, 0, 0, 0.7);
            border: none;
            border-radius: 50%;
            padding: 5px;
            cursor: pointer;
            color: white;
          }

          .loader {
            display: inline-block;
            animation: spin 1s linear infinite;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default CreatePost;
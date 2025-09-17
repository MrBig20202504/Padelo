import { useState, useEffect } from 'react';
import { FaCheckCircle, FaEllipsisH, FaPenAlt, FaBan, FaTrash, FaFlag, FaGlobe, FaArrowLeft, FaArrowRight, FaTimes, FaHeart, FaRegHeart, FaComment, FaShare, FaRegComment, FaImage, FaSmile, FaPaperPlane } from 'react-icons/fa';
import { useAuth } from '../Data/AuthContext';
import { API_POST_URL } from '../Data/API';
import '../css/PostList.css';
import CreatePost from './CreatePost';

const PostList = () => {
    const { user, token } = useAuth();
    const [posts, setPosts] = useState([]);
    const [showLikesModal, setShowLikesModal] = useState(false);
    const [likers, setLikers] = useState([]);
    const [comments, setComments] = useState([]);
    const [showDetailOverlay, setShowDetailOverlay] = useState(false);
    const [selectedPost, setSelectedPost] = useState(null);
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [currentPostId, setCurrentPostId] = useState(null);
    const [likedPosts, setLikedPosts] = useState(new Set());
    const [sharedPosts, setSharedPosts] = useState(new Set());
    const [newCommentText, setNewCommentText] = useState('');
    const [newCommentImages, setNewCommentImages] = useState([]);
    const [isSendingComment, setIsSendingComment] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedPostForEdit, setSelectedPostForEdit] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [postToDelete, setPostToDelete] = useState(null);

    const goToProfile = (id) => {
        window.location.href = `/profile/${id}`;
    };

    useEffect(() => {
        if (token && token !== '') {
            fetch(`${API_POST_URL}/all-friend-posts`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    return response.json();
                })
                .then(data => {
                    if (data.status === 'success') {
                        setPosts(data.data);
                    }
                })
                .catch(error => console.error('Error fetching posts:', error));
        } else {
            console.log('No valid token, skipping fetch');
        }
    }, [token]);

    // Prevent body scroll when overlay is open
    useEffect(() => {
        if (showDetailOverlay) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        // Cleanup on unmount
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [showDetailOverlay]);

    const fetchLikers = async (postId) => {
        if (token) {
            try {
                const response = await fetch(`${API_POST_URL}/post-liked-users?id=${postId}`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                if (data.status === 'success') {
                    setLikers(data.data);
                    setCurrentPostId(postId);
                    setShowLikesModal(true);
                }
            } catch (error) {
                console.error('Error fetching likers:', error);
            }
        }
    };

    const fetchComments = async (postId) => {
        if (token) {
            try {
                const response = await fetch(`${API_POST_URL}/post-comments?postId=${postId}`, {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`,
                    },
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                if (data.status === 'success') {
                    console.log('Fetched comments:', data.data);
                    setComments(data.data);
                    setCurrentPostId(postId);
                }
            } catch (error) {
                console.error('Error fetching comments:', error);
            }
        }
    };

    const deleteComment = async (commentId) => {
        if (!token || !commentId) return;

        try {
            const response = await fetch(`${API_POST_URL}/delete-comment?commentId=${commentId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (response.ok) {
                fetchComments(currentPostId);
                setPosts(prev => prev.map(p => p.id === currentPostId ? { ...p, commentsCount: p.commentsCount - 1 } : p));
            } else {
                alert('Failed to delete comment');
            }
        } catch (error) {
            console.error('Error deleting comment:', error);
            alert('Error deleting comment');
        }
    };

    const handleImageClick = (post, index) => {
        setSelectedPost(post);
        setSelectedImageIndex(index);
        fetchComments(post.id);
        setShowDetailOverlay(true);
    };

    const handleCommentsClick = (post) => {
        setSelectedPost(post);
        setSelectedImageIndex(0);
        fetchComments(post.id);
        setShowDetailOverlay(true);
    };

    const nextImage = () => {
        setSelectedImageIndex((prev) => (prev + 1) % selectedPost.imageUrlList.length);
    };

    const prevImage = () => {
        setSelectedImageIndex((prev) => (prev - 1 + selectedPost.imageUrlList.length) % selectedPost.imageUrlList.length);
    };

    const handleLike = async (postId) => {
        if (!token) return;

        try {
            const isLiked = likedPosts.has(postId);
            const method = isLiked ? 'DELETE' : 'POST';
            const endpoint = isLiked ? '/unlike-post' : '/create-like';

            const response = await fetch(`${API_POST_URL}${endpoint}?postId=${postId}`, {
                method: method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (response.ok) {
                const newLikedPosts = new Set(likedPosts);
                if (isLiked) {
                    newLikedPosts.delete(postId);
                } else {
                    newLikedPosts.add(postId);
                }
                setLikedPosts(newLikedPosts);

                setPosts(prevPosts =>
                    prevPosts.map(post =>
                        post.id === postId
                            ? { ...post, likesCount: post.likesCount + (isLiked ? -1 : 1) }
                            : post
                    )
                );
            }
        } catch (error) {
            console.error('Error toggling like:', error);
        }
    };

    const handleShare = async (postId) => {
        try {
            const isShared = sharedPosts.has(postId);

            if (!isShared) {
                if (navigator.share) {
                    await navigator.share({
                        title: 'Check out this post',
                        url: window.location.href,
                    });
                } else {
                    await navigator.clipboard.writeText(window.location.href);
                    alert('Link copied to clipboard!');
                }

                const newSharedPosts = new Set(sharedPosts);
                newSharedPosts.add(postId);
                setSharedPosts(newSharedPosts);
            }
        } catch (error) {
            console.error('Error sharing post:', error);
        }
    };

    const handleAddComment = async () => {
        if (!token || !newCommentText.trim()) return;
        setIsSendingComment(true);
        try {
            const url = `${API_POST_URL}/create-comment?postId=${selectedPost.id}&content=${encodeURIComponent(newCommentText)}`;
            const formData = new FormData();

            newCommentImages.forEach(file => {
                formData.append('commentImage', file, file.name);
            });

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: formData,
            });

            if (response.ok) {
                fetchComments(selectedPost.id);
                setNewCommentText('');
                setNewCommentImages([]);
                setPosts(prev => prev.map(p => p.id === selectedPost.id ? { ...p, commentsCount: p.commentsCount + 1 } : p));
            }
        } catch (error) {
            console.error('Error adding comment:', error);
        } finally {
            setIsSendingComment(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleAddComment();
        }
    };

    const removeImage = (index) => {
        setNewCommentImages(prev => prev.filter((_, i) => i !== index));
    };

    const getImageGridClass = (imageCount) => {
        if (imageCount === 1) return 'pl-single-image';
        if (imageCount === 2) return 'pl-two-images';
        if (imageCount === 3) return 'pl-three-images';
        if (imageCount === 4) return 'pl-four-images';
        if (imageCount >= 5) return 'pl-five-plus-images';
        return 'pl-single-image';
    };

    const handleEdit = (post) => {
        setSelectedPostForEdit(post);
        setShowEditModal(true);
    };

    const openDeleteModal = (postId) => {
        setPostToDelete(postId);
        setShowDeleteModal(true);
    };

    const handleConfirmDelete = async () => {
        if (!postToDelete) return;

        try {
            const response = await fetch(`${API_POST_URL}/delete-post?postId=${postToDelete}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (response.ok) {
                window.location.reload();
            } else {
                alert('Failed to delete post');
            }
        } catch (error) {
            console.error('Error deleting post:', error);
            alert('Error deleting post');
        } finally {
            setShowDeleteModal(false);
            setPostToDelete(null);
        }
    };

    const renderImages = (post) => {
        const images = post.imageUrlList || [];
        const imageCount = images.length;

        if (imageCount === 0) return null;

        const gridClass = getImageGridClass(imageCount);

        return (
            <div className={`pl-images ${gridClass}`}>
                {imageCount === 1 && (
                    <img
                        src={images[0]}
                        alt="Post image 1"
                        onClick={() => handleImageClick(post, 0)}
                    />
                )}

                {imageCount === 2 && (
                    images.map((url, index) => (
                        <img
                            key={index}
                            src={url}
                            alt={`Post image ${index + 1}`}
                            onClick={() => handleImageClick(post, index)}
                        />
                    ))
                )}

                {imageCount === 3 && (
                    images.map((url, index) => (
                        <img
                            key={index}
                            src={url}
                            alt={`Post image ${index + 1}`}
                            onClick={() => handleImageClick(post, index)}
                        />
                    ))
                )}

                {imageCount === 4 && (
                    images.map((url, index) => (
                        <img
                            key={index}
                            src={url}
                            alt={`Post image ${index + 1}`}
                            onClick={() => handleImageClick(post, index)}
                        />
                    ))
                )}

                {imageCount >= 5 && (
                    <>
                        {images.slice(0, 3).map((url, index) => (
                            <img
                                key={index}
                                src={url}
                                alt={`Post image ${index + 1}`}
                                onClick={() => handleImageClick(post, index)}
                            />
                        ))}
                        <div className="pl-image-container">
                            <img
                                src={images[3]}
                                alt="Post image 4"
                                onClick={() => handleImageClick(post, 3)}
                            />
                            <div
                                className="pl-more-images-overlay"
                                onClick={() => handleImageClick(post, 0)}
                            >
                                +{imageCount - 3}
                            </div>
                        </div>
                    </>
                )}
            </div>
        );
    };

    return (
        <>
            {posts.map(post => (
                <div className="pl-main-wrapper" key={post.id}>
                    <div className="pl-user-post">
                        <div className="pl-friend-info">
                            <figure>
                                <em>
                                    <FaCheckCircle style={{ verticalAlign: "middle", color: "#7fba00" }} size={15} />
                                </em>
                                <img alt="" src={post.user.profilePicture || "images/resources/user3.jpg"} />
                            </figure>
                            <div className="pl-friend-name">
                                <div className="pl-more">
                                    <div className="pl-more-post-optns">
                                        <i>
                                            <FaEllipsisH size={24} />
                                        </i>
                                        <ul>
                                            {post.user.id === user.id && (
                                                <li onClick={() => handleEdit(post)}>
                                                    <FaPenAlt />
                                                    Edit Post
                                                </li>
                                            )}
                                            <li>
                                                <FaBan />
                                                Hide Post
                                            </li>
                                            {post.user.id === user.id && (
                                                <li onClick={() => openDeleteModal(post.id)}>
                                                    <FaTrash />
                                                    Delete Post
                                                </li>
                                            )}
                                            <li>
                                                <FaFlag />
                                                Report
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                                <ins><a title="" href="">{post.user.firstName} {post.user.lastName}</a></ins>
                                <span><FaGlobe /> published: {new Date(post.timestamp).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</span>                            </div>
                        </div>

                        <div className="pl-post-content">
                            <p>{post.content}</p>
                            {renderImages(post)}
                        </div>

                        <div className="pl-post-stats">
                            <span onClick={() => fetchLikers(post.id)}>
                                {post.likesCount} {post.likesCount === 1 ? 'Like' : 'Likes'}
                            </span>
                            <span onClick={() => handleCommentsClick(post)}>
                                {post.commentsCount} {post.commentsCount === 1 ? 'Comment' : 'Comments'}
                            </span>
                        </div>

                        <div className="pl-post-actions">
                            <button
                                className={`pl-action-btn ${likedPosts.has(post.id) ? 'pl-liked' : ''}`}
                                onClick={() => handleLike(post.id)}
                            >
                                {likedPosts.has(post.id) ? <FaHeart /> : <FaRegHeart />}
                                Like
                            </button>

                            <button
                                className={`pl-action-btn ${post.commentsCount > 0 ? 'pl-commented' : ''}`}
                                onClick={() => handleCommentsClick(post)}
                            >
                                <FaComment />
                                Comment
                            </button>

                            <button
                                className={`pl-action-btn ${sharedPosts.has(post.id) ? 'pl-shared' : ''}`}
                                onClick={() => handleShare(post.id)}
                            >
                                <FaShare />
                                Share
                            </button>
                        </div>
                    </div>
                </div>
            ))}

            {showLikesModal && (
                <div className="pl-modal">
                    <div className="pl-modal-content">
                        <button onClick={() => setShowLikesModal(false)}>
                            <FaTimes />
                        </button>
                        <h2>Likes</h2>
                        {likers.map(liker => (
                            <div key={liker.id} className="pl-liker-item">
                                <img
                                    src={liker.profilePicture || "images/resources/user3.jpg"}
                                    alt={`${liker.firstName} ${liker.lastName}`}
                                    className="pl-liker-avatar"
                                />
                                <div className="pl-liker-info">
                                    <a href=''>
                                        <strong>
                                            {liker.firstName} {liker.lastName}
                                        </strong>
                                        {liker.username && (
                                            <div className="pl-liker-username">
                                                @{liker.username}
                                            </div>
                                        )}
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {showDetailOverlay && selectedPost && (
                <div className="pl-detail-overlay">
                    <div className="pl-image-section">
                        {selectedPost.imageUrlList.length > 1 && (
                            <button onClick={prevImage}>
                                <FaArrowLeft size={20} />
                            </button>
                        )}

                        {selectedPost.imageUrlList.length > 1 && (
                            <button onClick={nextImage}>
                                <FaArrowRight size={20} />
                            </button>
                        )}
                        <img
                            src={selectedPost.imageUrlList[selectedImageIndex]}
                            alt={`Post image ${selectedImageIndex + 1}`}
                        />

                        {selectedPost.imageUrlList.length > 1 && (
                            <div className="pl-image-counter">
                                {selectedImageIndex + 1} / {selectedPost.imageUrlList.length}
                            </div>
                        )}
                    </div>

                    <div className="pl-comments-section">
                        <div className="pl-comments-header">
                            <button onClick={() => setShowDetailOverlay(false)}>
                                Close
                            </button>
                            <h2>Comments</h2>
                        </div>

                        <div className="pl-comments-content">
                            <div className="pl-post-info">
                                <div className="pl-post-info-header">
                                    <img
                                        src={selectedPost.user.profilePicture || "images/resources/user3.jpg"}
                                        alt="User"
                                    />
                                    <strong>{selectedPost.user.firstName} {selectedPost.user.lastName}</strong>
                                </div>
                                <p>{selectedPost.content}</p>
                            </div>

                            {comments.length > 0 ? (
                                comments.map(comment => (
                                    <div key={comment.id} className="pl-comment-item">
                                        <div className="pl-comment-header">
                                            <img
                                                src={comment.profilePicture}
                                                alt={comment.userName}
                                                className="pl-comment-avatar"
                                            />
                                            <div className="pl-comment-user-info">
                                                <strong>{comment.userName}</strong>
                                                <div className="pl-comment-timestamp">
                                                    {comment.timestamp || 'Just now'}
                                                </div>
                                            </div>
                                            {comment.userId === user.id && (
                                                <button
                                                    className="pl-comment-delete"
                                                    onClick={() => deleteComment(comment.id)}
                                                >
                                                    <FaTrash size={12} />
                                                </button>
                                            )}
                                        </div>
                                        <p>{comment.content}</p>
                                        {comment.imageUrl && (
                                            <img
                                                src={comment.imageUrl}
                                                alt="Comment attachment"
                                            />
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="pl-no-comments">
                                    No comments yet. Be the first to comment!
                                </div>
                            )}
                        </div>

                        {/* Fixed Facebook-style Add Comment Section */}
                        <div className="fb-add-comment-fixed">
                            {/* Image Preview Section - Above input */}
                            {newCommentImages.length > 0 && (
                                <div className="fb-image-preview">
                                    {newCommentImages.map((file, index) => (
                                        <div key={index} className="fb-preview-item">
                                            <img
                                                src={URL.createObjectURL(file)}
                                                alt={`Preview ${index + 1}`}
                                            />
                                            <button
                                                type="button"
                                                className="fb-remove-image"
                                                onClick={() => removeImage(index)}
                                            >
                                                <FaTimes size={12} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            <div className="fb-comment-input-row">
                                <div className="fb-comment-avatar">
                                    <img src={user?.profilePicture || "images/resources/user3.jpg"} alt="Your avatar" />
                                </div>
                                <div className="fb-comment-input-container">
                                    <div className="fb-comment-input-wrapper">
                                        <textarea
                                            value={newCommentText}
                                            onChange={(e) => setNewCommentText(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                            placeholder="Write a comment..."
                                            rows="1"
                                            className="fb-comment-textarea"
                                        />
                                        <div className="fb-comment-actions">
                                            <button
                                                type="button"
                                                className="fb-action-button"
                                                onClick={() => document.getElementById('commentImage').click()}
                                                title="Attach photo"
                                            >
                                                <FaImage size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                className="fb-action-button"
                                                title="Add emoji"
                                            >
                                                <FaSmile size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    className={`fb-send-button-external ${!newCommentText.trim() || isSendingComment ? 'disabled' : ''}`}
                                    onClick={handleAddComment}
                                    disabled={!newCommentText.trim() || isSendingComment}
                                    title="Send"
                                >
                                    {isSendingComment ? 'Pending' : 'Send'}
                                </button>
                            </div>

                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={(e) => setNewCommentImages(Array.from(e.target.files))}
                                id="commentImage"
                                style={{ display: 'none' }}
                            />
                        </div>
                    </div>
                </div>
            )}

            {showEditModal && selectedPostForEdit && (
                <CreatePost
                    mode="edit"
                    postId={selectedPostForEdit.id}
                    initialContent={selectedPostForEdit.content}
                    initialImageUrls={selectedPostForEdit.imageUrlList || []}
                    onClose={() => setShowEditModal(false)}
                    onSuccess={() => {
                        setShowEditModal(false);
                    }}
                />
            )}

            {showDeleteModal && (
                <div className="pl-modal">
                    <div className="pl-modal-content">
                        <button onClick={() => setShowDeleteModal(false)}>
                            <FaTimes />
                        </button>
                        <h2>Confirm Delete</h2>
                        <p>Are you sure you want to delete this post? This action cannot be undone.</p>
                        <div className="pl-modal-buttons">
                            <button className="pl-btn-cancel" onClick={() => setShowDeleteModal(false)}>

                            </button>
                            <button className="pl-btn-delete" onClick={handleConfirmDelete}>
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}


        </>
    );
};

export default PostList;
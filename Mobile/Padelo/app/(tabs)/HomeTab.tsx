import { FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import { Image, Modal, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_POST_URL } from '../data/API';
import { useAuth } from '../data/AuthContext';

interface User {
  firstName: string;
  lastName: string;
  profilePicture?: string;
}

interface Post {
  id: number;
  user: User;
  content: string;
  imageUrlList?: string[];
  likesCount: number;
  commentsCount: number;
  timestamp: string;
}

interface Comment {
  id: number;
  userName: string;
  profilePicture: string;
  timestamp: string;
  content: string;
  imageUrl?: string;
}

interface Liker {
  id: number;
  firstName: string;
  lastName: string;
  username?: string;
  profilePicture?: string;
}

interface PostCardProps {
  post: Post;
  onLike: (postId: number) => void;
  onViewLikes: (postId: number) => void;
  onViewComments: (post: Post) => void;
  onImageClick: (post: Post, index: number) => void;
  onShare: (postId: number) => void;
  likedPosts: Set<number>;
  sharedPosts: Set<number>;
}

const PostCard: React.FC<PostCardProps> = ({ post, onLike, onViewLikes, onViewComments, onImageClick, onShare, likedPosts, sharedPosts }) => {
  const images = post.imageUrlList || [];
  const imageCount = images.length;

  const renderImages = () => {
    if (imageCount === 0) return null;
    return (
      <View style={styles.imagesContainer}>
        <TouchableOpacity onPress={() => onImageClick(post, 0)}>
          <Image source={{ uri: images[0] }} style={styles.postImage} />
          {imageCount > 1 && (
            <View style={styles.moreImagesOverlay}>
              <Text style={styles.moreText}>+{imageCount - 1}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.postContainer}>
      <View style={styles.headerRow}>
        <Image
          source={{ uri: post.user.profilePicture || 'https://example.com/default.jpg' }}
          style={styles.avatar}
        />
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{post.user.firstName} {post.user.lastName}</Text>
          <Text style={styles.time}>{new Date(post.timestamp).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</Text>
        </View>
        <TouchableOpacity>
          <FontAwesome name="ellipsis-h" size={20} color="#9ca3af" />
        </TouchableOpacity>
      </View>
      <Text style={styles.content}>{post.content}</Text>
      {renderImages()}
      <View style={styles.stats}>
        <TouchableOpacity onPress={() => onViewLikes(post.id)}>
          <Text style={styles.statText}>{post.likesCount} Likes</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onViewComments(post)}>
          <Text style={styles.statText}>{post.commentsCount} Comments</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => onLike(post.id)} style={styles.action}>
          <FontAwesome name={likedPosts.has(post.id) ? 'heart' : 'heart-o'} size={18} color="#6b7280" />
          <Text style={styles.actionText}>Like</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onViewComments(post)} style={styles.action}>
          <FontAwesome name="comment" size={18} color="#6b7280" />
          <Text style={styles.actionText}>Comment</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onShare(post.id)} style={styles.action}>
          <FontAwesome name="share" size={18} color="#6b7280" />
          <Text style={styles.actionText}>Share</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default function HomeTab() {
  const { user, token } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [likers, setLikers] = useState<Liker[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [showLikesModal, setShowLikesModal] = useState(false);
  const [showDetailOverlay, setShowDetailOverlay] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [currentPostId, setCurrentPostId] = useState<number | null>(null);
  const [likedPosts, setLikedPosts] = useState(new Set<number>());
  const [sharedPosts, setSharedPosts] = useState(new Set<number>());
  const [newCommentText, setNewCommentText] = useState('');
  const [newCommentImages, setNewCommentImages] = useState<any[]>([]);
  const [isSendingComment, setIsSendingComment] = useState(false);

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

  const fetchLikers = async (postId: number) => {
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

  const fetchComments = async (postId: number) => {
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
          setComments(data.data);
          setCurrentPostId(postId);
        }
      } catch (error) {
        console.error('Error fetching comments:', error);
      }
    }
  };

  const handleImageClick = (post: Post, index: number) => {
    setSelectedPost(post);
    setSelectedImageIndex(index);
    fetchComments(post.id);
    setShowDetailOverlay(true);
  };

  const handleCommentsClick = (post: Post) => {
    setSelectedPost(post);
    setSelectedImageIndex(0);
    fetchComments(post.id);
    setShowDetailOverlay(true);
  };

  const nextImage = () => {
    if (selectedPost) {
      setSelectedImageIndex((prev) => (prev + 1) % selectedPost.imageUrlList!.length);
    }
  };

  const prevImage = () => {
    if (selectedPost) {
      setSelectedImageIndex((prev) => (prev - 1 + selectedPost.imageUrlList!.length) % selectedPost.imageUrlList!.length);
    }
  };

  const handleLike = async (postId: number) => {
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

  const handleShare = async (postId: number) => {
    try {
      const isShared = sharedPosts.has(postId);

      if (!isShared) {
        await Share.share({
          message: 'Check out this post',
          url: 'https://example.com', // Replace with actual URL
        });

        const newSharedPosts = new Set(sharedPosts);
        newSharedPosts.add(postId);
        setSharedPosts(newSharedPosts);
      }
    } catch (error) {
      console.error('Error sharing post:', error);
    }
  };

  const handleAddComment = async () => {
    if (!token || !newCommentText.trim() || !selectedPost) return;
    setIsSendingComment(true);
    try {
      const formData = new FormData();
      formData.append('postId', selectedPost.id.toString());
      formData.append('content', newCommentText);

      newCommentImages.forEach((file, index) => {
        formData.append('commentImage', {
          uri: file.uri,
          type: file.type || 'image/jpeg',
          name: `image${index}.jpg`,
        } as any);
      });

      const response = await fetch(`${API_POST_URL}/create-comment`, {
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

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 1,
    });

    if (!result.canceled) {
      setNewCommentImages(result.assets);
    }
  };

  const removeImage = (index: number) => {
    setNewCommentImages(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.title}>SocialHub</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconButton}>
            <FontAwesome name="search" size={20} color="#4b5563" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <FontAwesome name="bell" size={20} color="#4b5563" />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.inputContainer}>
        <Image
          source={{ uri: user?.user?.profilePicture }}
          style={styles.inputAvatar}
        />
        <TextInput
          placeholder="What's on your mind?"
          style={styles.input}
          placeholderTextColor="#9ca3af"
        />
        <TouchableOpacity>
          <FontAwesome name="plus" size={20} color="#3b82f6" />
        </TouchableOpacity>
      </View>
      <ScrollView>
        {posts.map(post => (
          <PostCard
            key={post.id}
            post={post}
            onLike={handleLike}
            onViewLikes={fetchLikers}
            onViewComments={handleCommentsClick}
            onImageClick={handleImageClick}
            onShare={handleShare}
            likedPosts={likedPosts}
            sharedPosts={sharedPosts}
          />
        ))}
      </ScrollView>

      <Modal visible={showLikesModal} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TouchableOpacity onPress={() => setShowLikesModal(false)}>
              <FontAwesome name="times" size={20} color="#000" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Likes</Text>
            <ScrollView>
              {likers.map(liker => (
                <View key={liker.id} style={styles.likerItem}>
                  <Image
                    source={{ uri: liker.profilePicture || 'https://example.com/default.jpg' }}
                    style={styles.likerAvatar}
                  />
                  <View>
                    <Text>{liker.firstName} {liker.lastName}</Text>
                    {liker.username && <Text>@{liker.username}</Text>}
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={showDetailOverlay} animationType="slide" onRequestClose={() => setShowDetailOverlay(false)}>
        <View style={styles.detailContainer}>
          {selectedPost?.imageUrlList && selectedPost.imageUrlList.length > 0 && (
            <View style={styles.imageSection}>
              {selectedPost.imageUrlList.length > 1 && (
                <TouchableOpacity style={styles.arrowLeft} onPress={prevImage}>
                  <FontAwesome name="arrow-left" size={20} color="#fff" />
                </TouchableOpacity>
              )}
              <Image
                source={{ uri: selectedPost.imageUrlList[selectedImageIndex] }}
                style={styles.detailImage}
              />
              {selectedPost.imageUrlList.length > 1 && (
                <TouchableOpacity style={styles.arrowRight} onPress={nextImage}>
                  <FontAwesome name="arrow-right" size={20} color="#fff" />
                </TouchableOpacity>
              )}
              {selectedPost.imageUrlList.length > 1 && (
                <Text style={styles.imageCounter}>
                  {selectedImageIndex + 1} / {selectedPost.imageUrlList.length}
                </Text>
              )}
            </View>
          )}
          <View style={styles.commentsSection}>
            <View style={styles.commentsHeader}>
              <TouchableOpacity onPress={() => setShowDetailOverlay(false)}>
                <Text>Close</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Comments</Text>
            </View>
            <ScrollView style={styles.commentsContent}>
              <View style={styles.postInfo}>
                <View style={styles.postInfoHeader}>
                  <Image
                    source={{ uri: selectedPost?.user.profilePicture || 'https://example.com/default.jpg' }}
                    style={styles.avatar}
                  />
                  <Text>{selectedPost?.user.firstName} {selectedPost?.user.lastName}</Text>
                </View>
                <Text>{selectedPost?.content}</Text>
              </View>
              {comments.map(comment => (
                <View key={comment.id} style={styles.commentItem}>
                  <View style={styles.commentHeader}>
                    <Image source={{ uri: comment.profilePicture }} style={styles.commentAvatar} />
                    <View>
                      <Text>{comment.userName}</Text>
                      <Text>{comment.timestamp}</Text>
                    </View>
                  </View>
                  <Text>{comment.content}</Text>
                  {comment.imageUrl && <Image source={{ uri: comment.imageUrl }} style={styles.commentImage} />}
                </View>
              ))}
            </ScrollView>
            <View style={styles.addComment}>
              {newCommentImages.length > 0 && (
                <View style={styles.imagePreview}>
                  {newCommentImages.map((file, index) => (
                    <View key={index} style={styles.previewItem}>
                      <Image source={{ uri: file.uri }} style={styles.previewImage} />
                      <TouchableOpacity style={styles.removeImage} onPress={() => removeImage(index)}>
                        <FontAwesome name="times" size={12} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              )}
              <View style={styles.commentInputRow}>
                <Image source={{ uri: user?.user?.profilePicture }} style={styles.commentAvatar} />
                <TextInput
                  value={newCommentText}
                  onChangeText={setNewCommentText}
                  placeholder="Write a comment..."
                  style={styles.commentInput}
                  multiline
                />
                <TouchableOpacity onPress={pickImage}>
                  <FontAwesome name="image" size={16} color="#000" />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleAddComment} disabled={!newCommentText.trim() || isSendingComment}>
                  <FontAwesome name="paper-plane" size={16} color="#000" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },

  // Enhanced top bar with gradient-like effect
  topBar: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 0,
    padding: 16,
    paddingTop: 50,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1e293b',
    letterSpacing: -0.5,
  },

  headerIcons: {
    flexDirection: 'row',
    gap: 8,
  },

  iconButton: {
    padding: 12,
    backgroundColor: '#f1f5f9',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },

  // Improved input container with modern design
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 24,
    margin: 16,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },

  inputAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },

  input: {
    flex: 1,
    marginLeft: 16,
    color: '#334155',
    fontSize: 16,
    fontWeight: '500',
  },

  // Enhanced post container
  postContainer: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f8fafc',
  },

  // Enhanced header row
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 16,
    borderWidth: 2.5,
    borderColor: '#e2e8f0',
  },

  userInfo: {
    flex: 1
  },

  userName: {
    fontWeight: '700',
    color: '#0f172a',
    fontSize: 16,
    marginBottom: 2,
  },

  time: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
  },

  // Enhanced content styling
  content: {
    color: '#334155',
    marginBottom: 16,
    lineHeight: 22,
    fontSize: 15,
    fontWeight: '400',
  },

  // Enhanced images container
  imagesContainer: {
    marginBottom: 16,
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
  },

  postImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
  },

  moreImagesOverlay: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },

  moreText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },

  // Enhanced stats section
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },

  statText: {
    color: '#64748b',
    fontSize: 14,
    fontWeight: '600',
  },

  // Enhanced actions section
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },

  action: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f8fafc',
    minWidth: 80,
    justifyContent: 'center',
  },

  actionText: {
    fontSize: 13,
    color: '#475569',
    marginLeft: 6,
    fontWeight: '600',
  },

  // Enhanced modal styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)'
  },

  modalContent: {
    backgroundColor: '#ffffff',
    padding: 24,
    borderRadius: 20,
    width: '88%',
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    color: '#0f172a',
    textAlign: 'center',
  },

  // Enhanced liker item
  likerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    padding: 8,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
  },

  likerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },

  // Enhanced detail view
  detailContainer: {
    flex: 1,
    backgroundColor: '#000000'
  },

  imageSection: {
    flex: 2,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    backgroundColor: '#000000',
  },

  detailImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain'
  },

  arrowLeft: {
    position: 'absolute',
    left: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 12,
    borderRadius: 20,
    zIndex: 10,
  },

  arrowRight: {
    position: 'absolute',
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 12,
    borderRadius: 20,
    zIndex: 10,
  },

  imageCounter: {
    position: 'absolute',
    bottom: 30,
    backgroundColor: 'rgba(0,0,0,0.7)',
    color: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    fontSize: 14,
    fontWeight: '600',
  },

  // Enhanced comments section
  commentsSection: {
    flex: 3,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    zIndex: 10,
  },

  commentsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },

  commentsContent: {
    flex: 1,
    paddingHorizontal: 20,
  },

  // Enhanced post info
  postInfo: {
    padding: 16,
    backgroundColor: '#f8fafc',
    marginVertical: 10,
    borderRadius: 16,
  },

  postInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },

  // Enhanced comment item
  commentItem: {
    padding: 16,
    marginVertical: 4,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },

  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },

  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
    borderWidth: 1.5,
    borderColor: '#e2e8f0',
  },

  commentImage: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    marginTop: 8,
  },

  // Enhanced add comment section
  addComment: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    backgroundColor: '#ffffff',
  },

  imagePreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    gap: 8,
  },

  previewItem: {
    position: 'relative',
  },

  previewImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },

  removeImage: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#ef4444',
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },

  commentInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },

  commentInput: {
    flex: 1,
    fontSize: 15,
    color: '#334155',
    maxHeight: 80,
    paddingVertical: 8,
  },
});
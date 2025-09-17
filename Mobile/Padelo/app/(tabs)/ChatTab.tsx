import { FontAwesome } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  FlatList,
  Image,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import io, { Socket } from 'socket.io-client';
import { API_CHAT_URL, API_FRIEND_URL, SOCKET_URL } from '../data/API';
import { useAuth } from '../data/AuthContext';

/* -------------------- types (unchanged) -------------------- */
interface Chat {
  id: number;
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: number;
  online?: boolean;
  lastSeen?: string;
  chatRoom?: { id: number };
  chatRoomId?: number;
  firstName?: string;
  lastName?: string;
  nickName?: string;
  profilePicture?: string;
  aiAvatar?: string;
  country?: string;
  aboutMe?: string;
}
interface Message {
  sender: 'me' | 'friend';
  content: string;
  profileImage: string;
  imageUrl: string;
  time: string;
}

/* -------------------- helpers -------------------- */
const getRelativeTime = (dateString: string) => {
  if (!dateString) return 'unknown';
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
};

const ChatItem: React.FC<{
  chat: Chat;
  onSelect: (chat: Chat) => void;
  isSelected: boolean;
}> = ({ chat, onSelect, isSelected }) => (
  <TouchableOpacity
    style={[styles.item, isSelected && styles.itemSelected]}
    onPress={() => onSelect(chat)}
    activeOpacity={0.8}
  >
    <View style={styles.avatarWrap}>
      <Image
        source={{ uri: chat.avatar || 'https://via.placeholder.com/48' }}
        style={styles.avatar}
      />
      {chat.online && <View style={styles.dotOnline} />}
    </View>

    <View style={styles.itemMain}>
      <View style={styles.itemTopRow}>
        <Text style={styles.itemName} numberOfLines={1} allowFontScaling={false}>
          {chat.name}
        </Text>
        <Text style={styles.itemTime} allowFontScaling={false}>
          {chat.time}
        </Text>
      </View>

      <Text
        style={chat.lastMessage ? styles.itemPreview : styles.itemPreviewMuted}
        numberOfLines={1}
        allowFontScaling={false}
      >
        {chat.lastMessage || `Last seen ${getRelativeTime(chat.lastSeen || '')}`}
      </Text>
    </View>

    {chat.unread > 0 && (
      <View style={styles.unread}>
        <Text style={styles.unreadText} allowFontScaling={false}>
          {chat.unread}
        </Text>
      </View>
    )}
  </TouchableOpacity>
);

/* ============================================================
   MAIN
   ============================================================ */
export default function ChatTab() {
  const { token, user } = useAuth();
  const socketRef = useRef<Socket | null>(null);
  const chatRef = useRef<ScrollView>(null);
  const inputRef = useRef<TextInput>(null);

  const [chats, setChats] = useState<Chat[]>([]);
  const [secretBios, setSecretBios] = useState<Chat[]>([]);
  const [activeTab, setActiveTab] = useState<'friends' | 'secretBios'>('friends');

  const [selectedFriend, setSelectedFriend] = useState<Chat | null>(null);
  const [room, setRoom] = useState<number | null>(null);

  const [messages, setMessages] = useState<{ [key: number]: Message[] }>({});
  const [chatInput, setChatInput] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Overlay state + animation
  const [showOverlay, setShowOverlay] = useState(false);
  const slideX = useRef(new Animated.Value(1)).current; // 1 = offscreen, 0 = visible

  const animateOverlay = (visible: boolean) => {
    Animated.timing(slideX, {
      toValue: visible ? 0 : 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished && !visible) setShowOverlay(false);
    });
  };

  const getCurrentContacts = () => (activeTab === 'friends' ? chats : secretBios);

  // auth guard
  if (!user?.user?.id || user.user.id === 0) {
    return (
      <View style={styles.screen}>
        <Text style={styles.mutedCenter} allowFontScaling={false}>
          Loading...
        </Text>
      </View>
    );
  }

  /* -------------------- socket -------------------- */
  useEffect(() => {
    socketRef.current = io(SOCKET_URL, { auth: { token } });

    socketRef.current.on('connect', () => {
      console.log('Socket connected');
    });
    socketRef.current.on('disconnect', () => {
      console.log('Socket disconnected');
    });
    socketRef.current.on('error', (err) => {
      console.error('Socket error:', err);
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, [token]);

  /* -------------------- load friends -------------------- */
  useEffect(() => {
    const loadFriends = async () => {
      try {
        const response = await fetch(`${API_FRIEND_URL}/friends`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const result = await response.json();

        const mappedFriends: Chat[] = (result.data.friends || []).map((f: any) => ({
          id: f.id,
          name: `${f.firstName} ${f.lastName}`,
          avatar: f.profilePicture,
          lastMessage: '',
          time: getRelativeTime(f.lastSeen),
          unread: 0,
          online: f.online,
          lastSeen: f.lastSeen,
          chatRoom: f.chatRoom,
          chatRoomId: f.chatRoomId,
          firstName: f.firstName,
          lastName: f.lastName,
          profilePicture: f.profilePicture,
          country: f.country,
        }));

        const mappedSecretBios: Chat[] = (result.data.matchedSecretBios || []).map((b: any) => ({
          id: b.id,
          name: b.nickName || 'Anonymous',
          avatar: b.aiAvatar || b.profilePicture,
          lastMessage: '',
          time: getRelativeTime(b.lastSeen),
          unread: 0,
          online: b.online,
          lastSeen: b.lastSeen,
          chatRoom: b.chatRoom,
          chatRoomId: b.chatRoomId,
          nickName: b.nickName,
          aiAvatar: b.aiAvatar,
          profilePicture: b.profilePicture,
          country: b.country,
          aboutMe: b.aboutMe,
        }));

        setChats(mappedFriends);
        setSecretBios(mappedSecretBios);
      } catch (e) {
        console.error('Error loading friends:', e);
      }
    };
    loadFriends();
  }, [token]);

  /* -------------------- receive message -------------------- */
  useEffect(() => {
    if (!socketRef.current) return;
    const handleReceiveMessage = (data: any) => {
      if (!data.senderId || data.senderId === 0) return;
      const isMe = data.senderId.toString() === user.user.id.toString();
      const messageRoomId = Number(data.roomId);
      const allContacts = [...chats, ...secretBios];
      const contact = allContacts.find((f) => (f.chatRoom?.id || f.chatRoomId) === messageRoomId);
      if (!contact && !isMe) return;

      const time = new Date().toLocaleTimeString();
      const profileImage = isMe
        ? user.user.profilePicture || 'https://via.placeholder.com/48'
        : contact?.profilePicture || contact?.aiAvatar || 'https://via.placeholder.com/48';

      const newMsg: Message = {
        sender: isMe ? 'me' : 'friend',
        content: data.content,
        profileImage,
        imageUrl: data.imgBase64 ? `data:${data.imgType};base64,${data.imgBase64}` : '',
        time,
      };
      setMessages((prev) => ({ ...prev, [messageRoomId]: [...(prev[messageRoomId] || []), newMsg] }));
    };
    socketRef.current.on('receive_message', handleReceiveMessage);
    return () => {
      socketRef.current?.off('receive_message', handleReceiveMessage);
    };
  }, [user, chats, secretBios]);

  /* -------------------- join/leave room -------------------- */
  const prevRoomRef = useRef<number | null>(null);
  useEffect(() => {
    if (room !== null && room !== prevRoomRef.current) {
      if (prevRoomRef.current !== null) socketRef.current?.emit('leave_room', { room: prevRoomRef.current });
      socketRef.current?.emit('join_room', { roomId: room });
      prevRoomRef.current = room;
    }
  }, [room]);

  /* -------------------- load messages -------------------- */
  useEffect(() => {
    if (room === null || !user.user.id) return;
    const loadMessages = async () => {
      try {
        const url =
          activeTab === 'friends'
            ? `${API_CHAT_URL}/messages?roomId=${room}`
            : `${API_CHAT_URL}/secret-messages?roomId=${room}`;
        const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const result = await response.json();
        const formatted: Message[] = result.data.map((msg: any) => {
          const isMe = String(msg.sender?.id) === String(user.user.id);
          const profileImage = isMe
            ? user.user.profilePicture || 'https://via.placeholder.com/48'
            : selectedFriend?.profilePicture || selectedFriend?.aiAvatar || 'https://via.placeholder.com/48';
          let imageUrl = msg.imageUrl || '';
          if (msg.imgBase64 && msg.imgType) imageUrl = `data:${msg.imgType};base64,${msg.imgBase64}`;
          return {
            sender: isMe ? 'me' : 'friend',
            content: msg.content,
            profileImage,
            imageUrl,
            time: new Date(msg.sentAt).toLocaleTimeString(),
          };
        });
        setMessages((prev) => ({ ...prev, [room]: formatted }));
      } catch { }
    };
    loadMessages();
  }, [room, token, user, selectedFriend, activeTab]);

  useEffect(() => {
    chatRef.current?.scrollToEnd({ animated: true });
  }, [messages, room]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.setNativeProps({ style: { height: 'auto' } });
    }
  }, [chatInput]);

  /* -------------------- interactions -------------------- */
  const handleFriendClick = (contact: Chat) => {
    setSelectedFriend(contact);
    const roomId = contact.chatRoom?.id || contact.chatRoomId || null;
    setRoom(roomId);
    // open overlay
    setShowOverlay(true);
    // start from offscreen and slide in
    slideX.setValue(1);
    animateOverlay(true);
  };

  const closeOverlay = () => {
    animateOverlay(false);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Sorry, we need camera roll permissions to make this work!');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      base64: true,
      quality: 1,
    });
    if (!result.canceled && result.assets) {
      const file = result.assets[0];
      if (file.fileSize && file.fileSize > 5 * 1024 * 1024) {
        alert('Image size should not exceed 5MB.');
        return;
      }
      setSelectedImage(file);
      setImagePreview(file.uri);
    }
  };

  const sendMessage = async () => {
    if (!user.user.id || user.user.id === 0) return alert('Error: Please login again.');
    if (!room || !selectedFriend) return alert('Error: Select a contact first.');
    if (!chatInput.trim() && !selectedImage) return;

    let base64Image = '';
    let imgType = '';
    if (selectedImage) {
      base64Image = selectedImage.base64 || '';
      imgType = (selectedImage as any).mimeType || selectedImage.type || '';
    }
    const msg = {
      senderId: user.user.id,
      receiverId: selectedFriend.id,
      content: chatInput,
      imgBase64: base64Image,
      imgType,
      roomId: room,
      chatType: activeTab === 'friends' ? 'MANUAL' : 'SECRET',
    };
    socketRef.current?.emit('send_message', msg);

    const time = new Date().toLocaleTimeString();
    const profileImage = user.user.profilePicture || 'https://via.placeholder.com/48';
    const newMsg: Message = {
      sender: 'me',
      content: chatInput,
      profileImage,
      imageUrl: base64Image ? `data:${imgType};base64,${base64Image}` : '',
      time,
    };
    setMessages((prev) => ({ ...prev, [room]: [...(prev[room] || []), newMsg] }));
    setChatInput('');
    setSelectedImage(null);
    setImagePreview(null);
  };

  const currentContacts = getCurrentContacts();

  /* -------------------- UI -------------------- */
  return (
    <View style={styles.screen}>
      {/* header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle} allowFontScaling={false}>Messages</Text>
        <View style={styles.tabRow}>
          <TouchableOpacity
            onPress={() => setActiveTab('friends')}
            style={[styles.tabBtn, activeTab === 'friends' ? styles.tabBtnActive : styles.tabBtnIdle]}
          >
            <FontAwesome name="users" size={18} color={activeTab === 'friends' ? '#fff' : '#4b5563'} />
            <Text
              style={[styles.tabText, activeTab === 'friends' && styles.tabTextActive]}
              allowFontScaling={false}
            >
              Friends ({chats.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setActiveTab('secretBios')}
            style={[styles.tabBtn, activeTab === 'secretBios' ? styles.tabBtnActive : styles.tabBtnIdle]}
          >
            <FontAwesome name="user-secret" size={18} color={activeTab === 'secretBios' ? '#fff' : '#4b5563'} />
            <Text
              style={[styles.tabText, activeTab === 'secretBios' && styles.tabTextActive]}
              allowFontScaling={false}
            >
              Secret Bios ({secretBios.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* search */}
      <View style={styles.searchWrap}>
        <FontAwesome name="search" size={16} color="#9ca3af" style={styles.searchIcon} />
        <TextInput
          placeholder="Search conversations..."
          placeholderTextColor="#9ca3af"
          style={styles.searchInput}
          allowFontScaling={false}
        />
      </View>

      {/* list */}
      <FlatList
        contentContainerStyle={styles.listContainer}
        data={currentContacts}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ChatItem chat={item} onSelect={handleFriendClick} isSelected={selectedFriend?.id === item.id} />
        )}
        ListEmptyComponent={
          <Text style={styles.mutedCenter} allowFontScaling={false}>
            No {activeTab === 'friends' ? 'friends' : 'secret bio matches'} available
          </Text>
        }
      />

      {/* CHAT OVERLAY */}
      {showOverlay && (
        <Animated.View
          style={[
            styles.overlay,
            {
              transform: [
                {
                  translateX: slideX.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, 500], // slide in from right
                  }),
                },
              ],
            },
          ]}
        >
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior="padding"
            keyboardVerticalOffset={0}   // adjust for your header height
          >
            {/* overlay header */}
            <View style={styles.chatHeader}>
              <TouchableOpacity onPress={closeOverlay} style={styles.backBtn}>
                <FontAwesome name="chevron-left" size={18} color="#111827" />
              </TouchableOpacity>

              <View style={{ flex: 1 }}>
                <Text style={styles.chatTitle} numberOfLines={1} allowFontScaling={false}>
                  {activeTab === 'friends'
                    ? `${selectedFriend?.firstName || ''} ${selectedFriend?.lastName || ''}`.trim()
                    : selectedFriend?.nickName || 'Anonymous'}
                </Text>
                <Text style={styles.chatSubtitle} allowFontScaling={false}>
                  {selectedFriend?.online
                    ? 'online'
                    : `last seen ${selectedFriend?.lastSeen ? getRelativeTime(selectedFriend.lastSeen) : 'unknown'}`}
                </Text>
              </View>

              <View style={styles.chatActions}>
                <TouchableOpacity style={styles.iconBtn}>
                  <FontAwesome name="video-camera" size={20} color="#4b5563" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconBtn}>
                  <FontAwesome name="phone" size={20} color="#4b5563" />
                </TouchableOpacity>
              </View>
            </View>

            {/* messages */}
            <ScrollView ref={chatRef} style={styles.messages}>
              {(messages[room || -1] || []).map((msg, idx) => {
                const isMe = msg.sender === 'me';
                return (
                  <View
                    key={`${idx}-${msg.time}`}
                    style={[styles.msgRow, isMe ? styles.msgRight : styles.msgLeft]}
                  >
                    {!isMe && <Image source={{ uri: msg.profileImage }} style={styles.msgAvatar} />}
                    <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleFriend]}>
                      {!!msg.content && (
                        <Text style={styles.bubbleText} allowFontScaling={false}>
                          {msg.content}
                        </Text>
                      )}
                      {!!msg.imageUrl && (
                        <Image source={{ uri: msg.imageUrl }} style={styles.msgImage} />
                      )}
                      <Text style={styles.msgTime} allowFontScaling={false}>
                        {msg.time}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </ScrollView>

            {/* image preview */}
            {imagePreview && (
              <View style={styles.previewRow}>
                <Image source={{ uri: imagePreview }} style={styles.previewImage} />
                <TouchableOpacity
                  style={styles.previewRemove}
                  onPress={() => {
                    setSelectedImage(null);
                    setImagePreview(null);
                  }}
                >
                  <FontAwesome name="times" size={18} color="#ffffff" />
                </TouchableOpacity>
              </View>
            )}

            {/* composer */}
            <View style={styles.composer}>
              <TouchableOpacity style={styles.composerIcon} onPress={pickImage}>
                <FontAwesome name="paperclip" size={18} color="#4b5563" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.composerIcon}
                onPress={() => setShowEmojiPicker((v) => !v)}
              >
                <FontAwesome name="smile-o" size={18} color="#4b5563" />
              </TouchableOpacity>
              <TextInput
                ref={inputRef}
                style={styles.input}
                placeholder="Say something..."
                value={chatInput}
                onChangeText={setChatInput}
                multiline
                onSubmitEditing={sendMessage}
                allowFontScaling={false}
              />
              <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
                <FontAwesome name="paper-plane" size={18} color="#ffffff" />
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </Animated.View>
      )}
    </View>
  );
}

/* ============================================================
   STYLES (Facebook-y list + clean overlay)
   ============================================================ */

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },

  header: {
    paddingTop: 44,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#111827', textAlign: 'center' },

  tabRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 8 },
  tabBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20 },
  tabBtnActive: { backgroundColor: '#3b82f6' },
  tabBtnIdle: { backgroundColor: '#f3f4f6' },
  tabText: { marginLeft: 8, fontSize: 14, color: '#4b5563' },
  tabTextActive: { color: '#fff', fontWeight: '600' },

  searchWrap: { margin: 12, position: 'relative' },
  searchIcon: { position: 'absolute', left: 16, top: 12, zIndex: 1 },
  searchInput: {
    width: '100%',
    paddingLeft: 40,
    paddingRight: 16,
    paddingVertical: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 20,
    fontSize: 16,
  },

  listContainer: { paddingBottom: 24 },

  item: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  itemSelected: { backgroundColor: '#f3f4f6' },
  avatarWrap: { width: 48, height: 48, borderRadius: 24, marginRight: 12, position: 'relative' },
  avatar: { width: 48, height: 48, borderRadius: 24 },
  dotOnline: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#22c55e',
    borderWidth: 2,
    borderColor: '#fff',
  },
  itemMain: { flex: 1, minWidth: 0 },
  itemTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemName: { fontWeight: '600', color: '#111827', fontSize: 16, flexShrink: 1 },
  itemTime: { fontSize: 12, color: '#6b7280', marginLeft: 8 },
  itemPreview: { fontSize: 14, color: '#4b5563', marginTop: 2 },
  itemPreviewMuted: { fontSize: 14, color: '#9ca3af', marginTop: 2 },
  unread: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  unreadText: { fontSize: 12, color: '#fff', fontWeight: '600' },

  // Overlay
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#fff',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },

  chatHeader: {
    paddingTop: 44,
    paddingBottom: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#fff',
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
  },
  chatTitle: { fontSize: 17, fontWeight: '700', color: '#111827' },
  chatSubtitle: { fontSize: 12, color: '#6b7280' },
  chatActions: { flexDirection: 'row', gap: 12 },

  messages: { flex: 1, paddingHorizontal: 12, paddingTop: 8 },

  msgRow: { flexDirection: 'row', marginVertical: 6, paddingHorizontal: 4, alignItems: 'flex-end' },
  msgLeft: { justifyContent: 'flex-start' },
  msgRight: { justifyContent: 'flex-end' },
  msgAvatar: { width: 28, height: 28, borderRadius: 14, marginRight: 8 },
  bubble: { maxWidth: '76%', borderRadius: 14, paddingVertical: 8, paddingHorizontal: 10 },
  bubbleFriend: { backgroundColor: '#e5e7eb' },
  bubbleMe: { backgroundColor: '#7cadfdff' },
  bubbleText: { fontSize: 16, color: '#111827' },
  msgImage: { width: 220, height: 220, borderRadius: 10, marginTop: 6 },
  msgTime: { fontSize: 11, color: '#6b7280', marginTop: 4 },

  previewRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, marginBottom: 6 },
  previewImage: { width: 96, height: 96, borderRadius: 10 },
  previewRemove: {
    backgroundColor: '#ef4444',
    borderRadius: 18,
    padding: 8,
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  iconBtn: {
    padding: 8,
    borderRadius: 24,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },

  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    margin: 10,
    backgroundColor: '#f3f4f6',
    borderRadius: 22,
  },
  composerIcon: { padding: 8 },
  input: { flex: 1, fontSize: 16, padding: 6, maxHeight: 110 },
  sendBtn: { backgroundColor: '#3b82f6', borderRadius: 18, padding: 10 },

  mutedCenter: { textAlign: 'center', padding: 16, color: '#6b7280', fontSize: 16 },
});

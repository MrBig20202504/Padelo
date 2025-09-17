import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaPaperPlane, FaPhoneAlt, FaVideo, FaCamera,
  FaPaperclip, FaMapMarkerAlt, FaUserPlus,
  FaFlag, FaFlickr, FaPlus, FaUsers, FaUserSecret
} from "react-icons/fa";
import { Popover, OverlayTrigger, Overlay } from "react-bootstrap";
import io from "socket.io-client";
import "../css/Chat.css";
import { SOCKET_URL, API_FRIEND_URL, API_CHAT_URL } from "../Data/API";
import { useAuth } from '../Data/AuthContext';
import emojis from '../Data/Emojis';

const Chat = () => {
  const navigate = useNavigate();
  const socketRef = useRef(null);
  const { token, user } = useAuth();
  const [emojiSearch, setEmojiSearch] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState({});
  const [showEmojiPopover, setShowEmojiPopover] = useState(false);
  const emojiTriggerRef = useRef(null);
  const chatRef = useRef(null);
  const inputRef = useRef(null);
 
  // Separate state for friends and secret bios
  const [friends, setFriends] = useState([]);
  const [secretBios, setSecretBios] = useState([]);
  const [activeTab, setActiveTab] = useState('friends'); // 'friends' or 'secretBios'
 
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(user.id);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const prevRoomRef = useRef(null);

  // Get current active contacts based on selected tab
  const getCurrentContacts = () => {
    return activeTab === 'friends' ? friends : secretBios;
  };

  useEffect(() => {
    socketRef.current = io.connect(SOCKET_URL, { auth: { token } });
    socketRef.current.on('connect', () => { });
    socketRef.current.on('disconnect', () => { });
    socketRef.current.on('error', (err) => { });
    return () => {
      socketRef.current.disconnect();
    };
  }, [token]);

  useEffect(() => {
    const loadFriends = async () => {
      try {
        const response = await fetch(`${API_FRIEND_URL}/friends`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const result = await response.json();
       
        // Separate friends and secret bios
        setFriends(result.data.friends || []);
        setSecretBios(result.data.matchedSecretBios || []);
       
        console.log("Friends:", result.data.friends);
        console.log("Secret Bios:", result.data.matchedSecretBios);
       
        // Set initial selected friend based on active tab
        const initialContacts = activeTab === 'friends' ? result.data.friends : result.data.matchedSecretBios;
        if (initialContacts && initialContacts.length > 0) {
          setSelectedFriend(initialContacts[0]);
        }
      } catch (error) {
        console.error("Error loading friends:", error);
      }
    };
    loadFriends();
  }, [token]);

  // Handle tab switching
  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    const newContacts = tab === 'friends' ? friends : secretBios;
   
    // Reset selected friend when switching tabs
    if (newContacts.length > 0) {
      setSelectedFriend(newContacts[0]);
      setRoom(newContacts[0].chatRoom?.id || newContacts[0].chatRoomId);
    } else {
      setSelectedFriend(null);
      setRoom(null);
    }
  };

  useEffect(() => {
    if (!socketRef.current) return;
    const handleReceiveMessage = (data) => {
      const isMe = data.senderId.toString() === currentUserId.toString();
      const messageRoomId = Number(data.roomId);
     
      // Check in both friends and secret bios
      const allContacts = [...friends, ...secretBios];
      const contact = allContacts.find(f => (f.chatRoom?.id || f.chatRoomId) === messageRoomId);
     
      if (!contact && !isMe) {
        return;
      }
     
      const time = new Date().toLocaleTimeString();
      const profileImage = isMe ? user.profilePicture || "images/resources/userlist-1.jpg" :
        contact?.profilePicture || contact?.aiAvatar || "images/resources/userlist-1.jpg";
      const newMsg = {
        sender: isMe ? "me" : "friend",
        content: data.content,
        profileImage,
        imageUrl: data.imgBase64 ? `data:${data.imgType};base64,${data.imgBase64}` : "",
        time
      };
      setMessages((prev) => {
        const updatedMessages = {
          ...prev,
          [messageRoomId]: [...(prev[messageRoomId] || []), newMsg]
        };
        return updatedMessages;
      });
    };
    socketRef.current.on("receive_message", handleReceiveMessage);
    return () => {
      socketRef.current.off("receive_message", handleReceiveMessage);
    };
  }, [user, friends, secretBios, room, currentUserId]);

  useEffect(() => {
    const currentContacts = getCurrentContacts();
    if (currentContacts.length > 0 && !selectedFriend) {
      const firstRoom = currentContacts[0].chatRoom?.id || currentContacts[0].chatRoomId;
      setRoom(firstRoom);
      setSelectedFriend(currentContacts[0]);
    }
  }, [friends, secretBios, activeTab]);

  useEffect(() => {
    if (socketRef.current && room !== null && room !== prevRoomRef.current) {
      if (prevRoomRef.current !== null) {
        socketRef.current.emit("leave_room", { room: prevRoomRef.current });
      }
      socketRef.current.emit("join_room", { roomId: room });
      prevRoomRef.current = room;
    }
  }, [room]);

  useEffect(() => {
    if (room !== null) {
      const loadMessages = async () => {
        try {
          let url = `${API_CHAT_URL}/messages?roomId=${room}`;
          if (activeTab === 'secretBios') {
            url = `${API_CHAT_URL}/secret-messages?roomId=${room}`;
          }
          const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const result = await response.json();
          const formattedMessages = result.data.map((msg) => {
            const isMe = String(msg.sender?.id) === String(currentUserId);
            const profileImage = isMe ? user.profilePicture || "images/resources/userlist-1.jpg" :
              selectedFriend?.profilePicture || selectedFriend?.aiAvatar || "images/resources/userlist-1.jpg";
            let imageUrl = msg.imageUrl || "";
            if (msg.imgBase64 && msg.imgType) {
              imageUrl = `data:${msg.imgType};base64,${msg.imgBase64}`;
            }
            return {
              sender: isMe ? "me" : "friend",
              content: msg.content,
              profileImage,
              imageUrl,
              time: new Date(msg.sentAt).toLocaleTimeString()
            };
          });
          setMessages((prev) => {
            const updated = { ...prev, [room]: formattedMessages };
            return updated;
          });
        } catch (error) {
          console.error("Error loading messages:", error);
        }
      };
      loadMessages();
    }
  }, [room, token, currentUserId, user, selectedFriend, activeTab]);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, room]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${inputRef.current.scrollHeight}px`;
    }
  }, [chatInput]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiTriggerRef.current && !emojiTriggerRef.current.contains(event.target)) {
        setShowEmojiPopover(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleFriendClick = (contact) => {
    setSelectedFriend(contact);
    const roomId = contact.chatRoom?.id || contact.chatRoomId;
    setRoom(roomId);
  };

  const handleEmojiClick = (emoji) => {
    setChatInput((prev) => prev + emoji);
    setShowEmojiPopover(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleImageChange(file);
    }
  };

  const handleDragOver = (e) => e.preventDefault();

  const handleImageChange = (file) => {
    if (!file || !file.type.match(/^image\/(jpeg|png|gif|webp)$/)) {
      alert("Only image files (jpg, png, gif, webp) are allowed.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size should not exceed 5MB.");
      return;
    }
    setSelectedImage(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const sendMessage = async () => {
    if ((chatInput.trim() || selectedImage) && room !== null && selectedFriend) {
      let base64Image = "";
      let imgType = "";
      if (selectedImage) {
        const file = selectedImage;
        imgType = file.type;
        base64Image = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64 = reader.result.split(',')[1];
            resolve(base64);
          };
          reader.readAsDataURL(file);
        });
      }
      const msg = {
        senderId: currentUserId,
        receiverId: selectedFriend?.id || selectedFriend?.userId,
        content: chatInput,
        imgBase64: base64Image,
        imgType: imgType,
        roomId: room,
        chatType: activeTab === 'friends' ? 'MANUAL' : 'SECRET'
      };
      socketRef.current.emit("send_message", msg);
      const time = new Date().toLocaleTimeString();
      const profileImage = user.profilePicture || "images/resources/userlist-1.jpg";
      const newMsg = {
        sender: "me",
        content: chatInput,
        profileImage,
        imageUrl: base64Image ? `data:${imgType};base64,${base64Image}` : "",
        time
      };
      setMessages((prev) => {
        const updated = {
          ...prev,
          [room]: [...(prev[room] || []), newMsg]
        };
        return updated;
      });
      setChatInput("");
      setSelectedImage(null);
      setImagePreview(null);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (e.altKey) {
        setChatInput((prev) => prev + '\n');
      } else {
        e.preventDefault();
        sendMessage();
      }
    }
  };

  const renderOptionsPopover = (
    <Popover className="ch-popover">
      <Popover.Body>
        <div className="ch-options-menu">
          <a href="#" title=""><FaCamera /> Photo Camera</a>
          <a href="#" title="" onClick={() => document.getElementById('imageUpload').click()}><FaPaperclip /> Attach Photo</a>
          <input type="file" id="imageUpload" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleImageChange(e.target.files[0])} />
          <a href="#" title=""><FaVideo /> Video Library</a>
          <a href="#" title=""><FaMapMarkerAlt /> Share Location</a>
          <a href="#" title=""><FaUserPlus /> Share Contact</a>
        </div>
      </Popover.Body>
    </Popover>
  );

  const renderSmilesPopover = (
    <Popover className="ch-popover">
      <Popover.Body>
        <div className="ch-emoji-container">
          <input
            type="text"
            placeholder="Search emojis (e.g., bored, angry)"
            value={emojiSearch}
            onChange={(e) => setEmojiSearch(e.target.value)}
            className="ch-emoji-search"
          />
          <div className="ch-emoji-grid">
            {emojis.filter((emo) =>
              emo.name.toLowerCase().includes(emojiSearch.toLowerCase())
            ).map((emo, index) => (
              <span
                key={index}
                onClick={() => handleEmojiClick(emo.emoji)}
                style={{ cursor: "pointer", fontSize: "24px" }}
              >
                {emo.emoji}
              </span>
            ))}
          </div>
        </div>
      </Popover.Body>
    </Popover>
  );

  const currentContacts = getCurrentContacts();

  return (
    <section>
      <div className="gap">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div id="page-contents" className="row ch-merged20">
                <div className="col-lg-8">
                  <div className="ch-main-wraper">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h3 className="ch-main-title">Messages</h3>
                     
                      {/* Tab Toggle Buttons */}
                      <div className="btn-group" role="group">
                        <button
                          type="button"
                          className={`btn ${activeTab === 'friends' ? 'btn-primary' : 'btn-outline-primary'} d-flex align-items-center gap-2`}
                          onClick={() => handleTabSwitch('friends')}
                        >
                          <FaUsers />
                          Friends ({friends.length})
                        </button>
                        <button
                          type="button"
                          className={`btn ${activeTab === 'secretBios' ? 'btn-success' : 'btn-outline-success'} d-flex align-items-center gap-2`}
                          onClick={() => handleTabSwitch('secretBios')}
                        >
                          <FaUserSecret />
                          Secret Bios ({secretBios.length})
                        </button>
                      </div>
                    </div>
                   
                    <div className="ch-message-box">
                      <div className="ch-message-header">
                        {currentContacts.length > 0 ? (
                          currentContacts.map((contact) => (
                            <div
                              key={contact.id}
                              className={`ch-useravatar ${selectedFriend?.id === contact.id ? 'ch-active' : ''}`}
                              onClick={() => handleFriendClick(contact)}
                            >
                              <img
                                loading="lazy"
                                src={contact.profilePicture || contact.aiAvatar || "images/resources/userlist-1.jpg"}
                                alt=""
                              />
                              <span>
                                {activeTab === 'friends'
                                  ? contact.firstName
                                  : (contact.nickName || contact.firstName || 'Anonymous')
                                }
                              </span>
                              <div className={`ch-status ${contact.online ? 'ch-online' : 'ch-offline'}`}></div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center p-3">
                            <p>No {activeTab === 'friends' ? 'friends' : 'secret bio matches'} available</p>
                          </div>
                        )}
                      </div>
                     
                      {selectedFriend && (
                        <div className="ch-message-content">
                          <div className="ch-chat-header">
                            <div className={`ch-status ${selectedFriend?.online ? 'ch-online' : 'ch-offline'}`}></div>
                            <h6>{selectedFriend?.online ? 'online' : `last seen on ${selectedFriend?.lastSeen ? new Date(selectedFriend.lastSeen).toLocaleString() : 'unknown'}`}</h6>
                            <div className="ch-corss">
                              <span className="ch-report"><FaFlag /></span>
                              <span className="ch-options"><FaFlickr /></span>
                            </div>
                          </div>
                          <div className="ch-chat-content">
                            <ul className="ch-chatting-area" ref={chatRef}>
                              {(messages[room] || []).map((msg, index) => (
                                <li key={index} className={msg.sender === "me" ? "ch-me" : "ch-friend"}>
                                  <figure><img loading="lazy" src={msg.profileImage} alt="" /></figure>
                                  <div className="ch-message-wrapper">
                                    {msg.content && (
                                      <p className={msg.imageUrl ? "ch-message-with-image" : ""}>
                                        {msg.content}
                                      </p>
                                    )}
                                    {msg.imageUrl && (
                                      <img loading="lazy"
                                        src={msg.imageUrl}
                                        alt="attached"
                                        className="ch-message-image"
                                      />
                                    )}
                                    <span>{msg.time}</span>
                                  </div>
                                </li>
                              ))}
                            </ul>
                            {imagePreview && (
                              <div className="ch-image-preview">
                                <img loading="lazy" src={imagePreview} alt="preview" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedImage(null);
                                    setImagePreview(null);
                                  }}
                                  aria-label="Remove image"
                                />
                              </div>
                            )}
                           
                            <div className="ch-message-text-container">
                              <OverlayTrigger trigger="click" placement="top" overlay={renderOptionsPopover}>
                                <div className="ch-more-attachments">
                                  <FaPlus />
                                </div>
                              </OverlayTrigger>
                              <form onSubmit={handleSendMessage}>
                                <span
                                  className="ch-emojie"
                                  ref={emojiTriggerRef}
                                  onClick={() => setShowEmojiPopover(!showEmojiPopover)}
                                >
                                  <img loading="lazy" src="images/smiles/happy.png" alt="" />
                                </span>
                                {showEmojiPopover && (
                                  <Overlay
                                    show={showEmojiPopover}
                                    target={emojiTriggerRef.current}
                                    placement="top"
                                    container={emojiTriggerRef.current}
                                    containerPadding={20}
                                  >
                                    {renderSmilesPopover}
                                  </Overlay>
                                )}
                                <textarea
                                  ref={inputRef}
                                  rows="1"
                                  placeholder="say something..."
                                  value={chatInput}
                                  onChange={(e) => setChatInput(e.target.value)}
                                  onKeyDown={handleKeyDown}
                                  onDrop={handleDrop}
                                  onDragOver={handleDragOver}
                                  style={{ overflowY: "hidden", resize: "none" }}
                                ></textarea>
                                <button type="submit" title="send"><FaPaperPlane /></button>
                              </form>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="col-lg-4">
                  {selectedFriend && (
                    <div className="ch-profile-short">
                      <div className="ch-chating-head">
                        <div className="ch-s-left">
                          <h5>
                            {activeTab === 'friends'
                              ? `${selectedFriend?.firstName} ${selectedFriend?.lastName}`
                              : (selectedFriend?.nickName || 'Anonymous')
                            }
                          </h5>
                          <p>{selectedFriend?.country || 'N/A'}</p>
                        </div>
                        <div className="ch-s-right">
                          <span title="Call Video"><FaVideo size={24} /></span>
                          <span title="Call Audio"><FaPhoneAlt size={24} /></span>
                        </div>
                      </div>
                      <div className="ch-short-intro">
                        <figure>
                          <img
                            loading="lazy"
                            src={selectedFriend?.profilePicture || selectedFriend?.aiAvatar || "images/resources/userlist-1.jpg"}
                            alt=""
                          />
                        </figure>
                        <ul>
                          <li>
                            <span>Display Name</span>
                            <p>
                              {activeTab === 'friends'
                                ? selectedFriend?.firstName
                                : (selectedFriend?.nickName || 'Anonymous')
                              }
                            </p>
                          </li>
                          <li>
                            <span>Local time</span>
                            <p>{selectedFriend?.lastSeen ? new Date(selectedFriend.lastSeen).toLocaleTimeString() : 'N/A'}</p>
                          </li>
                          {activeTab === 'secretBios' && selectedFriend?.aboutMe && (
                            <li>
                              <span>About</span>
                              <p>{selectedFriend.aboutMe}</p>
                            </li>
                          )}
                        </ul>
                        {activeTab === 'friends' && (
                          <a
                            className="ch-button ch-primary ch-circle"
                            onClick={() => selectedFriend && navigate(`/profile/${selectedFriend.id}`)}
                            title=""
                          >
                            view Profile
                          </a>
                        )}
                        <a className="ch-button ch-primary ch-circle ch-danger" href="#" title="">Block Chat</a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Chat;
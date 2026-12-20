import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Check,
  CheckCheck,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  Phone,
  Search,
  Send,
  Square,
  Trash2,
  Video,
} from 'lucide-react'
import UserAvatar from './UserAvatar.jsx'
import { formatClock } from '../../utils/formatters.js'

const REACTION_EMOJIS = ['❤️', '😂', '😍', '👍', '🔥']

export default function MessagesView({
  currentUserId,
  people = [],
  onlineUsers = [],
  selectedChat,
  messages = [],
  messageReactions = [],
  messageInput = '',
  sendingMessage = false,
  sendingImage = false,
  sendingVoice = false,
  isRecording = false,
  isOtherTyping = false,
  callStatus = 'idle',
  onSelectChat,
  onClearChat,
  onMessageInputChange,
  onSendMessage,
  onSendImage,
  onStartVoice,
  onStopVoice,
  onDeleteMessage,
  onReact,
  onStartCall,
  onPreviewImage,
  onOpenProfile,
}) {
  const [filterText, setFilterText] = useState('')
  const [activeReactId, setActiveReactId] = useState(null)
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages.length, isOtherTyping, selectedChat?.id])

  const filteredPeople = useMemo(() => {
    const q = filterText.trim().toLowerCase()
    if (!q) return people
    return people.filter((p) => `${p.full_name || ''} ${p.username || ''}`.toLowerCase().includes(q))
  }, [people, filterText])

  return (
    <motion.section
      className={`glass-panel messages-page ${selectedChat ? 'has-chat' : ''}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.26 }}
    >
      <aside className="chat-sidebar">
        <div className="chat-sidebar-head">
          <h3>
            <MessageSquare size={18} style={{ color: 'var(--accent-cyan)' }} />
            Messages
          </h3>
          <div className="search-wrap" style={{ width: '100%' }}>
            <span className="search-icon"><Search size={14} /></span>
            <input
              className="search-input"
              style={{ height: 36 }}
              placeholder="Find someone…"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
            />
          </div>
        </div>

        <div className="chat-people-list">
          {filteredPeople.length === 0 ? (
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>
              No people found.
            </p>
          ) : (
            filteredPeople.map((person) => {
              const isOnline = onlineUsers.includes(person.id)
              const isActive = selectedChat?.id === person.id
              return (
                <button
                  key={person.id}
                  type="button"
                  className={`chat-person-btn ${isActive ? 'active' : ''}`}
                  onClick={() => onSelectChat(person)}
                >
                  <UserAvatar
                    src={person.avatar_url}
                    name={person.full_name || person.username}
                    size={42}
                    online={isOnline}
                    showPresence
                  />
                  <span className="chat-person-meta">
                    <strong>{person.full_name || person.username || 'Member'}</strong>
                    <small className={isOnline ? 'online' : ''}>
                      {isOnline ? 'Active now' : `@${person.username || 'friend'}`}
                    </small>
                  </span>
                </button>
              )
            })
          )}
        </div>
      </aside>

      <div className="chat-thread">
        {selectedChat ? (
          <>
            <header className="chat-thread-head">
              <button
                type="button"
                className="btn-icon chat-back-btn"
                onClick={onClearChat}
                aria-label="Back to conversations"
              >
                <ArrowLeft size={18} />
              </button>

              <button
                type="button"
                className="chat-peer"
                style={{ textAlign: 'left' }}
                onClick={() => onOpenProfile?.(selectedChat.id)}
              >
                <UserAvatar
                  src={selectedChat.avatar_url}
                  name={selectedChat.full_name || selectedChat.username}
                  size={40}
                  online={onlineUsers.includes(selectedChat.id)}
                  showPresence
                />
                <div className="chat-peer-meta">
                  <strong>{selectedChat.full_name || selectedChat.username}</strong>
                  <small className={onlineUsers.includes(selectedChat.id) ? 'online' : ''}>
                    {onlineUsers.includes(selectedChat.id) ? 'Online now' : `@${selectedChat.username}`}
                  </small>
                </div>
              </button>

              <div className="chat-call-actions">
                <button
                  type="button"
                  className="btn-icon"
                  disabled={callStatus !== 'idle'}
                  onClick={() => onStartCall('audio')}
                  title="Audio call"
                  aria-label="Start audio call"
                >
                  <Phone size={17} />
                </button>
                <button
                  type="button"
                  className="btn-icon"
                  disabled={callStatus !== 'idle'}
                  onClick={() => onStartCall('video')}
                  title="Video call"
                  aria-label="Start video call"
                >
                  <Video size={17} />
                </button>
              </div>
            </header>

            <div className="chat-messages-area">
              {messages.length === 0 ? (
                <div className="chat-empty-state">
                  <div className="empty-state-card" style={{ borderStyle: 'solid' }}>
                    <UserAvatar
                      src={selectedChat.avatar_url}
                      name={selectedChat.full_name || selectedChat.username}
                      size={64}
                      online={onlineUsers.includes(selectedChat.id)}
                      showPresence
                    />
                    <h3>Say hello to {selectedChat.full_name || selectedChat.username}</h3>
                    <p>Send a text, photo, or voice note to start the conversation.</p>
                  </div>
                </div>
              ) : (
                messages.map((message) => {
                  const isMine = message.sender_id === currentUserId
                  const msgReacts = messageReactions.filter((r) => r.message_id === message.id)
                  const groupedReacts = REACTION_EMOJIS.map((emoji) => {
                    const list = msgReacts.filter((r) => r.emoji === emoji)
                    return {
                      emoji,
                      count: list.length,
                      mine: list.some((r) => r.user_id === currentUserId),
                    }
                  }).filter((item) => item.count > 0)

                  return (
                    <div
                      key={message.id}
                      className={`msg-row ${isMine ? 'sent' : 'received'} ${activeReactId === message.id ? 'show-reactions' : ''}`}
                      onClick={() => setActiveReactId((cur) => (cur === message.id ? null : message.id))}
                    >
                      <div className="msg-bubble">
                        {message.message_type === 'image' ? (
                          <img
                            className="msg-image"
                            src={message.content}
                            alt="Shared attachment"
                            onClick={(e) => {
                              e.stopPropagation()
                              onPreviewImage(message.content)
                            }}
                          />
                        ) : message.message_type === 'voice' ? (
                          <audio className="msg-audio" src={message.content} controls />
                        ) : (
                          <span>{message.content}</span>
                        )}
                      </div>

                      {groupedReacts.length > 0 && (
                        <div className="msg-reactions-row">
                          {groupedReacts.map(({ emoji, count, mine }) => (
                            <button
                              key={emoji}
                              type="button"
                              className={`msg-reaction-pill ${mine ? 'mine' : ''}`}
                              onClick={(e) => {
                                e.stopPropagation()
                                onReact(message.id, emoji)
                              }}
                            >
                              {emoji} {count > 1 ? count : ''}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="msg-react-picker" onClick={(e) => e.stopPropagation()}>
                        {REACTION_EMOJIS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => {
                              onReact(message.id, emoji)
                              setActiveReactId(null)
                            }}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>

                      <div className="msg-meta-bar">
                        <span>{formatClock(message.created_at)}</span>
                        {isMine && (
                          <span className={message.is_read ? 'seen' : ''} title={message.is_read ? 'Read' : 'Sent'}>
                            {message.is_read ? <CheckCheck size={13} /> : <Check size={13} />}
                          </span>
                        )}
                        {isMine && (
                          <button
                            type="button"
                            className="msg-unsend-btn"
                            onClick={(e) => {
                              e.stopPropagation()
                              onDeleteMessage(message.id)
                            }}
                            title="Unsend message"
                          >
                            <Trash2 size={11} style={{ verticalAlign: -1, marginRight: 2 }} />
                            Unsend
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
              <div ref={endRef} />
            </div>

            {isOtherTyping && (
              <div className="typing-pill">
                <span className="typing-dots"><i /><i /><i /></span>
                <span>{selectedChat.full_name || selectedChat.username} is typing</span>
              </div>
            )}

            <div className="chat-composer">
              <button
                type="button"
                className={`btn-icon voice-btn ${isRecording ? 'recording' : ''}`}
                onClick={isRecording ? onStopVoice : onStartVoice}
                disabled={sendingVoice}
                title={isRecording ? 'Stop recording' : 'Record voice message'}
                aria-label={isRecording ? 'Stop recording' : 'Record voice message'}
              >
                {isRecording ? <Square size={15} fill="currentColor" /> : <Mic size={17} />}
              </button>

              <label
                className="btn-icon"
                htmlFor="chat-image-upload"
                title={sendingImage ? 'Uploading image…' : 'Send photo'}
                style={{ cursor: 'pointer' }}
              >
                <ImageIcon size={17} />
              </label>
              <input
                id="chat-image-upload"
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) onSendImage(file)
                  e.target.value = ''
                }}
              />

              <input
                className="chat-composer-input"
                value={messageInput}
                placeholder="Write a message…"
                onChange={(e) => onMessageInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    onSendMessage()
                  }
                }}
              />

              <button
                type="button"
                className="btn-primary"
                style={{ height: 42, width: 42, padding: 0, borderRadius: '50%' }}
                disabled={sendingMessage || !messageInput.trim()}
                onClick={onSendMessage}
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            </div>
          </>
        ) : (
          <div className="chat-empty-state">
            <div className="empty-state-card">
              <div className="empty-state-icon"><MessageSquare size={26} /></div>
              <h3>Your Conversations</h3>
              <p>Select someone from the list to send real-time messages, photos, voice notes, or start a call.</p>
            </div>
          </div>
        )}
      </div>
    </motion.section>
  )
}

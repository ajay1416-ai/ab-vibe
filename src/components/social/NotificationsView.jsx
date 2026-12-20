import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, CheckCheck, Heart, MessageCircle, UserPlus } from 'lucide-react'
import UserAvatar from './UserAvatar.jsx'
import { timeAgo } from '../../utils/formatters.js'

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'like', label: 'Likes' },
  { id: 'comment', label: 'Comments' },
  { id: 'follow', label: 'Follows' },
]

export default function NotificationsView({
  notifications = [],
  unreadCount = 0,
  onMarkRead,
  onMarkAllRead,
  onOpenProfile,
}) {
  const [category, setCategory] = useState('all')

  const filtered = useMemo(() => {
    if (category === 'all') return notifications
    return notifications.filter((item) => item.type === category)
  }, [notifications, category])

  return (
    <motion.section
      className="notifications-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.26 }}
    >
      <div className="notif-header">
        <div>
          <h2>Notifications</h2>
          <p>{unreadCount} unread {unreadCount === 1 ? 'update' : 'updates'}</p>
        </div>

        {unreadCount > 0 && (
          <button type="button" className="btn-secondary" onClick={onMarkAllRead}>
            <CheckCheck size={15} /> Mark all read
          </button>
        )}
      </div>

      <div className="filter-pills">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`filter-pill ${category === tab.id ? 'active' : ''}`}
            onClick={() => setCategory(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-state-icon"><Bell size={24} /></div>
          <h3>All caught up</h3>
          <p>When someone likes, comments, or follows you, it will light up here in real time.</p>
        </div>
      ) : (
        <div className="notif-list">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`notif-card ${item.is_read ? '' : 'unread'}`}
              onClick={() => {
                if (!item.is_read) onMarkRead(item.id)
                if (item.actor_id) onOpenProfile?.(item.actor_id)
              }}
            >
              <span className="user-avatar-wrap" style={{ width: 44, height: 44 }}>
                <UserAvatar src={item.actorAvatar} name={item.actorName} size={44} />
                <span className={`notif-type-badge ${item.type}`}>
                  {item.type === 'like' && <Heart size={10} fill="currentColor" />}
                  {item.type === 'comment' && <MessageCircle size={10} fill="currentColor" />}
                  {item.type === 'follow' && <UserPlus size={10} />}
                </span>
              </span>

              <span className="notif-body">
                <strong>{item.actorName}</strong>
                {item.type === 'follow' && ' started following you.'}
                {item.type === 'like' && ' liked your post.'}
                {item.type === 'comment' && ' commented on your post.'}
                <small>{timeAgo(item.created_at)}</small>
              </span>

              {!item.is_read && <span className="notif-unread-dot" aria-label="Unread" />}
            </button>
          ))}
        </div>
      )}
    </motion.section>
  )
}

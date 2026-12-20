import { memo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Heart,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Send,
  Share2,
  Trash2,
  CornerDownRight,
} from 'lucide-react'
import TiltCard from '../ui/TiltCard.jsx'
import AnimatedNumber from '../../ai/AnimatedNumber.jsx'
import UserAvatar from './UserAvatar.jsx'
import { timeAgo } from '../../utils/formatters.js'

function PostCard({
  post,
  currentUserId,
  isLiked,
  isOnline = false,
  isCommentsOpen = false,
  postComments = [],
  commentInput = '',
  replyingTo = null,
  onLike,
  onToggleComments,
  onCommentInputChange,
  onAddComment,
  onDeleteComment,
  onSetReplyingTo,
  onShare,
  onDeletePost,
  onOpenProfile,
  onPreviewImage,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [heartFlash, setHeartFlash] = useState(false)

  const isOwn = currentUserId && post.user_id === currentUserId
  const topComments = postComments.filter((c) => !c.parent_id)

  const handleDoubleClick = (event) => {
    setHeartFlash(true)
    setTimeout(() => setHeartFlash(false), 750)
    if (!isLiked) onLike(event, post.id)
  }

  return (
    <TiltCard as="article" className="glass-panel post-card" id={`post-${post.id}`} maxTilt={2.2}>
      <div className="post-header">
        <button
          type="button"
          className="post-author-btn"
          onClick={() => onOpenProfile?.(post.user_id)}
        >
          <UserAvatar
            src={post.avatar_url}
            name={post.name}
            size={44}
            online={isOnline}
            showPresence={isOnline}
          />
          <div className="post-author-meta">
            <strong>{post.name}</strong>
            <small>
              <span>@{post.user}</span>
              <span>·</span>
              <span>{timeAgo(post.created_at)}</span>
              {post.location && (
                <>
                  <span>·</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: 'var(--accent-cyan)' }}>
                    <MapPin size={11} />
                    {post.location}
                  </span>
                </>
              )}
            </small>
          </div>
        </button>

        <div className="post-menu-wrap">
          <button
            type="button"
            className="btn-icon"
            aria-label="Post options"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <MoreHorizontal size={18} />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                className="post-dropdown"
                initial={{ opacity: 0, scale: 0.94, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -6 }}
                transition={{ duration: 0.16 }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    onShare?.(post)
                  }}
                >
                  <Share2 size={14} /> Share post
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    onOpenProfile?.(post.user_id)
                  }}
                >
                  <MessageCircle size={14} /> View profile
                </button>
                {isOwn && onDeletePost && (
                  <button
                    type="button"
                    className="danger"
                    onClick={() => {
                      setMenuOpen(false)
                      onDeletePost(post.id)
                    }}
                  >
                    <Trash2 size={14} /> Delete post
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {post.caption && <p className="post-caption">{post.caption}</p>}

      {post.image && (
        <div className="post-media-frame">
          {post.media_type === 'video' ? (
            <video src={post.image} controls playsInline preload="metadata" />
          ) : (
            <img
              src={post.image}
              alt={post.caption || 'Shared moment'}
              loading="lazy"
              onDoubleClick={handleDoubleClick}
              onClick={() => onPreviewImage?.(post.image)}
            />
          )}

          <AnimatePresence>
            {heartFlash && (
              <motion.div
                className="double-tap-heart"
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: 1.15, opacity: 1 }}
                exit={{ scale: 1.5, opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <Heart size={84} fill="#f43f8e" stroke="#fff" strokeWidth={1.5} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      <div className="post-stats-row">
        <span>
          <Heart size={13} fill={isLiked ? '#f43f8e' : 'none'} color={isLiked ? '#f43f8e' : 'currentColor'} />
          <AnimatedNumber value={post.likes} /> likes
        </span>
        <span>
          <MessageCircle size={13} />
          <AnimatedNumber value={post.comments} /> comments
        </span>
      </div>

      <div className="post-actions-bar">
        <button
          type="button"
          className={`post-action-btn ${isLiked ? 'is-liked' : ''}`}
          onClick={(e) => onLike(e, post.id)}
        >
          <Heart size={17} fill={isLiked ? 'currentColor' : 'none'} />
          <span>{isLiked ? 'Liked' : 'Like'}</span>
        </button>

        <button
          type="button"
          className="post-action-btn"
          onClick={() => onToggleComments(post.id)}
        >
          <MessageCircle size={17} />
          <span>Comment</span>
        </button>

        <button
          type="button"
          className="post-action-btn"
          onClick={() => onShare?.(post)}
        >
          <Share2 size={17} />
          <span>Share</span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {isCommentsOpen && (
          <motion.div
            className="comments-box"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24 }}
          >
            {topComments.length === 0 ? (
              <p style={{ fontSize: 12.5, color: 'var(--text-muted)', textAlign: 'center', padding: '8px 0' }}>
                No comments yet. Be the first to share a vibe!
              </p>
            ) : (
              <div className="comment-list">
                {topComments.map((comment) => {
                  const replies = postComments.filter((r) => r.parent_id === comment.id)
                  return (
                    <div className="comment-row" key={comment.id}>
                      <UserAvatar src={comment.avatar_url} name={comment.full_name} size={32} />
                      <div className="comment-body">
                        <div className="comment-head">
                          <strong>{comment.full_name}</strong>
                          <small>@{comment.username}</small>
                          <small>· {timeAgo(comment.created_at)}</small>
                        </div>
                        <p>{comment.content}</p>
                        <div className="comment-actions">
                          <button
                            type="button"
                            onClick={() =>
                              onSetReplyingTo({
                                postId: post.id,
                                commentId: comment.id,
                                username: comment.username,
                              })
                            }
                          >
                            <CornerDownRight size={11} /> Reply
                          </button>
                          {comment.user_id === currentUserId && (
                            <button
                              type="button"
                              className="danger"
                              onClick={() => onDeleteComment(comment.id, post.id)}
                            >
                              <Trash2 size={11} /> Delete
                            </button>
                          )}
                        </div>

                        {replies.length > 0 && (
                          <div className="replies-stack">
                            {replies.map((reply) => (
                              <div className="reply-card" key={reply.id}>
                                <div className="comment-head">
                                  <strong>{reply.full_name}</strong>
                                  <small>@{reply.username}</small>
                                  <small>· {timeAgo(reply.created_at)}</small>
                                </div>
                                <p>{reply.content}</p>
                                {reply.user_id === currentUserId && (
                                  <div className="comment-actions">
                                    <button
                                      type="button"
                                      className="danger"
                                      onClick={() => onDeleteComment(reply.id, post.id)}
                                    >
                                      <Trash2 size={11} /> Delete
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {replyingTo?.postId === post.id && (
              <div className="replying-banner">
                <span>Replying to @{replyingTo.username || 'comment'}</span>
                <button type="button" onClick={() => onSetReplyingTo(null)}>
                  Cancel
                </button>
              </div>
            )}

            <form
              className="comment-form"
              onSubmit={(e) => {
                e.preventDefault()
                onAddComment(
                  post.id,
                  replyingTo?.postId === post.id ? replyingTo.commentId : null
                )
              }}
            >
              <input
                value={commentInput}
                onChange={(e) => onCommentInputChange(post.id, e.target.value)}
                placeholder={
                  replyingTo?.postId === post.id
                    ? `Reply to @${replyingTo.username || 'comment'}…`
                    : 'Write a thoughtful comment…'
                }
              />
              <button
                type="submit"
                className="btn-primary"
                style={{ height: 40, padding: '0 14px', borderRadius: 999 }}
                disabled={!commentInput.trim()}
                aria-label="Send comment"
              >
                <Send size={15} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </TiltCard>
  )
}

export default memo(PostCard)

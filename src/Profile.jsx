import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  Camera,
  Check,
  Grid,
  Heart,
  MessageCircle,
  MessageSquare,
  Pencil,
  Play,
  Sparkles,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react'
import { supabase } from './supabase.js'
import Avatar3D from './components/three/Avatar3D.jsx'
import AnimatedNumber from './ai/AnimatedNumber.jsx'
import { ProfileSkeleton } from './components/ui/Skeletons.jsx'
import { formatPost } from './utils/formatters.js'
import './profile.css'

export default function Profile({
  userId = null,
  currentUserId = null,
  onlineUsers = [],
  following = [],
  onToggleFollow,
  onStartMessage,
  onBack,
  onProfileUpdated,
  onOpenPost,
}) {
  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [counts, setCounts] = useState({ followers: 0, following: 0 })
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [tab, setTab] = useState('posts') // posts | reels

  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [feedback, setFeedback] = useState({ text: '', isError: false })

  const [resolvedMe, setResolvedMe] = useState(currentUserId)
  const targetId = userId || resolvedMe
  const isOwn = Boolean(resolvedMe && targetId && resolvedMe === targetId)
  const isFollowing = Boolean(targetId && following.includes(targetId))
  const isOnline = Boolean(targetId && onlineUsers.includes(targetId))

  const loadProfile = useCallback(async () => {
    setLoading(true)
    setFeedback({ text: '', isError: false })

    let me = currentUserId
    if (!me) {
      const { data: authData } = await supabase.auth.getUser()
      me = authData?.user?.id || null
      setResolvedMe(me)
    }

    const activeId = userId || me
    if (!activeId) {
      setFeedback({ text: 'Please log in to view this profile.', isError: true })
      setLoading(false)
      return
    }

    const [profileRes, postsRes, followersRes, followingRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', activeId).maybeSingle(),
      supabase
        .from('posts')
        .select('*')
        .eq('user_id', activeId)
        .order('created_at', { ascending: false }),
      supabase
        .from('follows')
        .select('follower_id', { count: 'exact', head: true })
        .eq('following_id', activeId),
      supabase
        .from('follows')
        .select('following_id', { count: 'exact', head: true })
        .eq('follower_id', activeId),
    ])

    if (profileRes.error) {
      setFeedback({ text: profileRes.error.message, isError: true })
      setLoading(false)
      return
    }

    const pData = profileRes.data
    setProfile(pData)
    setFullName(pData?.full_name || '')
    setUsername(pData?.username || '')
    setBio(pData?.bio || '')

    if (postsRes.error) {
      setFeedback({ text: postsRes.error.message, isError: true })
    } else {
      setPosts((postsRes.data || []).map((post) => formatPost(post, pData)))
    }

    setCounts({
      followers: followersRes.error ? 0 : followersRes.count || 0,
      following: followingRes.error ? 0 : followingRes.count || 0,
    })

    setLoading(false)
  }, [userId, currentUserId])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProfile()
    }, 0)
    return () => clearTimeout(timer)
  }, [loadProfile])

  const saveProfile = async (event) => {
    event?.preventDefault()
    if (!isOwn || !targetId) return

    setSaving(true)
    setFeedback({ text: '', isError: false })

    const { data, error } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        username: username.trim().toLowerCase(),
        bio: bio.trim(),
      })
      .eq('id', targetId)
      .select()
      .single()

    if (error) {
      setFeedback({ text: error.message, isError: true })
    } else {
      setProfile(data)
      setEditing(false)
      setFeedback({ text: 'Profile updated successfully.', isError: false })
      onProfileUpdated?.(data)
    }

    setSaving(false)
  }

  const uploadAvatar = async (file) => {
    if (!file || !isOwn || !targetId) return
    if (!file.type.startsWith('image/')) {
      setFeedback({ text: 'Please select an image file.', isError: true })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ text: 'Avatar must be smaller than 5 MB.', isError: true })
      return
    }

    setUploadingAvatar(true)
    setFeedback({ text: '', isError: false })

    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const filePath = `${targetId}/${crypto.randomUUID()}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { contentType: file.type, upsert: true })

      if (uploadError) throw uploadError

      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(filePath)
      const { data: updated, error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: urlData.publicUrl })
        .eq('id', targetId)
        .select()
        .single()

      if (updateError) throw updateError

      setProfile(updated)
      setFeedback({ text: 'Profile photo updated.', isError: false })
      onProfileUpdated?.(updated)
    } catch (error) {
      setFeedback({ text: 'Avatar upload failed: ' + error.message, isError: true })
    } finally {
      setUploadingAvatar(false)
    }
  }

  if (loading) {
    return (
      <main className="profile-page">
        <ProfileSkeleton />
      </main>
    )
  }

  if (!profile && feedback.isError) {
    return (
      <main className="profile-page">
        <div className="empty-state-card">
          <h3>Profile unavailable</h3>
          <p>{feedback.text}</p>
        </div>
      </main>
    )
  }

  const displayName = profile?.full_name || profile?.username || 'A❤️B Member'
  const displayUser = profile?.username || 'member'
  const visiblePosts =
    tab === 'reels'
      ? posts.filter((p) => p.media_type === 'video' && p.image)
      : posts

  return (
    <motion.main
      className="profile-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28 }}
    >
      {onBack && !isOwn && (
        <button type="button" className="btn-secondary profile-back-btn" onClick={onBack}>
          <ArrowLeft size={16} /> Back
        </button>
      )}

      <section className="glass-panel profile-hero-card">
        <div className="profile-cover-banner">
          <div className="profile-cover-mesh" />
          <span className="profile-cover-chip">
            <Sparkles size={12} /> A❤️B VIBE CREATOR
          </span>
        </div>

        <div className="profile-hero-body">
          <div className="profile-avatar-column">
            <Avatar3D
              src={profile?.avatar_url}
              name={displayName}
              size={132}
              online={isOnline}
              badge={
                isOwn && (
                  <>
                    <label
                      htmlFor="profile-avatar-upload"
                      className="profile-avatar-upload-btn"
                      title={uploadingAvatar ? 'Uploading…' : 'Change profile photo'}
                    >
                      <Camera size={16} />
                    </label>
                    <input
                      id="profile-avatar-upload"
                      type="file"
                      accept="image/*"
                      hidden
                      disabled={uploadingAvatar}
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) uploadAvatar(file)
                        e.target.value = ''
                      }}
                    />
                  </>
                )
              }
            />
          </div>

          <div className="profile-info-column">
            <div className="profile-top-row">
              <div className="profile-name-block">
                <h2>{displayName}</h2>
                <div className="profile-handle-row">
                  <span className="profile-handle">@{displayUser}</span>
                  {isOnline && (
                    <span className="profile-online-tag">
                      <i /> Online
                    </span>
                  )}
                </div>
              </div>

              <div className="profile-actions-row">
                {isOwn ? (
                  <button
                    type="button"
                    className={editing ? 'btn-secondary' : 'btn-primary'}
                    onClick={() => setEditing((v) => !v)}
                  >
                    {editing ? <><X size={15} /> Close</> : <><Pencil size={15} /> Edit profile</>}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className={isFollowing ? 'btn-secondary' : 'btn-primary'}
                      onClick={() => {
                        onToggleFollow?.(targetId)
                        setCounts((old) => ({
                          ...old,
                          followers: Math.max(0, old.followers + (isFollowing ? -1 : 1)),
                        }))
                      }}
                    >
                      {isFollowing ? (
                        <><UserCheck size={15} /> Following</>
                      ) : (
                        <><UserPlus size={15} /> Follow</>
                      )}
                    </button>
                    {onStartMessage && profile && (
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => onStartMessage(profile)}
                      >
                        <MessageSquare size={15} /> Message
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            <p className="profile-bio">
              {profile?.bio || (isOwn ? 'Add a bio to tell your universe who you are.' : 'Living the A❤️B Vibe.')}
            </p>

            <div className="profile-meta-stats">
              <div className="profile-stat-pill">
                <strong><AnimatedNumber value={posts.length} /></strong>
                <span>Posts</span>
              </div>
              <div className="profile-stat-pill">
                <strong><AnimatedNumber value={counts.followers} /></strong>
                <span>Followers</span>
              </div>
              <div className="profile-stat-pill">
                <strong><AnimatedNumber value={counts.following} /></strong>
                <span>Following</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {feedback.text && (
          <motion.p
            className={`profile-feedback ${feedback.isError ? 'is-error' : ''}`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {feedback.text}
          </motion.p>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editing && isOwn && (
          <motion.form
            className="glass-panel profile-edit-panel"
            onSubmit={saveProfile}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="profile-edit-head">
              <h3>Edit Profile</h3>
              <button type="button" className="btn-icon" onClick={() => setEditing(false)}>
                <X size={16} />
              </button>
            </div>

            <div className="profile-edit-grid">
              <div className="profile-field">
                <label htmlFor="prof-name">Full name</label>
                <input
                  id="prof-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="prof-username">Username</label>
                <input
                  id="prof-username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="yourusername"
                  required
                />
              </div>

              <div className="profile-field full">
                <label htmlFor="prof-bio">Bio</label>
                <textarea
                  id="prof-bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Write something memorable about yourself…"
                />
              </div>
            </div>

            <div className="profile-edit-actions">
              <button type="button" className="btn-secondary" onClick={() => setEditing(false)}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={saving}>
                <Check size={15} /> {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="profile-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'posts'}
          className={`profile-tab ${tab === 'posts' ? 'active' : ''}`}
          onClick={() => setTab('posts')}
        >
          {tab === 'posts' && (
            <motion.span layoutId="profile-tab-bg" className="profile-tab-indicator" />
          )}
          <Grid size={15} /> Posts ({posts.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'reels'}
          className={`profile-tab ${tab === 'reels' ? 'active' : ''}`}
          onClick={() => setTab('reels')}
        >
          {tab === 'reels' && (
            <motion.span layoutId="profile-tab-bg" className="profile-tab-indicator" />
          )}
          <Play size={15} /> Reels ({posts.filter((p) => p.media_type === 'video' && p.image).length})
        </button>
      </div>

      {visiblePosts.length === 0 ? (
        <div className="empty-state-card">
          <div className="empty-state-icon">{tab === 'reels' ? <Play size={24} /> : <Grid size={24} />}</div>
          <h3>No {tab} yet</h3>
          <p>{isOwn ? 'Share moments from the Home feed to build your gallery.' : 'Nothing shared here yet.'}</p>
        </div>
      ) : (
        <section className="profile-post-grid">
          {visiblePosts.map((post) => (
            <button
              type="button"
              key={post.id}
              className="profile-post-tile"
              onClick={() => onOpenPost?.(post)}
            >
              {!post.image ? (
                <div className="profile-post-text-tile">{post.caption}</div>
              ) : post.media_type === 'video' ? (
                <>
                  <video src={post.image} muted playsInline preload="metadata" />
                  <span className="profile-reel-badge"><Play size={13} fill="currentColor" /></span>
                </>
              ) : (
                <img src={post.image} alt={post.caption || 'Post'} loading="lazy" />
              )}

              <div className="profile-tile-overlay">
                <span><Heart size={16} fill="currentColor" /> {post.likes}</span>
                <span><MessageCircle size={16} fill="currentColor" /> {post.comments}</span>
              </div>
            </button>
          ))}
        </section>
      )}
    </motion.main>
  )
}

import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell,
  Compass,
  Download,
  Home,
  Image as ImageIcon,
  LogOut,
  MapPin,
  MessageSquare,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PlaySquare,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from './supabase.js'
import Auth from './Auth.jsx'
import Profile from './Profile.jsx'
import ResetPassword from './ResetPassword.jsx'
import TypewriterText from './ai/TypewriterText.jsx'
import AnimatedNumber from './ai/AnimatedNumber.jsx'
import { burstFromEvent, prefersReducedMotion } from './ai/motion.js'
import CinematicLoader from './components/ui/CinematicLoader.jsx'
import ErrorBoundary from './components/ui/ErrorBoundary.jsx'
import { FeedSkeleton } from './components/ui/Skeletons.jsx'
import Avatar3D from './components/three/Avatar3D.jsx'
import UserAvatar from './components/social/UserAvatar.jsx'
import PostCard from './components/social/PostCard.jsx'
import ExploreView from './components/social/ExploreView.jsx'
import ReelsView from './components/social/ReelsView.jsx'
import MessagesView from './components/social/MessagesView.jsx'
import NotificationsView from './components/social/NotificationsView.jsx'
import SettingsView from './components/social/SettingsView.jsx'
import StoryViewer from './components/social/StoryViewer.jsx'
import PostModal from './components/social/PostModal.jsx'
import CallOverlay from './components/social/CallOverlay.jsx'
import {
  canUseWebGL,
  firstName,
  formatPost,
  getUserDisplayFallback,
  shareItem,
} from './utils/formatters.js'
import './ai/ai-animations.css'
import './App.css'

const VibeScene3D = lazy(() => import('./components/three/VibeScene3D.jsx'))

const GREETING_PHRASES = [
  'what will you share today?',
  'your people are online right now',
  'create a moment worth keeping',
]

const NAV_ITEMS = [
  { id: 'Home', label: 'Home', icon: Home },
  { id: 'Reels', label: 'Reels', icon: PlaySquare },
  { id: 'Explore', label: 'Explore', icon: Compass },
  { id: 'Notifications', label: 'Notifications', icon: Bell },
  { id: 'Messages', label: 'Messages', icon: MessageSquare },
  { id: 'Profile', label: 'Profile', icon: User },
  { id: 'Settings', label: 'Settings', icon: Settings },
]

function App() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [recovering, setRecovering] = useState(false)
  const [webgl] = useState(() => canUseWebGL())

  const [theme, setTheme] = useState(() => localStorage.getItem('vibe-theme') || 'dark')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('vibe-theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme((cur) => (cur === 'dark' ? 'light' : 'dark'))

  // Pointer-following ambient spotlight (zero React re-renders)
  const shellRef = useRef(null)
  useEffect(() => {
    if (prefersReducedMotion()) return undefined
    const handleMove = (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') return
      const el = shellRef.current
      if (!el) return
      el.style.setProperty('--cursor-x', `${event.clientX}px`)
      el.style.setProperty('--cursor-y', `${event.clientY}px`)
    }
    window.addEventListener('pointermove', handleMove, { passive: true })
    return () => window.removeEventListener('pointermove', handleMove)
  }, [])

  
  // AUTH SESSION
  useEffect(() => {
    let mounted = true

    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false)
      return undefined
    }

    const loadSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession()

        if (error) throw error

        if (mounted) {
          setSession(data?.session || null)
        }
      } catch (error) {
        console.error('Session loading error:', error)

        if (mounted) {
          setSession(null)
        }
      } finally {
        if (mounted) {
          setAuthLoading(false)
        }
      }
    }

    loadSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return

      if (event === 'PASSWORD_RECOVERY') {
        setRecovering(true)
      }

      setSession(nextSession)
      setAuthLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])


  // CORE APP STATES
  const [active, setActive] = useState('Home')
  const [profileUserId, setProfileUserId] = useState(null)
  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [liked, setLiked] = useState([])
  const [stories, setStories] = useState([])
  const [uploadingStory, setUploadingStory] = useState(false)
  const [selectedStory, setSelectedStory] = useState(null)
  const [modalPost, setModalPost] = useState(null)

  const [caption, setCaption] = useState('')
  const [location, setLocation] = useState('')
  const [mediaFile, setMediaFile] = useState(null)
  const [mediaPreview, setMediaPreview] = useState('')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [posting, setPosting] = useState(false)

  const [comments, setComments] = useState({})
  const [commentInputs, setCommentInputs] = useState({})
  const [openComments, setOpenComments] = useState([])
  const [replyingTo, setReplyingTo] = useState(null)

  const [following, setFollowing] = useState([])
  const [suggestedUsers, setSuggestedUsers] = useState([])
  const [followCounts, setFollowCounts] = useState({ followers: 0, following: 0 })

  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  const [selectedChat, setSelectedChat] = useState(null)
  const [messages, setMessages] = useState([])
  const [messageReactions, setMessageReactions] = useState([])
  const [onlineUsers, setOnlineUsers] = useState([])
  const [messageInput, setMessageInput] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)
  const [sendingImage, setSendingImage] = useState(false)
  const [previewImage, setPreviewImage] = useState(null)
  const [isOtherTyping, setIsOtherTyping] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [sendingVoice, setSendingVoice] = useState(false)

  const typingChannelRef = useRef(null)
  const typingTimeoutRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const audioChunksRef = useRef([])
  const likeRequestsRef = useRef(new Set())
  const notificationIdsRef = useRef(new Set())

  // VOICE & VIDEO CALL STATES
  const [callStatus, setCallStatus] = useState('idle')
  const [callType, setCallType] = useState(null)
  const [incomingCall, setIncomingCall] = useState(null)
  const [remoteStream, setRemoteStream] = useState(null)
  const [localStream, setLocalStream] = useState(null)
  const [isMuted, setIsMuted] = useState(false)
  const [isCameraOff, setIsCameraOff] = useState(false)

  const peerConnectionRef = useRef(null)
  const callChannelRef = useRef(null)
  const localStreamRef = useRef(null)
  const pendingIceCandidatesRef = useRef([])
  const remoteVideoRef = useRef(null)
  const localVideoRef = useRef(null)
  const remoteAudioRef = useRef(null)

  const showNotice = useCallback((msg) => {
    setNotice(msg)
  }, [])

  // Auto-dismiss transient toast notices
  useEffect(() => {
    if (!notice) return undefined
    const timer = setTimeout(() => setNotice(''), 4200)
    return () => clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream || null
    if (localVideoRef.current) localVideoRef.current.srcObject = localStream || null
    if (remoteAudioRef.current) remoteAudioRef.current.srcObject = remoteStream || null
  }, [remoteStream, localStream])

  const downloadPreviewImage = async () => {
    if (!previewImage) return
    try {
      const response = await fetch(previewImage)
      if (!response.ok) throw new Error('Download failed')
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `ab-vibe-${Date.now()}.jpg`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Image download error:', error)
      showNotice('Image download failed.')
    }
  }

  // TYPING INDICATOR CHANNEL
  useEffect(() => {
    if (!session?.user?.id || !selectedChat?.id) return undefined
    const myId = session.user.id
    const chatUserId = selectedChat.id
    const channelName = `typing-${[myId, chatUserId].sort().join('-')}`
    const channel = supabase.channel(channelName)
    typingChannelRef.current = null

    channel
      .on('broadcast', { event: 'typing' }, (event) => {
        const payload = event.payload || event
        if (payload.user_id === chatUserId) {
          setIsOtherTyping(Boolean(payload.is_typing))
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') typingChannelRef.current = channel
      })

    return () => {
      typingChannelRef.current = null
      clearTimeout(typingTimeoutRef.current)
      setIsOtherTyping(false)
      supabase.removeChannel(channel)
    }
  }, [session?.user?.id, selectedChat?.id])
const cleanupCall = useCallback(() => {
  peerConnectionRef.current?.close()
  peerConnectionRef.current = null

  localStreamRef.current?.getTracks().forEach((track) => track.stop())
  localStreamRef.current = null

  setLocalStream(null)
  setRemoteStream(null)
  setIncomingCall(null)
  setCallType(null)
  setCallStatus('idle')
  setIsMuted(false)
  setIsCameraOff(false)

  pendingIceCandidatesRef.current = []
}, [])

  // GLOBAL INCOMING CALL LISTENER
  useEffect(() => {
    const myId = session?.user?.id
    if (!myId) return undefined

    const inboxChannel = supabase
      .channel(`call-inbox-${myId}`, {
        config: { broadcast: { self: false } },
      })
      .on('broadcast', { event: 'incoming-call' }, ({ payload }) => {
        if (!payload || payload.user_id === myId) return

        const caller = suggestedUsers.find(
          (person) => person.id === payload.user_id
        )

        setSelectedChat(caller || { id: payload.user_id })
        setIncomingCall(payload)
      })
      .subscribe()

    return () => {
      supabase.removeChannel(inboxChannel)
    }
  }, [session?.user?.id, suggestedUsers])

  // VOICE & VIDEO CALL SIGNALING CHANNEL
  useEffect(() => {
    if (!session?.user?.id || !selectedChat?.id) return undefined
    const myId = session.user.id
    const channelName = `call-${[myId, selectedChat.id].sort().join('-')}`
    const channel = supabase.channel(channelName, {
      config: { broadcast: { self: false } },
    })

    callChannelRef.current = channel

    channel
      .on('broadcast', { event: 'incoming-call' }, ({ payload }) => {
        if (payload.user_id !== myId) setIncomingCall(payload)
      })
      .on('broadcast', { event: 'call-ended' }, ({ payload }) => {
  if (payload.user_id !== myId) {
    cleanupCall()
  }
})
.on('broadcast', { event: 'call-rejected' }, ({ payload }) => {
  if (payload.user_id !== myId) {
    cleanupCall()
    showNotice('Call was declined.')
  }
})
      .on('broadcast', { event: 'call-accepted' }, async ({ payload }) => {
        if (payload.user_id === myId) return
        const peer = peerConnectionRef.current
        if (!peer) return
        try {
          const offer = await peer.createOffer()
          await peer.setLocalDescription(offer)
          await channel.send({
            type: 'broadcast',
            event: 'offer',
            payload: { offer, user_id: myId },
          })
          setCallStatus('connecting')
        } catch (error) {
          console.error('Offer creation error:', error)
        }
      })
      .on('broadcast', { event: 'offer' }, async ({ payload }) => {
        if (payload.user_id === myId) return
        const peer = peerConnectionRef.current
        if (!peer) return
        try {
          await peer.setRemoteDescription(new RTCSessionDescription(payload.offer))
          for (const candidate of pendingIceCandidatesRef.current) {
            await peer.addIceCandidate(new RTCIceCandidate(candidate))
          }
          pendingIceCandidatesRef.current = []
          const answer = await peer.createAnswer()
          await peer.setLocalDescription(answer)
          await channel.send({
            type: 'broadcast',
            event: 'answer',
            payload: { answer, user_id: myId },
          })
          setCallStatus('connecting')
        } catch (error) {
          console.error('Answer creation error:', error)
        }
      })
      .on('broadcast', { event: 'answer' }, async ({ payload }) => {
        if (payload.user_id === myId) return
        const peer = peerConnectionRef.current
        if (!peer) return
        try {
          await peer.setRemoteDescription(new RTCSessionDescription(payload.answer))
          for (const candidate of pendingIceCandidatesRef.current) {
            await peer.addIceCandidate(new RTCIceCandidate(candidate))
          }
          pendingIceCandidatesRef.current = []
          setCallStatus('connecting')
        } catch (error) {
          console.error('Remote answer error:', error)
        }
      })
      .on('broadcast', { event: 'ice-candidate' }, async ({ payload }) => {
        if (payload.user_id === myId) return
        const peer = peerConnectionRef.current
        if (!peer || !payload.candidate) return
        try {
          const candidate = new RTCIceCandidate(payload.candidate)
          if (peer.remoteDescription) {
            await peer.addIceCandidate(candidate)
          } else {
            pendingIceCandidatesRef.current.push(payload.candidate)
          }
        } catch (error) {
          console.error('ICE candidate error:', error)
        }
      })
      .subscribe()

    return () => {
      callChannelRef.current = null
      supabase.removeChannel(channel)
    }
   }, [session?.user?.id, selectedChat?.id, showNotice, cleanupCall])

  // LOAD PROFILE, POSTS & LIKES
  useEffect(() => {
    const loadProfileAndPosts = async () => {
      if (!session?.user?.id) {
        setProfile(null)
        setPosts([])
        setLoading(false)
        return
      }
      setLoading(true)
      try {
        const [profileRes, postsRes, likesRes] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle(),
          supabase.from('posts').select('*').order('created_at', { ascending: false }),
          supabase.from('post_likes').select('post_id').eq('user_id', session.user.id),
        ])

        if (profileRes.error) throw profileRes.error
        if (postsRes.error) throw postsRes.error
        if (likesRes.error) throw likesRes.error

        setProfile(profileRes.data)

        const postsData = postsRes.data || []
        const userIds = [...new Set(postsData.map((p) => p.user_id))]
        let people = []
        if (userIds.length > 0) {
          const { data, error } = await supabase
            .from('profiles')
            .select('id, username, full_name, avatar_url')
            .in('id', userIds)
          if (error) throw error
          people = data || []
        }

        const peopleMap = Object.fromEntries(people.map((person) => [person.id, person]))
        setPosts(postsData.map((post) => formatPost(post, peopleMap[post.user_id])))
        setLiked((likesRes.data || []).map((item) => item.post_id))
      } catch (error) {
        console.error('Profile and posts loading error:', error)
        showNotice('Loading failed: ' + error.message)
      } finally {
        setLoading(false)
      }
    }
    loadProfileAndPosts()
  }, [session?.user?.id, showNotice])

  // LOAD SUGGESTED USERS
  useEffect(() => {
    const loadSuggestedUsers = async () => {
      if (!session?.user?.id) {
        setSuggestedUsers([])
        return
      }
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url')
        .neq('id', session.user.id)
        .order('username', { ascending: true })
      if (error) {
        showNotice('Users loading error: ' + error.message)
        return
      }
      setSuggestedUsers(data || [])
    }
    loadSuggestedUsers()
  }, [session?.user?.id, showNotice])

  // LOAD ACTIVE STORIES
  const fetchStories = useCallback(async (userId) => {
    const { data, error } = await supabase
      .from('stories')
      .select('*')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })

    if (error) throw error
    const rows = data || []
    const userIds = [...new Set(rows.map((story) => story.user_id))]
    let people = []
    if (userIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url')
        .in('id', userIds)
      people = profiles || []
    }
    const peopleMap = Object.fromEntries(people.map((person) => [person.id, person]))
    return rows.map((story) => ({
      ...story,
      name: peopleMap[story.user_id]?.full_name || peopleMap[story.user_id]?.username || 'Member',
      username: peopleMap[story.user_id]?.username || 'friend',
      avatar_url: peopleMap[story.user_id]?.avatar_url || null,
      own: story.user_id === userId,
    }))
  }, [])

  useEffect(() => {
    let activeEffect = true
    const uid = session?.user?.id
    if (!uid) {
      Promise.resolve().then(() => {
        if (activeEffect) setStories([])
      })
      return () => {
        activeEffect = false
      }
    }
    fetchStories(uid)
      .then((rows) => {
        if (activeEffect) setStories(rows)
      })
      .catch((error) => showNotice('Stories loading error: ' + error.message))
    return () => {
      activeEffect = false
    }
  }, [session?.user?.id, fetchStories, showNotice])

  // LOAD NOTIFICATIONS
  useEffect(() => {
    const loadNotifications = async () => {
      if (!session?.user?.id) {
        setNotifications([])
        setUnreadCount(0)
        return
      }
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('recipient_id', session.user.id)
        .order('created_at', { ascending: false })

      if (error) {
        showNotice('Notifications error: ' + error.message)
        return
      }
      const rows = data || []
      const actorIds = [...new Set(rows.map((item) => item.actor_id))]
      let people = []
      if (actorIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, username, full_name, avatar_url')
          .in('id', actorIds)
        people = profiles || []
      }
      const peopleMap = Object.fromEntries(people.map((p) => [p.id, p]))
      const formatted = rows.map((item) => ({
        ...item,
        actorName: peopleMap[item.actor_id]?.full_name || peopleMap[item.actor_id]?.username || 'Someone',
        actorUsername: peopleMap[item.actor_id]?.username || 'friend',
        actorAvatar: peopleMap[item.actor_id]?.avatar_url || null,
      }))
     notificationIdsRef.current = new Set(rows.map((item) => item.id))
setNotifications(formatted)
setUnreadCount(rows.filter((item) => !item.is_read).length)
    }
    loadNotifications()
  }, [session?.user?.id, showNotice])

  // FOLLOWING LIST + FOLLOW COUNTS
  useEffect(() => {
    const myId = session?.user?.id
    if (!myId) return undefined
    let cancelled = false
    const loadFollows = async () => {
      const [mine, theirs] = await Promise.all([
        supabase.from('follows').select('following_id').eq('follower_id', myId),
        supabase.from('follows').select('follower_id', { count: 'exact', head: true }).eq('following_id', myId),
      ])
      if (cancelled) return
      if (!mine.error) {
        const ids = (mine.data || []).map((row) => row.following_id)
        setFollowing(ids)
        setFollowCounts((old) => ({ ...old, following: ids.length }))
      }
      if (!theirs.error) {
        setFollowCounts((old) => ({ ...old, followers: theirs.count || 0 }))
      }
    }
    loadFollows()
    return () => {
      cancelled = true
    }
  }, [session?.user?.id])

  // REAL-TIME ONLINE PRESENCE
  useEffect(() => {
    const myId = session?.user?.id
    if (!myId) return undefined
    const channel = supabase.channel('vibe-online', {
      config: { presence: { key: myId } },
    })
    channel
      .on('presence', { event: 'sync' }, () => {
        setOnlineUsers(Object.keys(channel.presenceState()))
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ online_at: new Date().toISOString() })
        }
      })
    return () => {
      supabase.removeChannel(channel)
    }
  }, [session?.user?.id])

  // ACTIONS
  const uploadStory = async (file) => {
    if (!file || !session?.user?.id) return
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      showNotice('Please select an image or video.')
      return
    }
    if (file.size > 50 * 1024 * 1024) {
      showNotice('Story must be smaller than 50 MB.')
      return
    }

    setUploadingStory(true)
    let uploadedPath = null
    try {
      const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const filePath = `${session.user.id}/${crypto.randomUUID()}.${extension}`
      const { error: uploadError } = await supabase.storage
        .from('stories')
        .upload(filePath, file, { contentType: file.type, upsert: false })
      if (uploadError) throw uploadError
      uploadedPath = filePath

      const { data: urlData } = supabase.storage.from('stories').getPublicUrl(filePath)
      const { error: insertError } = await supabase.from('stories').insert({
        user_id: session.user.id,
        media_url: urlData.publicUrl,
        media_type: file.type.startsWith('video/') ? 'video' : 'image',
      })
      if (insertError) throw insertError

      const refreshed = await fetchStories(session.user.id)
      setStories(refreshed)
      showNotice('Your story is live! ✨')
    } catch (error) {
      if (uploadedPath) await supabase.storage.from('stories').remove([uploadedPath])
      showNotice('Story upload failed: ' + error.message)
    } finally {
      setUploadingStory(false)
    }
  }

  const createPost = async () => {
    const cleanCaption = caption.trim()
    const cleanLocation = location.trim()
    if (!cleanCaption && !mediaFile) {
      showNotice('Add a caption or choose a photo/video.')
      return
    }
    if (!session?.user?.id) return

    setPosting(true)
    let uploadedPath = null
    try {
      let imageUrl = null
      let mediaType = null

      if (mediaFile) {
        const extension = mediaFile.name.split('.').pop()?.toLowerCase() || 'jpg'
        const filePath = `${session.user.id}/${crypto.randomUUID()}.${extension}`
        const { error: uploadError } = await supabase.storage
          .from('post-media')
          .upload(filePath, mediaFile, {
            cacheControl: '3600',
            upsert: false,
            contentType: mediaFile.type,
          })
        if (uploadError) throw uploadError
        uploadedPath = filePath

        const { data: publicData } = supabase.storage.from('post-media').getPublicUrl(filePath)
        imageUrl = publicData.publicUrl
        mediaType = mediaFile.type.startsWith('video/') ? 'video' : 'image'
      }

      const payload = {
        user_id: session.user.id,
        caption: cleanCaption,
        image_url: imageUrl,
        media_type: mediaType,
      }
      if (cleanLocation) payload.location = cleanLocation

      const { data, error } = await supabase.from('posts').insert([payload]).select().single()
      if (error) throw error

      const fallback = getUserDisplayFallback(session.user)
      setPosts((current) => [
        formatPost(data, {
          full_name: profile?.full_name || fallback.full_name,
          username: profile?.username || fallback.username,
          avatar_url: profile?.avatar_url || null,
        }),
        ...current,
      ])

      if (mediaPreview) URL.revokeObjectURL(mediaPreview)
      setCaption('')
      setLocation('')
      setMediaFile(null)
      setMediaPreview('')
      const fileInput = document.getElementById('post-media-input')
      if (fileInput) fileInput.value = ''
      showNotice('Your post is live! ✨')
    } catch (error) {
      if (uploadedPath) await supabase.storage.from('post-media').remove([uploadedPath])
      showNotice('Post failed: ' + error.message)
    } finally {
      setPosting(false)
    }
  }


const deletePost = async (postId) => {
  if (!session?.user?.id) return
  if (!window.confirm('Delete this post permanently?')) return

  const post = posts.find((item) => item.id === postId)
  let mediaPath = null

  // Extract only this user's file from the post-media bucket.
  if (post?.image_url) {
    try {
      const url = new URL(post.image_url)
      const marker = '/storage/v1/object/public/post-media/'

      if (url.pathname.includes(marker)) {
        const path = decodeURIComponent(url.pathname.split(marker)[1])
        if (path.startsWith(`${session.user.id}/`)) {
          mediaPath = path
        }
      }
    } catch (error) {
      console.error('Post media URL parsing error:', error)
    }
  }

  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', postId)
    .eq('user_id', session.user.id)

  if (error) {
    showNotice('Could not delete post: ' + error.message)
    return
  }

  setPosts((old) => old.filter((p) => p.id !== postId))
  if (modalPost?.id === postId) setModalPost(null)

  if (mediaPath) {
    const { error: storageError } = await supabase.storage
      .from('post-media')
      .remove([mediaPath])

    if (storageError) {
      console.error('Post media cleanup error:', storageError)
      showNotice('Post deleted, but its media could not be removed.')
      return
    }
  }

  showNotice('Post deleted.')
}

   


  const createNotification = async ({ recipientId, type, postId = null }) => {
    if (!session?.user?.id || recipientId === session.user.id) return
    const { error } = await supabase.from('notifications').insert({
      recipient_id: recipientId,
      actor_id: session.user.id,
      type,
      post_id: postId,
    })
    if (error) console.error('Notification error:', error.message)
  }

  const loadComments = useCallback(async (postId) => {
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true })
    if (error) {
      showNotice('Comments error: ' + error.message)
      return null
    }
    const rows = data || []
    const userIds = [...new Set(rows.map((c) => c.user_id))]
    let people = []
    if (userIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url')
        .in('id', userIds)
      people = profiles || []
    }
    const peopleMap = Object.fromEntries(people.map((person) => [person.id, person]))
    const formatted = rows.map((comment) => ({
      ...comment,
      username: peopleMap[comment.user_id]?.username || 'friend',
      full_name: peopleMap[comment.user_id]?.full_name || 'Member',
      avatar_url: peopleMap[comment.user_id]?.avatar_url || null,
    }))
    setComments((old) => ({ ...old, [postId]: formatted }))
    return formatted
  }, [showNotice])

  const addComment = async (postId, parentId = null) => {
    const text = (commentInputs[postId] || '').trim()
    if (!text || !session?.user?.id) return

    const { error } = await supabase.from('comments').insert({
      post_id: postId,
      user_id: session.user.id,
      parent_id: parentId,
      content: text,
    })
    if (error) {
      showNotice('Comment failed: ' + error.message)
      return
    }

    const { data: postOwner } = await supabase.from('posts').select('user_id').eq('id', postId).maybeSingle()
    if (postOwner) {
      await createNotification({ recipientId: postOwner.user_id, type: 'comment', postId })
    }

    setCommentInputs((old) => ({ ...old, [postId]: '' }))
    setReplyingTo(null)

    const updated = await loadComments(postId)
    if (updated) {
      setPosts((old) => old.map((p) => (p.id === postId ? { ...p, comments: updated.length } : p)))
      setModalPost((old) => (old?.id === postId ? { ...old, comments: updated.length } : old))
    }
  }

  const deleteComment = async (commentId, postId) => {
    if (!window.confirm('Delete this comment?')) return
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', commentId)
      .eq('user_id', session.user.id)
    if (error) {
      showNotice('Delete failed: ' + error.message)
      return
    }
    const updated = await loadComments(postId)
    if (updated) {
      setPosts((old) => old.map((p) => (p.id === postId ? { ...p, comments: updated.length } : p)))
      setModalPost((old) => (old?.id === postId ? { ...old, comments: updated.length } : old))
    }
    showNotice('Comment deleted.')
  }

  const toggleComments = (postId) => {
    const isOpen = openComments.includes(postId)
    setOpenComments((old) => (isOpen ? old.filter((id) => id !== postId) : [...old, postId]))
    if (!isOpen) loadComments(postId)
  }

  // Optimistic like toggle with Supabase persistence & rollback
  const toggleLike = async (id) => {
  if (!session?.user?.id) return

  if (likeRequestsRef.current.has(id)) return
  likeRequestsRef.current.add(id)
    const isLiked = liked.includes(id)
    const delta = isLiked ? -1 : 1

    setLiked((old) => (isLiked ? old.filter((item) => item !== id) : [...old, id]))
    setPosts((old) =>
      old.map((p) => (p.id === id ? { ...p, likes: Math.max(0, p.likes + delta) } : p))
    )
    setModalPost((old) =>
      old?.id === id ? { ...old, likes: Math.max(0, old.likes + delta) } : old
    )

    try {
      if (isLiked) {
        const { error } = await supabase
          .from('post_likes')
          .delete()
          .eq('post_id', id)
          .eq('user_id', session.user.id)
        if (error) throw error
      } else {
        const { error } = await supabase
          .from('post_likes')
          .insert({ post_id: id, user_id: session.user.id })
        if (error) throw error

        const { data: postOwner } = await supabase.from('posts').select('user_id').eq('id', id).maybeSingle()
        if (postOwner) {
          await createNotification({ recipientId: postOwner.user_id, type: 'like', postId: id })
        }
      }
    } catch (error) {
      // Rollback on failure
      setLiked((old) => (isLiked ? [...old, id] : old.filter((item) => item !== id)))
      setPosts((old) =>
        old.map((p) => (p.id === id ? { ...p, likes: Math.max(0, p.likes - delta) } : p))
      )
      setModalPost((old) =>
        old?.id === id ? { ...old, likes: Math.max(0, old.likes - delta) } : old
      )
           showNotice('Like failed: ' + error.message)
    } finally {
      likeRequestsRef.current.delete(id)
    }
  }

  const handleLikeClick = (event, id) => {
    if (!liked.includes(id)) burstFromEvent(event)
    toggleLike(id)
  }

  const handleSharePost = async (post) => {
    const res = await shareItem({
      title: `A❤️B Vibe — @${post.user}`,
      text: post.caption || 'Check out this vibe!',
      url: `${window.location.origin}#post-${post.id}`,
    })
    if (res.ok && res.method === 'clipboard') showNotice('Link copied to clipboard! ✨')
    else if (!res.ok) showNotice(res.error || 'Could not share this post.')
  }

  const toggleFollow = async (userId) => {
    if (!session?.user?.id || userId === session.user.id) return
    const isFollowing = following.includes(userId)

    if (isFollowing) {
      const { error } = await supabase
        .from('follows')
        .delete()
        .eq('follower_id', session.user.id)
        .eq('following_id', userId)
      if (error) {
        showNotice('Unfollow failed: ' + error.message)
        return
      }
      setFollowing((old) => old.filter((id) => id !== userId))
      setFollowCounts((old) => ({ ...old, following: Math.max(0, old.following - 1) }))
      showNotice('Unfollowed.')
    } else {
      const { error } = await supabase
        .from('follows')
        .insert({ follower_id: session.user.id, following_id: userId })
      if (error) {
        showNotice('Follow failed: ' + error.message)
        return
      }
      setFollowing((old) => [...old, userId])
      setFollowCounts((old) => ({ ...old, following: old.following + 1 }))
      showNotice('Following! ✨')
      await createNotification({ recipientId: userId, type: 'follow' })
    }
  }

  const markNotificationRead = async (notificationId) => {
  const notification = notifications.find(
    (item) => item.id === notificationId
  )

  if (!notification || notification.is_read || !session?.user?.id) return

  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .eq('recipient_id', session.user.id)
    .eq('is_read', false)

  if (error) {
    showNotice('Could not mark notification as read.')
    return
  }

  setNotifications((old) =>
    old.map((item) =>
      item.id === notificationId
        ? { ...item, is_read: true }
        : item
    )
  )

  setUnreadCount((old) => Math.max(0, old - 1))
}
    

  const markAllNotificationsRead = async () => {
    if (!session?.user?.id) return
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('recipient_id', session.user.id)
      .eq('is_read', false)
    if (error) {
      showNotice('Could not mark all as read.')
      return
    }
    setNotifications((old) => old.map((item) => ({ ...item, is_read: true })))
    setUnreadCount(0)
    showNotice('All notifications marked read.')
  }

  // MESSAGES
  const currentUserId = session?.user?.id || null
  const loadMessages = useCallback(async (userId) => {
    if (!currentUserId || !userId) return
    const myId = currentUserId
    const { data, error } = await supabase
      .from('direct_messages')
      .select('*')
      .or(
        `and(sender_id.eq.${myId},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${myId})`
      )
      .order('created_at', { ascending: true })
    if (error) {
      showNotice('Messages loading error: ' + error.message)
      return
    }
    const { error: readError } = await supabase
      .from('direct_messages')
      .update({ is_read: true })
      .eq('sender_id', userId)
      .eq('receiver_id', myId)
      .eq('is_read', false)

    if (readError) {
      console.error('Message read update error:', readError)
    }

    const rows = (data || []).map((message) =>
      !readError &&
      message.sender_id === userId &&
      message.receiver_id === myId
        ? { ...message, is_read: true }
        : message
    )

    setMessages(rows)
  

    const messageIds = rows.map((m) => m.id)
    if (messageIds.length > 0) {
      const { data: reactionsData, error: reactionsError } = await supabase
        .from('message_reactions')
        .select('*')
        .in('message_id', messageIds)
      if (!reactionsError) setMessageReactions(reactionsData || [])
    } else {
      setMessageReactions([])
    }
  }, [currentUserId, showNotice])

  const handleMessageReaction = async (messageId, emoji) => {
    if (!session?.user?.id) return
    const existing = messageReactions.find(
      (r) => r.message_id === messageId && r.user_id === session.user.id
    )
    if (existing?.emoji === emoji) {
      const { error } = await supabase.from('message_reactions').delete().eq('id', existing.id)
      if (!error) {
        setMessageReactions((cur) => cur.filter((r) => r.id !== existing.id))
      }
      return
    }
    if (existing) {
      const { error } = await supabase.from('message_reactions').delete().eq('id', existing.id)
      if (!error) {
        setMessageReactions((cur) => cur.filter((r) => r.id !== existing.id))
      }
    }
    const { data, error } = await supabase
      .from('message_reactions')
      .insert({ message_id: messageId, user_id: session.user.id, emoji })
      .select()
      .single()
    if (!error && data) {
      setMessageReactions((cur) => [...cur, data])
    }
  }

  const handleTyping = async (value) => {
    setMessageInput(value)
    if (!selectedChat || !session?.user?.id) return
    const channel = typingChannelRef.current
    if (!channel) return
    try {
      await channel.send({
        type: 'broadcast',
        event: 'typing',
        payload: { user_id: session.user.id, is_typing: value.trim().length > 0 },
      })
      clearTimeout(typingTimeoutRef.current)
      if (value.trim()) {
        typingTimeoutRef.current = setTimeout(() => {
          channel.send({
            type: 'broadcast',
            event: 'typing',
            payload: { user_id: session.user.id, is_typing: false },
          })
        }, 1500)
      }
    } catch {
      // Ignore transient broadcast errors
    }
  }

  const sendMessage = async () => {
    const text = messageInput.trim()
    if (!text || !selectedChat || !session?.user?.id) return
    setSendingMessage(true)
    const { error } = await supabase.from('direct_messages').insert({
      sender_id: session.user.id,
      receiver_id: selectedChat.id,
      content: text,
    })
    if (error) {
      showNotice('Message failed: ' + error.message)
      setSendingMessage(false)
      return
    }
    setMessageInput('')
    await loadMessages(selectedChat.id)
    setSendingMessage(false)
  }

  const sendImageMessage = async (file) => {
    if (!file || !selectedChat || !session?.user?.id) return
    if (!file.type.startsWith('image/')) {
      showNotice('Please select an image.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      showNotice('Image must be smaller than 10 MB.')
      return
    }
    setSendingImage(true)
    let uploadedPath = null
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
      const filePath = `${session.user.id}/${crypto.randomUUID()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('chat-images')
        .upload(filePath, file, { contentType: file.type, upsert: false })
      if (uploadError) throw uploadError
      uploadedPath = filePath
      const { data: urlData } = supabase.storage.from('chat-images').getPublicUrl(filePath)
      const { error: insertError } = await supabase.from('direct_messages').insert({
        sender_id: session.user.id,
        receiver_id: selectedChat.id,
        content: urlData.publicUrl,
        message_type: 'image',
      })
      if (insertError) throw insertError
      await loadMessages(selectedChat.id)
    } catch (error) {
      if (uploadedPath) await supabase.storage.from('chat-images').remove([uploadedPath])
      showNotice('Image sending failed: ' + error.message)
    } finally {
      setSendingImage(false)
    }
  }

  
const deleteMessage = async (messageId) => {
  if (!session?.user?.id) return
  if (!window.confirm('Unsend this message?')) return

  const { data, error } = await supabase
    .from('direct_messages')
    .delete()
    .eq('id', messageId)
    .eq('sender_id', session.user.id)
    .select()

  if (error) {
    showNotice('Message delete failed: ' + error.message)
    return
  }

  if (!data || data.length === 0) {
    showNotice('Message could not be deleted.')
    return
  }

  const deletedMessage = data[0]
  let bucket = null
  let filePath = null

  if (deletedMessage.message_type === 'image') {
    bucket = 'chat-images'
  } else if (deletedMessage.message_type === 'voice') {
    bucket = 'voice-messages'
  }

  if (bucket && deletedMessage.content) {
    try {
      const url = new URL(deletedMessage.content)
      const marker = `/storage/v1/object/public/${bucket}/`

      if (url.pathname.includes(marker)) {
        const path = decodeURIComponent(
          url.pathname.split(marker)[1]
        )

        if (path.startsWith(`${session.user.id}/`)) {
          filePath = path
        }
      }
    } catch (error) {
      console.error('Message media URL parsing error:', error)
    }
  }

  setMessages((old) => old.filter((m) => m.id !== messageId))

  if (bucket && filePath) {
    const { error: storageError } = await supabase.storage
      .from(bucket)
      .remove([filePath])

    if (storageError) {
      console.error('Message media cleanup error:', storageError)
      showNotice('Message unsent, but its media could not be removed.')
      return
    }
  }

  showNotice('Message unsent.')
}

  const sendVoiceMessage = async (audioBlob) => {
    if (!selectedChat || !session?.user?.id) return
    if (audioBlob.size > 10 * 1024 * 1024) {
      showNotice('Voice message must be smaller than 10 MB.')
      return
    }
        setSendingVoice(true)
    let uploadedPath = null
    try {

      const ext = audioBlob.type.includes('ogg')
        ? 'ogg'
        : audioBlob.type.includes('mp4')
          ? 'mp4'
          : 'webm'
      const filePath = `${session.user.id}/${crypto.randomUUID()}.${ext}`
      const { error: uploadError } = await supabase.storage
        .from('voice-messages')
        .upload(filePath, audioBlob, { contentType: audioBlob.type || 'audio/webm', upsert: false })
      if (uploadError) throw uploadError
            uploadedPath = filePath
      const { data: urlData } = supabase.storage.from('voice-messages').getPublicUrl(filePath)
      const { error: insertError } = await supabase.from('direct_messages').insert({
        sender_id: session.user.id,
        receiver_id: selectedChat.id,
        content: urlData.publicUrl,
        message_type: 'voice',
      })
      if (insertError) throw insertError
      await loadMessages(selectedChat.id)
    } catch (error) {
      if (uploadedPath) {
        await supabase.storage.from('voice-messages').remove([uploadedPath])
      }
      showNotice('Voice sending failed: ' + error.message)
    } finally {
      setSendingVoice(false)
    }
  }

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder
      audioChunksRef.current = []
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data)
      }
      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType })
        stream.getTracks().forEach((t) => t.stop())
        await sendVoiceMessage(audioBlob)
      }
      recorder.start()
      setIsRecording(true)
    } catch (error) {
      showNotice('Microphone access failed: ' + error.message)
    }
  }

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  // WEBRTC CALLS
  
const createPeerConnection = async () => {
  const domain = import.meta.env.VITE_METERED_APP_DOMAIN
  const apiKey = import.meta.env.VITE_METERED_TURN_API_KEY

  if (!domain || !apiKey) {
    throw new Error('TURN server is not configured. Check your .env file.')
  }

  const response = await fetch(
    `https://${domain}/api/v1/turn/credentials?apiKey=${encodeURIComponent(apiKey)}`
  )

  if (!response.ok) {
    throw new Error('Unable to load TURN server configuration.')
  }

  const iceServers = await response.json()

  if (!Array.isArray(iceServers) || iceServers.length === 0) {
    throw new Error('Invalid TURN server configuration.')
  }

  const peer = new RTCPeerConnection({ iceServers })

  peer.onicecandidate = (event) => {
    if (event.candidate && callChannelRef.current) {
      callChannelRef.current.send({
        type: 'broadcast',
        event: 'ice-candidate',
        payload: { candidate: event.candidate, user_id: session.user.id },
      })
    }
  }

  peer.ontrack = (event) => setRemoteStream(event.streams[0])

  peer.onconnectionstatechange = () => {
    if (peer.connectionState === 'connected') setCallStatus('connected')
  }

  peerConnectionRef.current = peer
  return peer
}


  const startCall = async (type) => {
    try {
      if (!callChannelRef.current) {
        showNotice('Call connection is not ready yet.')
        return
      }
      setCallType(type)
      setCallStatus('calling')
      pendingIceCandidatesRef.current = []
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: type === 'video' })
      localStreamRef.current = stream
      setLocalStream(stream)
      const peer = await createPeerConnection()
      stream.getTracks().forEach((track) => peer.addTrack(track, stream))
      await callChannelRef.current.send({
        type: 'broadcast',
        event: 'incoming-call',
        payload: { user_id: session.user.id, call_type: type },
      })
      } catch (error) {
      cleanupCall()
      showNotice(error.message || 'Unable to start call.')
    }
  }

  const acceptCall = async () => {
    if (!incomingCall || !callChannelRef.current) return
    try {
      const type = incomingCall.call_type
      setCallType(type)
      setCallStatus('connecting')
      pendingIceCandidatesRef.current = []
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: type === 'video' })
      localStreamRef.current = stream
      setLocalStream(stream)
      const peer = await createPeerConnection()
      stream.getTracks().forEach((track) => peer.addTrack(track, stream))
      await callChannelRef.current.send({
        type: 'broadcast',
        event: 'call-accepted',
        payload: { user_id: session.user.id },
      })
      setIncomingCall(null)
      } catch (error) {
      cleanupCall()
      showNotice(error.message || 'Unable to accept call.')
    }
  }

 

  const rejectCall = async () => {
    await callChannelRef.current?.send({
      type: 'broadcast',
      event: 'call-rejected',
      payload: { user_id: session.user.id },
    })
    cleanupCall()
  }

  const endCall = async () => {
    await callChannelRef.current?.send({
      type: 'broadcast',
      event: 'call-ended',
      payload: { user_id: session.user.id },
    })
    cleanupCall()
  }

  const toggleMute = () => {
    const next = !isMuted
    localStreamRef.current?.getAudioTracks().forEach((t) => { t.enabled = !next })
    setIsMuted(next)
  }

  const toggleCamera = () => {
    const next = !isCameraOff
    localStreamRef.current?.getVideoTracks().forEach((t) => { t.enabled = !next })
    setIsCameraOff(next)
  }

  // REAL-TIME FEED, MESSAGES & NOTIFICATIONS
  const selectedChatRef = useRef(null)
  const loadMessagesRef = useRef(null)

  useEffect(() => {
    selectedChatRef.current = selectedChat
    loadMessagesRef.current = loadMessages
  })

  useEffect(() => {
    const myId = session?.user?.id
    if (!myId) return undefined

    const channel = supabase
      .channel(`vibe-live-${myId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'direct_messages', filter: `receiver_id=eq.${myId}` },
        (payload) => {
          const incoming = payload.new
          const open = selectedChatRef.current
          if (open && open.id === incoming.sender_id) {
            loadMessagesRef.current?.(open.id)
          } else {
            showNotice('New message received.')
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${myId}` },
        async (payload) => {
          const row = payload.new
          const { data: actor } = await supabase
            .from('profiles')
            .select('id, username, full_name, avatar_url')
            .eq('id', row.actor_id)
            .maybeSingle()

         if (notificationIdsRef.current.has(row.id)) return

notificationIdsRef.current.add(row.id)

setNotifications((old) => [
  {
    ...row,
    actorName: actor?.full_name || actor?.username || 'Someone',
    actorUsername: actor?.username || 'friend',
    actorAvatar: actor?.avatar_url || null,
  },
  ...old,
])

if (!row.is_read) {
  setUnreadCount((old) => old + 1)
}
        }
      )
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts' }, async (payload) => {
        const row = payload.new
        if (row.user_id === myId) return
        const { data: person } = await supabase
          .from('profiles')
          .select('id, username, full_name, avatar_url')
          .eq('id', row.user_id)
          .maybeSingle()
        setPosts((old) => (old.some((p) => p.id === row.id) ? old : [formatPost(row, person), ...old]))
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'posts' }, (payload) => {
        const row = payload.new
        setPosts((old) =>
          old.map((p) =>
            p.id === row.id
              ? {
                  ...p,
                  likes: row.likes_count ?? p.likes,
                  comments: row.comments_count ?? p.comments,
                }
              : p
          )
        )
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [session?.user?.id, showNotice])

  const openProfile = (userId) => {
    setProfileUserId(userId || session?.user?.id || null)
    setModalPost(null)
    setActive('Profile')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openPostModal = (post) => {
    setModalPost(post)
    if (!openComments.includes(post.id)) {
      setOpenComments((old) => [...old, post.id])
    }
    loadComments(post.id)
  }

  const navigateStory = (direction) => {
    const otherStories = stories.filter((s) => !s.own)
    const idx = otherStories.findIndex((s) => s.id === selectedStory?.id)
    const nextIdx = idx + direction
    if (nextIdx >= 0 && nextIdx < otherStories.length) {
      setSelectedStory(otherStories[nextIdx])
    } else {
      setSelectedStory(null)
    }
  }

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) showNotice(error.message)
  }

  const fallbackUser = useMemo(() => getUserDisplayFallback(session?.user), [session?.user])
  const myName = profile?.full_name || fallbackUser.full_name
  const myUsername = profile?.username || fallbackUser.username
  const myPostsCount = useMemo(
    () => posts.filter((p) => p.user_id === currentUserId).length,
    [posts, currentUserId]
  )

  const visiblePosts = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return posts
    return posts.filter((post) =>
      `${post.name} ${post.user} ${post.caption} ${post.location}`.toLowerCase().includes(q)
    )
  }, [posts, search])

  const otherStories = useMemo(() => stories.filter((s) => !s.own), [stories])

  if (authLoading) {
    return <CinematicLoader message="Syncing your universe…" />
  }

  if (!session) return <Auth />
  if (recovering) return <ResetPassword onDone={() => setRecovering(false)} />

  const sharedPostProps = {
    currentUserId: session.user.id,
    onLike: handleLikeClick,
    onToggleComments: toggleComments,
    onCommentInputChange: (postId, value) => setCommentInputs((old) => ({ ...old, [postId]: value })),
    onAddComment: addComment,
    onDeleteComment: deleteComment,
    onSetReplyingTo: setReplyingTo,
    onShare: handleSharePost,
    onDeletePost: deletePost,
    onOpenProfile: openProfile,
    onPreviewImage: setPreviewImage,
  }

  return (
    <div ref={shellRef} className={`app-shell ${theme === 'dark' ? 'dark-theme' : ''}`}>
      {/* Ambient gradient & subtle 3D scene */}
      <div className="vibe-ambient" aria-hidden="true" />
      <div className="cursor-spotlight" aria-hidden="true" />
      {webgl && (
        <ErrorBoundary fallback={null} silent>
          <Suspense fallback={null}>
            <VibeScene3D dark={theme === 'dark'} subtle />
          </Suspense>
        </ErrorBoundary>
      )}

      <div className="app-layer">
        {/* Desktop Collapsible Left Sidebar */}
        <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
          <div className="sidebar-head">
            <a
              href="#home"
              className="vibe-brand"
              onClick={(e) => {
                e.preventDefault()
                setActive('Home')
              }}
            >
              <span className="vibe-brand-mark">
                a<span className="vibe-brand-heart">♥</span>b
              </span>
              {!sidebarCollapsed && (
                <span className="vibe-brand-word">
                  vibe<span className="dot">.</span>
                </span>
              )}
            </a>

            <button
              type="button"
              className="collapse-btn"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
            </button>
          </div>

          {!sidebarCollapsed && <span className="sidebar-section-label">Your Space</span>}

          <nav className="side-menu" aria-label="Main navigation">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const isActive = active === id
              return (
                <button
                  key={id}
                  type="button"
                  className={`menu-item ${isActive ? 'active' : ''}`}
                  title={sidebarCollapsed ? label : undefined}
                  onClick={() => {
                    if (id === 'Profile') setProfileUserId(session.user.id)
                    setActive(id)
                  }}
                >
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active-pill"
                      className="menu-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="menu-item-inner">
                    <Icon size={19} />
                    {!sidebarCollapsed && <span>{label}</span>}
                    {id === 'Notifications' && unreadCount > 0 && (
                      <span className="menu-badge">{unreadCount}</span>
                    )}
                  </span>
                </button>
              )
            })}
          </nav>

          <div className="sidebar-bottom">
            <button
              type="button"
              className="sidebar-profile-btn"
              onClick={() => openProfile(session.user.id)}
              title={sidebarCollapsed ? myName : undefined}
            >
              <UserAvatar src={profile?.avatar_url} name={myName} size={38} online showPresence />
              {!sidebarCollapsed && (
                <span className="sidebar-profile-meta">
                  <strong>{myName}</strong>
                  <small>@{myUsername}</small>
                </span>
              )}
            </button>

            <button
              type="button"
              className="logout-btn"
              onClick={handleLogout}
              title={sidebarCollapsed ? 'Log out' : undefined}
            >
              <LogOut size={16} />
              {!sidebarCollapsed && <span>Log out</span>}
            </button>
          </div>
        </aside>

        {/* Main View Area */}
        <main className={`main-content ${sidebarCollapsed ? 'expanded' : ''} ${active === 'Reels' ? 'is-reels' : ''}`}>
          <header className="topbar">
            <a
              href="#home"
              className="vibe-brand topbar-mobile-brand"
              onClick={(e) => {
                e.preventDefault()
                setActive('Home')
              }}
            >
              <span className="vibe-brand-mark" style={{ fontSize: 22 }}>
                a<span className="vibe-brand-heart" style={{ fontSize: 13 }}>♥</span>b
              </span>
            </a>

            <div className="topbar-greeting">
              <span className="topbar-greeting-main">
                Good vibes, {firstName(myName)}
              </span>
              <span className="topbar-greeting-sub">
                <Sparkles size={11} style={{ color: 'var(--accent-cyan)' }} />
                <TypewriterText phrases={GREETING_PHRASES} />
              </span>
            </div>

            <div className="topbar-right">
              <span className="live-pill" title="Members online right now">
                <i className="live-pill-dot" />
                {onlineUsers.length} online
              </span>

              <div className="search-wrap">
                <span className="search-icon"><Search size={15} /></span>
                <input
                  className="search-input"
                  placeholder="Search people or posts…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search people or posts"
                />
                {search && (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <button
                type="button"
                className="btn-icon"
                onClick={toggleTheme}
                aria-label="Toggle dark and light theme"
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              </button>

              <button
                type="button"
                onClick={() => openProfile(session.user.id)}
                aria-label="Open your profile"
                style={{ borderRadius: '50%' }}
              >
                <UserAvatar src={profile?.avatar_url} name={myName} size={38} />
              </button>
            </div>
          </header>

          {!isSupabaseConfigured && (
            <div className="vibe-toast is-warning" style={{ position: 'static', marginBottom: 18, maxWidth: '100%' }}>
              Supabase environment variables are missing. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to connect live data.
            </div>
          )}

          {/* View Switcher with Smooth Transitions */}
          <ErrorBoundary>
            <AnimatePresence mode="wait">
            {active === 'Settings' && (
  <SettingsView
    key="settings"
    theme={theme}
    onToggleTheme={toggleTheme}
    onLogout={handleLogout}
    profile={profile}
  />
)}
              {active === 'Messages' && (
                <MessagesView
                  key="messages"
                  currentUserId={session.user.id}
                  people={suggestedUsers}
                  onlineUsers={onlineUsers}
                  selectedChat={selectedChat}
                  messages={messages}
                  messageReactions={messageReactions}
                  messageInput={messageInput}
                  sendingMessage={sendingMessage}
                  sendingImage={sendingImage}
                  sendingVoice={sendingVoice}
                  isRecording={isRecording}
                  isOtherTyping={isOtherTyping}
                  callStatus={callStatus}
                  onSelectChat={(person) => {
                    setSelectedChat(person)
                    loadMessages(person.id)
                  }}
                  onClearChat={() => setSelectedChat(null)}
                  onMessageInputChange={handleTyping}
                  onSendMessage={sendMessage}
                  onSendImage={sendImageMessage}
                  onStartVoice={startVoiceRecording}
                  onStopVoice={stopVoiceRecording}
                  onDeleteMessage={deleteMessage}
                  onReact={handleMessageReaction}
                  onStartCall={startCall}
                  onPreviewImage={setPreviewImage}
                  onOpenProfile={openProfile}
                />
              )}

              {active === 'Reels' && (
                <ReelsView
                  key="reels"
                  posts={posts}
                  liked={liked}
                  onLike={handleLikeClick}
                  onOpenComments={openPostModal}
                  onShare={handleSharePost}
                  onOpenProfile={openProfile}
                  onCreateReel={() => {
                    setActive('Home')
                    setTimeout(() => {
                      document.getElementById('create-post')?.scrollIntoView({ behavior: 'smooth' })
                    }, 180)
                  }}
                />
              )}

              {active === 'Explore' && (
                <ExploreView
                  key="explore"
                  posts={posts}
                  loading={loading}
                  search={search}
                  onOpenPost={openPostModal}
                />
              )}

              {active === 'Notifications' && (
                <NotificationsView
                  key="notifications"
                  notifications={notifications}
                  unreadCount={unreadCount}
                  onMarkRead={markNotificationRead}
                  onMarkAllRead={markAllNotificationsRead}
                  onOpenProfile={openProfile}
                />
              )}

              {active === 'Profile' && (
                <Profile
                  key={`profile-${profileUserId || session.user.id}`}
                  userId={profileUserId || session.user.id}
                  currentUserId={session.user.id}
                  onlineUsers={onlineUsers}
                  following={following}
                  onToggleFollow={toggleFollow}
                  onStartMessage={(person) => {
                    setSelectedChat(person)
                    loadMessages(person.id)
                    setActive('Messages')
                  }}
                  onBack={() => setActive('Home')}
                  onProfileUpdated={(updated) => {
                    if (updated?.id === session.user.id) {
                      setProfile(updated)
                      setPosts((old) =>
                        old.map((p) =>
                          p.user_id === updated.id
                            ? {
                                ...p,
                                name: updated.full_name || updated.username,
                                user: updated.username,
                                avatar_url: updated.avatar_url || null,
                              }
                            : p
                        )
                      )
                    }
                  }}
                  onOpenPost={openPostModal}
                />
              )}

              {active === 'Home' && (
                <motion.div
                  key="home"
                  className="home-grid"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <section className="feed-column">
                    {/* Stories Carousel */}
                    <div className="glass-panel stories-card">
                      <div className="section-heading">
                        <h3>Stories</h3>
                        <span>{otherStories.length} active</span>
                      </div>

                      <div className="stories-rail">
                        <label className="story-item" htmlFor="story-upload">
                          <div className="story-ring own">
                            <div className="story-ring-inner">
                              <Plus size={22} className="story-plus-icon" />
                            </div>
                          </div>
                          <span>{uploadingStory ? 'Uploading…' : 'Your story'}</span>
                        </label>
                        <input
                          id="story-upload"
                          type="file"
                          accept="image/*,video/*"
                          hidden
                          disabled={uploadingStory}
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            if (file) uploadStory(file)
                            e.target.value = ''
                          }}
                        />

                        {otherStories.map((story) => (
                          <button
                            type="button"
                            key={story.id}
                            className="story-item"
                            onClick={() => setSelectedStory(story)}
                          >
                            <div className="story-ring">
                              <div className="story-ring-inner">
                                <UserAvatar src={story.avatar_url} name={story.name} size={54} />
                              </div>
                            </div>
                            <span>{firstName(story.name)}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Create Post Card */}
                    <div className="glass-panel create-card" id="create-post">
                      <div className="create-top">
                        <UserAvatar src={profile?.avatar_url} name={myName} size={44} />
                        <textarea
                          className="create-textarea"
                          placeholder={`What's lighting up your universe, ${firstName(myName)}?`}
                          value={caption}
                          onChange={(e) => setCaption(e.target.value)}
                        />
                      </div>

                      <div className="create-location-row">
                        <MapPin size={14} />
                        <input
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="Add location (optional)"
                        />
                      </div>

                      {mediaPreview && (
                        <div className="create-preview-box">
                          {mediaFile?.type.startsWith('video/') ? (
                            <video src={mediaPreview} controls />
                          ) : (
                            <img src={mediaPreview} alt="Post upload preview" />
                          )}
                          <button
                            type="button"
                            className="create-preview-remove"
                            aria-label="Remove media"
                            onClick={() => {
                              URL.revokeObjectURL(mediaPreview)
                              setMediaFile(null)
                              setMediaPreview('')
                              const input = document.getElementById('post-media-input')
                              if (input) input.value = ''
                            }}
                          >
                            <X size={16} />
                          </button>
                        </div>
                      )}

                      <div className="create-actions">
                        <div className="create-tools">
                          <label className="create-tool-btn" htmlFor="post-media-input">
                            <ImageIcon size={15} style={{ color: 'var(--accent-cyan)' }} />
                            Photo / Video
                          </label>
                          <input
                            id="post-media-input"
                            type="file"
                            accept="image/*,video/*"
                            hidden
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (!file) return
                              if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
                                showNotice('Please select an image or video.')
                                e.target.value = ''
                                return
                              }
                              if (file.size > 50 * 1024 * 1024) {
                                showNotice('File must be smaller than 50 MB.')
                                e.target.value = ''
                                return
                              }
                              if (mediaPreview) URL.revokeObjectURL(mediaPreview)
                              setMediaFile(file)
                              setMediaPreview(URL.createObjectURL(file))
                            }}
                          />
                        </div>

                        <button
                          type="button"
                          className="btn-primary"
                          disabled={posting || (!caption.trim() && !mediaFile)}
                          onClick={createPost}
                        >
                          <Sparkles size={15} />
                          {posting ? 'Publishing…' : 'Share Vibe'}
                        </button>
                      </div>
                    </div>

                    <div className="feed-section-head">
                      <h3>Your Feed</h3>
                      <span>Latest from your community</span>
                    </div>

                    {loading && <FeedSkeleton count={3} />}

                    {!loading && visiblePosts.length === 0 && (
                      <div className="empty-state-card">
                        <div className="empty-state-icon"><Sparkles size={24} /></div>
                        <h3>No posts yet</h3>
                        <p>Share your first moment above and set the tone for your community.</p>
                      </div>
                    )}

                    {!loading &&
                      visiblePosts.map((post) => (
                        <PostCard
                          key={post.id}
                          post={post}
                          isLiked={liked.includes(post.id)}
                          isOnline={onlineUsers.includes(post.user_id)}
                          isCommentsOpen={openComments.includes(post.id)}
                          postComments={comments[post.id] || []}
                          commentInput={commentInputs[post.id] || ''}
                          replyingTo={replyingTo}
                          {...sharedPostProps}
                        />
                      ))}
                  </section>

                  {/* Right Sidebar */}
                  <aside className="right-column">
                    <div className="glass-panel mini-profile-card">
                      <div className="mini-profile-cover" />
                      <div className="mini-profile-content">
                        <Avatar3D
                          src={profile?.avatar_url}
                          name={myName}
                          size={78}
                          online
                          onClick={() => openProfile(session.user.id)}
                        />
                        <h3>{myName}</h3>
                        <span className="mini-profile-handle">@{myUsername}</span>

                        <div className="mini-profile-stats">
                          <div>
                            <strong><AnimatedNumber value={myPostsCount} /></strong>
                            <span>Posts</span>
                          </div>
                          <div>
                            <strong><AnimatedNumber value={followCounts.followers} /></strong>
                            <span>Followers</span>
                          </div>
                          <div>
                            <strong><AnimatedNumber value={followCounts.following} /></strong>
                            <span>Following</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="glass-panel suggestions-card">
                      <div className="section-heading">
                        <h3>People to follow</h3>
                        <button type="button" onClick={() => setActive('Explore')}>Explore</button>
                      </div>

                      {suggestedUsers.slice(0, 6).map((person) => {
                        const isFollowing = following.includes(person.id)
                        const isOnline = onlineUsers.includes(person.id)
                        return (
                          <div className="suggestion-row" key={person.id}>
                            <button
                              type="button"
                              className="suggestion-person"
                              onClick={() => openProfile(person.id)}
                            >
                              <UserAvatar
                                src={person.avatar_url}
                                name={person.full_name || person.username}
                                size={40}
                                online={isOnline}
                                showPresence={isOnline}
                              />
                              <span className="suggestion-meta">
                                <strong>{person.full_name || person.username}</strong>
                                <small>@{person.username || 'friend'}</small>
                              </span>
                            </button>

                            <button
                              type="button"
                              className={`follow-chip ${isFollowing ? 'is-following' : ''}`}
                              onClick={() => toggleFollow(person.id)}
                            >
                              {isFollowing ? 'Following' : 'Follow'}
                            </button>
                          </div>
                        )
                      })}

                      {suggestedUsers.length === 0 && (
                        <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                          Invite your friends to join A❤️B Vibe!
                        </p>
                      )}
                    </div>

                    <p className="rail-footer">
                      About · Help · Privacy · Terms
                      <br />© 2026 A❤️B Vibe
                    </p>
                  </aside>
                </motion.div>
              )}
            </AnimatePresence>
          </ErrorBoundary>
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {NAV_ITEMS.filter((item) => item.id !== 'Notifications').map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`mobile-nav-btn ${active === id ? 'active' : ''}`}
              aria-label={label}
              onClick={() => {
                if (id === 'Profile') setProfileUserId(session.user.id)
                setActive(id)
              }}
            >
              <Icon size={20} />
            </button>
          ))}
          <button
            type="button"
            className={`mobile-nav-btn ${active === 'Notifications' ? 'active' : ''}`}
            aria-label="Notifications"
            onClick={() => setActive('Notifications')}
          >
            <Bell size={20} />
            {unreadCount > 0 && <span className="mobile-nav-badge">{unreadCount}</span>}
          </button>
        </nav>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {notice && (
          <motion.div
            className="vibe-toast"
            role="status"
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.96 }}
            transition={{ duration: 0.22 }}
          >
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice('')} aria-label="Dismiss notification">
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Story Viewer Overlay */}
      <AnimatePresence>
        {selectedStory && (
          <StoryViewer
            story={selectedStory}
            stories={stories}
            onNavigate={navigateStory}
            onClose={() => setSelectedStory(null)}
          />
        )}
      </AnimatePresence>

      {/* Post Lightbox Modal */}
      <AnimatePresence>
        {modalPost && (
          <PostModal
            post={modalPost}
            isLiked={liked.includes(modalPost.id)}
            isOnline={onlineUsers.includes(modalPost.user_id)}
            isCommentsOpen
            postComments={comments[modalPost.id] || []}
            commentInput={commentInputs[modalPost.id] || ''}
            replyingTo={replyingTo}
            onClose={() => setModalPost(null)}
            {...sharedPostProps}
          />
        )}
      </AnimatePresence>

      {/* Image Preview Lightbox */}
      <AnimatePresence>
        {previewImage && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewImage(null)}
          >
            <div className="lightbox-toolbar" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="btn-secondary"
                onClick={downloadPreviewImage}
              >
                <Download size={15} /> Download
              </button>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setPreviewImage(null)}
                aria-label="Close preview"
              >
                <X size={18} />
              </button>
            </div>
            <motion.img
              className="image-lightbox-img"
              src={previewImage}
              alt="Full-size preview"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* WebRTC Voice / Video Call Overlay */}
      <AnimatePresence>
        {(incomingCall || callStatus !== 'idle') && (
          <CallOverlay
            incomingCall={incomingCall}
            callStatus={callStatus}
            callType={callType}
            peer={selectedChat}
            isMuted={isMuted}
            isCameraOff={isCameraOff}
            remoteVideoRef={remoteVideoRef}
            localVideoRef={localVideoRef}
            remoteAudioRef={remoteAudioRef}
            onAccept={acceptCall}
            onReject={rejectCall}
            onToggleMute={toggleMute}
            onToggleCamera={toggleCamera}
            onEnd={endCall}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

export default App

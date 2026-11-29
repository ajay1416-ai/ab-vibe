
import { useEffect, useState, useRef } from 'react'
import { supabase } from './supabase.js'
import Auth from './Auth.jsx'
import Profile from './Profile.jsx'
import './App.css'

const stories = [
  { name: 'Your story', avatar: '+', own: true },
  { name: 'Priya', avatar: 'PS' },
  { name: 'Rahul', avatar: 'RK' },
  { name: 'Sneha', avatar: 'SR' },
  { name: 'Arun', avatar: 'AM' },
  { name: 'Meera', avatar: 'MK' },
]

const suggestions = [
  { name: 'Priya Sharma', username: 'priya_sharma', avatar: 'PS' },
  { name: 'Rahul Kumar', username: 'rahul_k', avatar: 'RK' },
  { name: 'Sneha R', username: 'sneha_vibes', avatar: 'SR' },
]

const menu = [
  ['⌂', 'Home'],
  ['▶', 'Reels'],
  ['⌕', 'Explore'],
  ['♡', 'Notifications'],
  ['✉', 'Messages'],
  ['＋', 'Create'],
  ['◉', 'Profile'],
]

function App() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  useEffect(() => {
  let mounted = true

  const loadSession = async () => {
    const { data, error } = await supabase.auth.getSession()

    if (error) {
      console.error('Session error:', error)
    }

    if (mounted) {
      setSession(data?.session || null)
      setAuthLoading(false)
    }
  }

  loadSession()

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, nextSession) => {
    setSession(nextSession)
    setAuthLoading(false)
  })

  return () => {
    mounted = false
    subscription.unsubscribe()
  }
}, [])
  const [theme, setTheme] = useState(() => {
  return localStorage.getItem('vibe-theme') || 'light'
})

useEffect(() => {
  localStorage.setItem('vibe-theme', theme)
}, [theme])

const toggleTheme = () => {
  setTheme((current) => current === 'light' ? 'dark' : 'light')
}
  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
 
  const [liked, setLiked] = useState([])
  const [stories, setStories] = useState([])
const [uploadingStory, setUploadingStory] = useState(false)
const [selectedStory, setSelectedStory] = useState(null)
const [active, setActive] = useState('Home')
useEffect(() => {
  if (active !== 'Reels') return

  const container = document.querySelector('.reels-feed')
  if (!container) return

  const videos = container.querySelectorAll('video')

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const video = entry.target

        if (entry.isIntersecting) {
          videos.forEach((otherVideo) => {
            if (otherVideo !== video) otherVideo.pause()
          })

          video.play().catch(() => {})
        } else {
          video.pause()
        }
      })
    },
    { root: container, threshold: 0.65 }
  )

  videos.forEach((video) => observer.observe(video))

  return () => {
    observer.disconnect()
    videos.forEach((video) => video.pause())
  }
}, [active, posts])


  const [caption, setCaption] = useState('')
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
const [followCounts, setFollowCounts] = useState({

  followers: 0,
  following: 0,
})
const [notifications, setNotifications] = useState([])
const [unreadCount, setUnreadCount] = useState(0)
const [selectedChat, setSelectedChat] = useState(null)
const [messages, setMessages] = useState([])
const [onlineUsers, setOnlineUsers] = useState([])
const [messageInput, setMessageInput] = useState('')
const [sendingMessage, setSendingMessage] = useState(false)

const [sendingImage, setSendingImage] = useState(false)
const [previewImage, setPreviewImage] = useState(null)
const [isOtherTyping, setIsOtherTyping] = useState(false)
const typingChannelRef = useRef(null)
const typingTimeoutRef = useRef(null)
const [isRecording, setIsRecording] = useState(false)
const [sendingVoice, setSendingVoice] = useState(false)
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
useEffect(() => {
  if (remoteVideoRef.current) {
    remoteVideoRef.current.srcObject = remoteStream || null
  }

  if (localVideoRef.current) {
    localVideoRef.current.srcObject = localStream || null
  }

  if (remoteAudioRef.current) {
    remoteAudioRef.current.srcObject = remoteStream || null
  }
}, [remoteStream, localStream])

const mediaRecorderRef = useRef(null)
const audioChunksRef = useRef([])
const downloadPreviewImage = async () => {
  if (!previewImage) return

  try {
    const response = await fetch(previewImage)
    if (!response.ok) throw new Error('Download failed')

    const blob = await response.blob()
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = `chat-image-${Date.now()}.jpg`

    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Image download error:', error)
    alert('Image download failed')
  }
}

// TYPING INDICATOR CHANNEL
useEffect(() => {
  if (!session?.user?.id || !selectedChat?.id) {
    setIsOtherTyping(false)
    return
  }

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
      if (status === 'SUBSCRIBED') {
        typingChannelRef.current = channel
        console.log('Typing channel connected:', channelName)
      }
    })

  return () => {
    typingChannelRef.current = null
    setIsOtherTyping(false)
    supabase.removeChannel(channel)
  }
}, [session?.user?.id, selectedChat?.id])

// VOICE & VIDEO CALL SIGNALING CHANNEL
useEffect(() => {
  if (!session?.user?.id || !selectedChat?.id) return

  const myId = session.user.id
  const channelName = `call-${[myId, selectedChat.id].sort().join('-')}`

  const channel = supabase.channel(channelName, {
    config: {
      broadcast: {
        self: false,
      },
    },
  })

  callChannelRef.current = channel

  channel
    .on('broadcast', { event: 'incoming-call' }, ({ payload }) => {
      if (payload.user_id !== myId) {
        setIncomingCall(payload)
      }
    })
    .on('broadcast', { event: 'call-ended' }, ({ payload }) => {
      if (payload.user_id !== myId) {
        setCallStatus('idle')
        setIncomingCall(null)
      }
    })
    .on('broadcast', { event: 'call-rejected' }, ({ payload }) => {
      if (payload.user_id !== myId) {
        setCallStatus('idle')
        setIncomingCall(null)
        setNotice('Call was declined.')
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
      payload: {
        offer,
        user_id: myId,
      },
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
    await peer.setRemoteDescription(
      new RTCSessionDescription(payload.offer)
    )

    for (const candidate of pendingIceCandidatesRef.current) {
      await peer.addIceCandidate(new RTCIceCandidate(candidate))
    }
    pendingIceCandidatesRef.current = []

    const answer = await peer.createAnswer()
    await peer.setLocalDescription(answer)

    await channel.send({
      type: 'broadcast',
      event: 'answer',
      payload: {
        answer,
        user_id: myId,
      },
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
    await peer.setRemoteDescription(
      new RTCSessionDescription(payload.answer)
    )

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
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        console.log('Call channel connected:', channelName)
      }
    })

  return () => {
    callChannelRef.current = null
    supabase.removeChannel(channel)
  }
}, [session?.user?.id, selectedChat?.id])
// LOAD MY PROFILE AND POSTS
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
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle()

      if (profileError) throw profileError

      setProfile(profileData)

      const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false })

      if (postsError) throw postsError

      const userIds = [
        ...new Set((postsData || []).map((post) => post.user_id))
      ]

      let people = []

      if (userIds.length > 0) {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, username, full_name')
          .in('id', userIds)

        if (error) throw error
        people = data || []
      }

      const peopleMap = Object.fromEntries(
        people.map((person) => [person.id, person])
      )

      setPosts(
        (postsData || []).map((post) =>
          formatPost(post, peopleMap[post.user_id])
        )
      )

      const { data: myLikes, error: likesError } = await supabase
        .from('post_likes')
        .select('post_id')
        .eq('user_id', session.user.id)

      if (likesError) throw likesError

      setLiked((myLikes || []).map((item) => item.post_id))
    } catch (error) {
      console.error('Profile and posts loading error:', error)
      setNotice('Loading failed: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  loadProfileAndPosts()
}, [session])
// LOAD SUGGESTED USERS
useEffect(() => {
  const loadSuggestedUsers = async () => {
    if (!session?.user?.id) {
      setSuggestedUsers([])
      return
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('id, username, full_name')
      .neq('id', session.user.id)
      .order('username', { ascending: true })

    if (error) {
      setNotice('Users loading error: ' + error.message)
      return
    }

    setSuggestedUsers(data || [])
  }

  loadSuggestedUsers()
}, [session])
// LOAD ACTIVE STORIES
useEffect(() => {
  const loadStories = async () => {
    if (!session?.user?.id) {
      setStories([])
      return
    }

    const { data, error } = await supabase
      .from('stories')
      .select('*')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })

    if (error) {
      setNotice('Stories loading error: ' + error.message)
      return
    }

    const userIds = [...new Set((data || []).map((story) => story.user_id))]

    let people = []

    if (userIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, username, full_name')
        .in('id', userIds)

      people = profiles || []
    }

    const peopleMap = Object.fromEntries(
      people.map((person) => [person.id, person])
    )

    setStories(
      (data || []).map((story) => ({
        ...story,
        name:
          peopleMap[story.user_id]?.full_name ||
          peopleMap[story.user_id]?.username ||
          'Community member',
        username: peopleMap[story.user_id]?.username || 'friend',
        own: story.user_id === session.user.id,
      }))
    )
  }

  loadStories()
}, [session])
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
      setNotice('Notifications error: ' + error.message)
      return
    }

    const rows = data || []
    const actorIds = [...new Set(rows.map((item) => item.actor_id))]

    let people = []

    if (actorIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, username, full_name')
        .in('id', actorIds)

      people = profiles || []
    }

    const peopleMap = Object.fromEntries(
      people.map((person) => [person.id, person])
    )

    const formatted = rows.map((item) => ({
      ...item,
      actorName:
        peopleMap[item.actor_id]?.full_name ||
        peopleMap[item.actor_id]?.username ||
        'Someone',
      actorUsername:
        peopleMap[item.actor_id]?.username || 'friend',
    }))

    setNotifications(formatted)
    setUnreadCount(rows.filter((item) => !item.is_read).length)
  }

  loadNotifications()
}, [session])
const uploadStory = async (file) => {
  if (!file || !session?.user?.id) return

  if (
    !file.type.startsWith('image/') &&
    !file.type.startsWith('video/')
  ) {
    setNotice('Please select an image or video.')
    return
  }

  if (file.size > 50 * 1024 * 1024) {
    setNotice('Story must be smaller than 50 MB.')
    return
  }

  setUploadingStory(true)
  setNotice('')

  let uploadedPath = null

  try {
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const filePath = `${session.user.id}/${crypto.randomUUID()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from('stories')
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) throw uploadError

    uploadedPath = filePath

    const { data: urlData } = supabase.storage
      .from('stories')
      .getPublicUrl(filePath)

    const { error: insertError } = await supabase
      .from('stories')
      .insert({
        user_id: session.user.id,
        media_url: urlData.publicUrl,
        media_type: file.type.startsWith('video/') ? 'video' : 'image',
      })

    if (insertError) throw insertError

    const { data: profileData } = await supabase
      .from('profiles')
      .select('username, full_name')
      .eq('id', session.user.id)
      .maybeSingle()

    const { data: updatedStories, error: loadError } = await supabase
      .from('stories')
      .select('*')
      .gt('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })

    if (loadError) throw loadError

    const userIds = [...new Set((updatedStories || []).map((story) => story.user_id))]

    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, username, full_name')
      .in('id', userIds)

    const peopleMap = Object.fromEntries(
      (profiles || []).map((person) => [person.id, person])
    )

    setStories(
      (updatedStories || []).map((story) => ({
        ...story,
        name:
          peopleMap[story.user_id]?.full_name ||
          peopleMap[story.user_id]?.username ||
          'Community member',
        username: peopleMap[story.user_id]?.username || 'friend',
        own: story.user_id === session.user.id,
      }))
    )

    setNotice('Your story is live! ❤️')
  } catch (error) {
    if (uploadedPath) {
      await supabase.storage.from('stories').remove([uploadedPath])
    }

    setNotice('Story upload failed: ' + error.message)
  } finally {
    setUploadingStory(false)
  }
}
const createPost = async () => {
  const cleanCaption = caption.trim()

  if (!cleanCaption && !mediaFile) {
    setNotice('Add a caption or choose a photo/video.')
    return
  }

  if (!session?.user?.id) {
    setNotice('Please login first.')
    return
  }

  setPosting(true)
  setNotice('')

  let uploadedPath = null

  try {
    let imageUrl = null
    let mediaType = null

    if (mediaFile) {
      const extension = mediaFile.name.split('.').pop()
      const filePath =
        `${session.user.id}/${crypto.randomUUID()}.${extension}`

      const { error: uploadError } = await supabase.storage
        .from('post-media')
        .upload(filePath, mediaFile, {
          cacheControl: '3600',
          upsert: false,
          contentType: mediaFile.type
        })

      if (uploadError) throw uploadError

      uploadedPath = filePath

      const { data: publicData } = supabase.storage
        .from('post-media')
        .getPublicUrl(filePath)

      imageUrl = publicData.publicUrl
      mediaType = mediaFile.type.startsWith('video/')
        ? 'video'
        : 'image'
    }

    const { data, error } = await supabase
      .from('posts')
      .insert([{
        user_id: session.user.id,
        caption: cleanCaption,
        image_url: imageUrl,
        media_type: mediaType
      }])
      .select()
      .single()

    if (error) throw error

    setPosts((current) => [
  formatPost(data, {
    full_name: profile?.full_name || 'Ajay Kumar',
    username: profile?.username || 'ajay',
  }),
  ...current
])

    if (mediaPreview) {
      URL.revokeObjectURL(mediaPreview)
    }

    setCaption('')
    setMediaFile(null)
    setMediaPreview('')

    const fileInput = document.getElementById('post-media-input')
    if (fileInput) fileInput.value = ''

    setNotice('Your post is live! ❤️')

  } catch (error) {
    if (uploadedPath) {
      await supabase.storage
        .from('post-media')
        .remove([uploadedPath])
    }

    setNotice('Post failed: ' + error.message)

  } finally {
    setPosting(false)
  }
}


  const loadComments = async (postId) => {
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true })

    if (error) {
      setNotice('Comments error: ' + error.message)
      return
    }

    const userIds = [...new Set((data || []).map((c) => c.user_id))]

    const { data: people } = await supabase
      .from('profiles')
      .select('id, username, full_name')
      .in('id', userIds)

    const peopleMap = Object.fromEntries(
      (people || []).map((person) => [person.id, person])
    )

    const formatted = (data || []).map((comment) => ({
      ...comment,
      username: peopleMap[comment.user_id]?.username || 'friend',
      full_name: peopleMap[comment.user_id]?.full_name || 'Community member',
      avatar: initials(
        peopleMap[comment.user_id]?.full_name || 'CM'
      ),
    }))

    setComments((old) => ({
      ...old,
      [postId]: formatted,
    }))
    return formatted
  }

  const addComment = async (postId, parentId = null) => {
    const text = (commentInputs[postId] || '').trim()

    if (!text) return

    if (!session?.user?.id) {
      setNotice('Please login first.')
      return
    }

    const { error } = await supabase
      .from('comments')
      .insert({
        post_id: postId,
        user_id: session.user.id,
        parent_id: parentId,
        content: text,
      })

    if (error) {
      setNotice('Comment failed: ' + error.message)
      return
    }
    const { data: postOwner } = await supabase
  .from('posts')
  .select('user_id')
  .eq('id', postId)
  .single()

if (postOwner) {
  await createNotification({
    recipientId: postOwner.user_id,
    type: 'comment',
    postId,
  })
}

    setCommentInputs((old) => ({
      ...old,
      [postId]: '',
    }))

    setReplyingTo(null)

    const updatedComments = await loadComments(postId)

if (updatedComments) {
  setPosts((old) =>
    old.map((post) =>
      post.id === postId
        ? {
            ...post,
            comments: updatedComments.length,
          }
        : post
    )
  )
}
  }
const deleteComment = async (commentId, postId) => {
  const { error } = await supabase
    .from('comments')
    .delete()
    .eq('id', commentId)
    .eq('user_id', session.user.id)

  if (error) {
    setNotice('Delete failed: ' + error.message)
    return
  }

  const updatedComments = await loadComments(postId)

  if (updatedComments) {
    setPosts((old) =>
      old.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: updatedComments.filter(
                (comment) => !comment.parent_id
              ).length,
            }
          : post
      )
    )
  }

  setNotice('Comment deleted successfully ❤️')
}
  const toggleLike = async (id) => {
    if (!session?.user?.id) return

    const isLiked = liked.includes(id)

    if (isLiked) {
      const { error } = await supabase
        .from('post_likes')
        .delete()
        .eq('post_id', id)
        .eq('user_id', session.user.id)

      if (error) {
        setNotice('Unlike failed: ' + error.message)
        return
      }

      setLiked((old) => old.filter((item) => item !== id))
    } else {
      const { error } = await supabase
        .from('post_likes')
        .insert({
          post_id: id,
          user_id: session.user.id,
        })

      if (error) {
        setNotice('Like failed: ' + error.message)
        return
      }

      setLiked((old) => [...old, id])
      const likedPost = posts.find((post) => post.id === id)

if (likedPost) {
  const { data: postOwner } = await supabase
    .from('posts')
    .select('user_id')
    .eq('id', id)
    .single()

  if (postOwner) {
    await createNotification({
      recipientId: postOwner.user_id,
      type: 'like',
      postId: id,
    })
  }
}
    }

    const { count, error } = await supabase
      .from('post_likes')
      .select('*', { count: 'exact', head: true })
      .eq('post_id', id)

    if (!error) {
      setPosts((old) =>
        old.map((post) =>
          post.id === id
            ? { ...post, likes: count || 0 }
            : post
        )
      )
    }
  }

const createNotification = async ({
  recipientId,
  type,
  postId = null,
}) => {
  if (!session?.user?.id) return
  if (recipientId === session.user.id) return

  const { error } = await supabase
    .from('notifications')
    .insert({
      recipient_id: recipientId,
      actor_id: session.user.id,
      type,
      post_id: postId,
    })

  if (error) {
    console.error('Notification error:', error.message)
  }
}

const toggleFollow = async (userId) => {
  if (!session?.user?.id) return

  const isFollowing = following.includes(userId)

  if (isFollowing) {
    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('follower_id', session.user.id)
      .eq('following_id', userId)

    if (error) {
      setNotice('Unfollow failed: ' + error.message)
      return
    }

    setFollowing((old) => old.filter((id) => id !== userId))

    setFollowCounts((old) => ({
      ...old,
      following: Math.max(0, old.following - 1),
    }))

    setNotice('Unfollowed successfully.')
  } else {
    const { error } = await supabase
      .from('follows')
      .insert({
        follower_id: session.user.id,
        following_id: userId,
      })

    if (error) {
      setNotice('Follow failed: ' + error.message)
      return
    }

    setFollowing((old) => [...old, userId])

    setFollowCounts((old) => ({
      ...old,
      following: old.following + 1,
    }))

    setNotice('Following successfully! ❤️')
    await createNotification({
  recipientId: userId,
  type: 'follow',
})
  }
}

const markNotificationRead = async (notificationId) => {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .eq('recipient_id', session.user.id)

  if (error) {
    setNotice('Could not mark notification as read.')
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

const loadMessages = async (userId) => {
  if (!session?.user?.id || !userId) return

  const myId = session.user.id

  const { data, error } = await supabase
    .from('direct_messages')
    .select('*')
    .or(
      `and(sender_id.eq.${myId},receiver_id.eq.${userId}),and(sender_id.eq.${userId},receiver_id.eq.${myId})`
    )
    .order('created_at', { ascending: true })

  if (error) {
    setNotice('Messages loading error: ' + error.message)
    return
  }
// Mark received messages as read
await supabase
  .from('direct_messages')
  .update({ is_read: true })
  .eq('sender_id', userId)
  .eq('receiver_id', myId)
  .eq('is_read', false)

  setMessages(data || [])
}
const handleTyping = async (value) => {
  if (!selectedChat || !session?.user?.id) return

  const channel = typingChannelRef.current
  if (!channel) return

  await channel.send({
    type: 'broadcast',
    event: 'typing',
    payload: {
      user_id: session.user.id,
      is_typing: value.trim().length > 0,
    },
  })

  clearTimeout(typingTimeoutRef.current)

  if (value.trim()) {
    typingTimeoutRef.current = setTimeout(() => {
      channel.send({
        type: 'broadcast',
        event: 'typing',
        payload: {
          user_id: session.user.id,
          is_typing: false,
        },
      })
    }, 1500)
  }
}
// CREATE WEBRTC PEER CONNECTION
const createPeerConnection = () => {
  const peer = new RTCPeerConnection({
    iceServers: [
      {
        urls: 'stun:stun.l.google.com:19302',
      },
    ],
  })

  peer.onicecandidate = (event) => {
    if (event.candidate && callChannelRef.current) {
      callChannelRef.current.send({
        type: 'broadcast',
        event: 'ice-candidate',
        payload: {
          candidate: event.candidate,
          user_id: session.user.id,
        },
      })
    }
  }

  peer.ontrack = (event) => {
    setRemoteStream(event.streams[0])
  }

  peer.onconnectionstatechange = () => {
  const state = peer.connectionState

  console.log('Call connection:', state)

  if (state === 'connected') {
    setCallStatus('connected')
  }

  if (state === 'failed' || state === 'disconnected' || state === 'closed') {
    console.log('Call connection:', state)
  }
}

  peerConnectionRef.current = peer

  return peer
}
const startCall = async (type) => {
  try {
    if (!callChannelRef.current) {
      setNotice('Call connection is not ready. Try again.')
      return
    }

    setCallType(type)
    setCallStatus('calling')
    pendingIceCandidatesRef.current = []

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: type === 'video',
    })

    localStreamRef.current = stream
    setLocalStream(stream)

    const peer = createPeerConnection()

    stream.getTracks().forEach((track) => {
      peer.addTrack(track, stream)
    })

    await callChannelRef.current.send({
      type: 'broadcast',
      event: 'incoming-call',
      payload: {
        user_id: session.user.id,
        call_type: type,
      },
    })
  } catch (error) {
    console.error('Start call error:', error)
    setCallStatus('idle')
    setNotice(error.message || 'Unable to start call.')
  }
}
const acceptCall = async () => {
  if (!incomingCall || !callChannelRef.current) return

  try {
    const type = incomingCall.call_type

    setCallType(type)
    setCallStatus('connecting')
    pendingIceCandidatesRef.current = []

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: type === 'video',
    })

    localStreamRef.current = stream
    setLocalStream(stream)

    const peer = createPeerConnection()

    stream.getTracks().forEach((track) => {
      peer.addTrack(track, stream)
    })

    await callChannelRef.current.send({
      type: 'broadcast',
      event: 'call-accepted',
      payload: {
        user_id: session.user.id,
      },
    })

    setIncomingCall(null)
  } catch (error) {
    console.error('Accept call error:', error)
    setCallStatus('idle')
    setNotice(error.message || 'Unable to accept call.')
  }
}
const cleanupCall = () => {
  if (peerConnectionRef.current) {
    peerConnectionRef.current.close()
    peerConnectionRef.current = null
  }

  if (localStreamRef.current) {
    localStreamRef.current.getTracks().forEach((track) => track.stop())
    localStreamRef.current = null
  }

  setLocalStream(null)
  setRemoteStream(null)
  setIncomingCall(null)
  setCallType(null)
  setCallStatus('idle')
  setIsMuted(false)
  setIsCameraOff(false)
  pendingIceCandidatesRef.current = []
}

const rejectCall = async () => {
  if (callChannelRef.current) {
    await callChannelRef.current.send({
      type: 'broadcast',
      event: 'call-rejected',
      payload: {
        user_id: session.user.id,
      },
    })
  }

  cleanupCall()
}
const toggleMute = () => {
  const audioTracks =
    localStreamRef.current?.getAudioTracks() || []

  const nextMuted = !isMuted

  audioTracks.forEach((track) => {
    track.enabled = !nextMuted
  })

  setIsMuted(nextMuted)
}

const toggleCamera = () => {
  const videoTracks =
    localStreamRef.current?.getVideoTracks() || []

  const nextOff = !isCameraOff

  videoTracks.forEach((track) => {
    track.enabled = !nextOff
  })

  setIsCameraOff(nextOff)
}

const endCall = async () => {
  if (callChannelRef.current) {
    await callChannelRef.current.send({
      type: 'broadcast',
      event: 'call-ended',
      payload: {
        user_id: session.user.id,
      },
    })
  }

  cleanupCall()
}
const sendMessage = async () => {
  const text = messageInput.trim()

  if (!text || !selectedChat || !session?.user?.id) return

  setSendingMessage(true)

  const { error } = await supabase
    .from('direct_messages')
    .insert({
      sender_id: session.user.id,
      receiver_id: selectedChat.id,
      content: text,
    })

  if (error) {
    setNotice('Message failed: ' + error.message)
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
    setNotice('Please select an image.')
    return
  }

  if (file.size > 10 * 1024 * 1024) {
    setNotice('Image must be smaller than 10 MB.')
    return
  }

  setSendingImage(true)
  setNotice('')

  let uploadedPath = null

  try {
    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const filePath = `${session.user.id}/${crypto.randomUUID()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from('chat-images')
      .upload(filePath, file, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) throw uploadError
    uploadedPath = filePath

    const { data: urlData } = supabase.storage
      .from('chat-images')
      .getPublicUrl(filePath)

    const { error: insertError } = await supabase
      .from('direct_messages')
      .insert({
        sender_id: session.user.id,
        receiver_id: selectedChat.id,
        content: urlData.publicUrl,
        message_type: 'image',
      })

    if (insertError) throw insertError

    await loadMessages(selectedChat.id)
  } catch (error) {
    if (uploadedPath) {
      await supabase.storage.from('chat-images').remove([uploadedPath])
    }

    console.error('Image message error:', error)
    setNotice('Image sending failed: ' + error.message)
  } finally {
    setSendingImage(false)
  }
}

const deleteMessage = async (messageId) => {
  if (!session?.user?.id) return

  const confirmed = window.confirm(
    'Are you sure you want to unsend this message?'
  )

  if (!confirmed) return

  const { data, error } = await supabase
    .from('direct_messages')
    .delete()
    .eq('id', messageId)
    .eq('sender_id', session.user.id)
    .select()

  if (error) {
    setNotice('Message delete failed: ' + error.message)
    console.error('Delete error:', error)
    return
  }

  if (!data || data.length === 0) {
    setNotice('No message deleted. Check message ownership or RLS policy.')
    console.log('No rows deleted:', messageId)
    return
  }

  setMessages((old) =>
    old.filter((message) => message.id !== messageId)
  )

  setNotice('Message unsent successfully ❤️')
}
const startVoiceRecording = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
    })

    const recorder = new MediaRecorder(stream)

    mediaRecorderRef.current = recorder
    audioChunksRef.current = []

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunksRef.current.push(event.data)
      }
    }

    recorder.onstop = async () => {
      const audioBlob = new Blob(audioChunksRef.current, {
        type: recorder.mimeType,
      })

      stream.getTracks().forEach((track) => track.stop())

      await sendVoiceMessage(audioBlob)
    }

    recorder.start()
    setIsRecording(true)
  } catch (error) {
    setNotice('Microphone access failed: ' + error.message)
  }
}

const stopVoiceRecording = () => {
  if (mediaRecorderRef.current?.state === 'recording') {
    mediaRecorderRef.current.stop()
    setIsRecording(false)
  }
}
const sendVoiceMessage = async (audioBlob) => {
  if (!selectedChat || !session?.user?.id) return

  if (audioBlob.size > 10 * 1024 * 1024) {
    setNotice('Voice message must be smaller than 10 MB.')
    return
  }

  setSendingVoice(true)
  setNotice('')

  try {
    const extension = audioBlob.type.includes('ogg')
      ? 'ogg'
      : audioBlob.type.includes('mp4')
        ? 'mp4'
        : 'webm'

    const filePath =
      `${session.user.id}/${crypto.randomUUID()}.${extension}`

    const { error: uploadError } = await supabase.storage
      .from('voice-messages')
      .upload(filePath, audioBlob, {
        contentType: audioBlob.type || 'audio/webm',
        upsert: false,
      })

    if (uploadError) throw uploadError

    const { data: urlData } = supabase.storage
      .from('voice-messages')
      .getPublicUrl(filePath)

    const { error: insertError } = await supabase
      .from('direct_messages')
      .insert({
        sender_id: session.user.id,
        receiver_id: selectedChat.id,
        content: urlData.publicUrl,
        message_type: 'voice',
      })

    if (insertError) throw insertError

    await loadMessages(selectedChat.id)
  } catch (error) {
    console.error('Voice message error:', error)
    setNotice('Voice sending failed: ' + error.message)
  } finally {
    setSendingVoice(false)
  }
}
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) setNotice(error.message)
  }

  if (authLoading) {
    return (
      <div className="loading-screen">
        <span className="brand-mark">a<span>♥</span>b</span>
        <p>Finding your people…</p>
      </div>
    )
  }

  if (!session) return <Auth />

  const myName = profile?.full_name || 'Ajay Kumar'
  const myUsername = profile?.username || 'ajay'
const navigateStory = (direction) => {
  const otherStories = stories.filter((story) => !story.own)
  const currentIndex = otherStories.findIndex(
    (story) => story.id === selectedStory?.id
  )

  const nextIndex = currentIndex + direction

  if (nextIndex >= 0 && nextIndex < otherStories.length) {
    setSelectedStory(otherStories[nextIndex])
  } else {
    setSelectedStory(null)
  }
}
  const visiblePosts = posts.filter((post) =>
    `${post.name} ${post.user} ${post.caption}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className={`app-shell ${theme === 'dark' ? 'dark-theme' : ''}`}>

      <aside className="sidebar">
        <a href="#home" className="brand">
          <span className="brand-mark">a<span>♥</span>b</span>
          <span className="brand-name">vibe<span>.</span></span>
        </a>

        <div className="side-label">YOUR SPACE</div>

        <nav className="side-menu">
          {menu.map(([icon, label]) => (
            <button
              key={label}
              className={active === label ? 'menu-item active' : 'menu-item'}
              onClick={() => {
                setActive(label)
                if (label === 'Create') {
                  document.getElementById('create-post')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }
              }}
            >
              <span className="menu-icon">{icon}</span>
{label}

{label === 'Notifications' && unreadCount > 0 && (
  <span className="notification-badge">
    {unreadCount}
  </span>
)}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="mini-profile">
            <div className="avatar">{initials(myName)}</div>
            <div>
              <strong>{myName}</strong>
              <small>@{myUsername}</small>
            </div>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            ↪ Log out
          </button>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <h2>Good vibes, {firstName(myName)} ✨</h2>
          <input
            className="search-box"
            placeholder="Search people or posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
  className="theme-toggle"
  onClick={toggleTheme}
  title="Toggle theme"
  aria-label="Toggle dark and light mode"
>
  {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
</button>
          <div className="top-avatar">{initials(myName)}</div>
        </header>

        {notice && (
          <div className="notice">
            {notice}
            <button onClick={() => setNotice('')}>×</button>
          </div>
        )}
        {previewImage && (
  <div
    className="image-preview-overlay"
    onClick={() => setPreviewImage(null)}
  >
    <button
      type="button"
      className="image-preview-close"
      onClick={() => setPreviewImage(null)}
    >
      ×
    </button>
<button
  type="button"
  className="image-preview-download"
  onClick={(e) => {
    e.stopPropagation()
    downloadPreviewImage()
  }}
>
  ⬇ Download
</button>
    <img
      src={previewImage}
      alt="Full-size preview"
      onClick={(e) => e.stopPropagation()}
    />
  </div>
)}
{/* INCOMING CALL POPUP */}
{incomingCall && (
  <div className="call-overlay">
    <div className="call-card">
      <h2>
        Incoming {incomingCall.call_type === 'video' ? 'Video' : 'Audio'} Call
      </h2>

      <p>{selectedChat?.full_name || selectedChat?.username || 'Someone'} is calling...</p>

      <div className="incoming-call-actions">
        <button type="button" onClick={acceptCall}>
          Accept
        </button>

        <button type="button" onClick={rejectCall}>
          Decline
        </button>
      </div>
    </div>
  </div>
)}

{/* ACTIVE CALL SCREEN */}
{callStatus !== 'idle' && (
  <div className="call-overlay">
    <div className="call-card active-call">
      <h2>{callType === 'video' ? '📹 Video Call' : '📞 Audio Call'}</h2>

      <p>
        {callStatus === 'calling' && 'Calling...'}
        {callStatus === 'connecting' && 'Connecting...'}
        {callStatus === 'connected' && 'Connected'}
      </p>

      {callType === 'video' ? (
        <div className="call-video-stage">
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="remote-video"
          />

          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="local-video"
          />
        </div>
      ) : (
        <audio ref={remoteAudioRef} autoPlay />
      )}

      <div className="call-controls">
        <button type="button" onClick={toggleMute}>
          {isMuted ? 'Unmute' : 'Mute'}
        </button>

        {callType === 'video' && (
          <button type="button" onClick={toggleCamera}>
            {isCameraOff ? 'Camera On' : 'Camera Off'}
          </button>
        )}

        <button type="button" onClick={endCall}>
          End Call
        </button>
      </div>
    </div>
  </div>
)}
{selectedStory && (
  <div className="story-viewer-overlay">
    <div className="story-viewer">
      <div className="story-navigation">
  <button
    onClick={() => navigateStory(-1)}
    disabled={
      stories
        .filter((story) => !story.own)
        .findIndex((story) => story.id === selectedStory.id) === 0
    }
  >
    ❮
  </button>

  <button
    onClick={() => navigateStory(1)}
  >
    ❯
  </button>
</div>
      <button
        className="story-viewer-close"
        onClick={() => setSelectedStory(null)}
      >
        ×
      </button>

      <div className="story-viewer-header">
        <strong>{selectedStory.name}</strong>
        <small>@{selectedStory.username}</small>
      </div>

      {selectedStory.media_type === 'video' ? (
        <video
          src={selectedStory.media_url}
          controls
          autoPlay
          playsInline
        />
      ) : (
        <img
          src={selectedStory.media_url}
          alt={`${selectedStory.name}'s story`}
        />
      )}
    </div>
  </div>
)}
{active === 'Messages' && (
  <section className="messages-page">
    <h3>Messages 💬</h3>

    <div className="messages-layout">
      <div className="chat-people">
        <h4>People</h4>

        {suggestedUsers.map((person) => (
          <button
            key={person.id}
            className="chat-person"
            onClick={() => {
              setSelectedChat(person)
              loadMessages(person.id)
            }}
          >
            <span className="chat-avatar-wrap">
  <span className="notification-avatar">
    {initials(person.full_name || person.username)}
  </span>

  <span
    className={
      onlineUsers.includes(person.id)
        ? 'online-dot'
        : 'offline-dot'
    }
  />
</span>

            <span>
              <strong>{person.full_name || 'Community member'}</strong>
              <small>@{person.username}</small>
            </span>
          </button>
        ))}
      </div>

      <div className="chat-window">
        {selectedChat ? (
          <>
           
<div className="chat-user-header">
  <div>
    <h4>{selectedChat.full_name || selectedChat.username}</h4>

    <small
      className={
        onlineUsers.includes(selectedChat.id)
          ? 'chat-status online'
          : 'chat-status offline'
      }
    >
      {onlineUsers.includes(selectedChat.id) ? 'Online' : 'Offline'}
    </small>
  </div>

  <div className="call-buttons">
    <button
      type="button"
      onClick={() => startCall('audio')}
      disabled={callStatus !== 'idle'}
      title="Audio call"
    >
      📞
    </button>

    <button
      type="button"
      onClick={() => startCall('video')}
      disabled={callStatus !== 'idle'}
      title="Video call"
    >
      📹
    </button>
  </div>
</div>

{isOtherTyping && (
  <div className="typing-indicator">
    {selectedChat.full_name || selectedChat.username} is typing...
  </div>
)}
            <div className="chat-messages">
              {messages.map((message) => (
  <div
    key={message.id}
    className={
      message.sender_id === session.user.id
        ? 'message-bubble sent'
        : 'message-bubble received'
    }
  >
    
{message.message_type === 'image' ? (
  <img
    className="message-image"
    src={message.content}
    alt="Shared image"
    onClick={() => setPreviewImage(message.content)}
  />
) : message.message_type === 'voice' ? (
  <audio
    className="message-audio"
    src={message.content}
    controls
  />
) : (
  <span>{message.content}</span>
)}


    {message.sender_id === session.user.id && (
      <small className="message-status">
        {message.is_read ? 'Seen ✓✓' : 'Sent ✓'}
      </small>
    )}
    {message.sender_id === session.user.id && (
  <button
    type="button"
    className="unsend-message-button"
    onClick={() => deleteMessage(message.id)}
  >
    Unsend
  </button>
)}
  </div>
))}
            </div>

            
<div className="chat-input">
  <button
    type="button"
    className={`voice-record-button ${isRecording ? 'recording' : ''}`}
    onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
    disabled={sendingVoice}
    title={isRecording ? 'Stop recording' : 'Record voice'}
  >
    {isRecording ? '⏹️' : '🎤'}
  </button>

 
<label
  className="message-image-button"
  htmlFor="message-image-input"
  title={sendingImage ? 'Uploading image...' : 'Send image'}
>
  {sendingImage ? '⏳' : '📷'}
</label>


  <input
    id="message-image-input"
    type="file"
    accept="image/*"
    hidden
    onChange={(e) => {
      const file = e.target.files?.[0]
      if (file) sendImageMessage(file)
      e.target.value = ''
    }}
  />

  <input
    value={messageInput}
    onChange={(e) => {
      setMessageInput(e.target.value)
      handleTyping(e.target.value)
    }}
    placeholder="Write a message..."
    onKeyDown={(e) => {
      if (e.key === 'Enter') sendMessage()
    }}
  />

  <button
    onClick={sendMessage}
    disabled={sendingMessage || !messageInput.trim()}
  >
    {sendingMessage ? 'Sending...' : 'Send'}
  </button>
</div>

</>
) : (
  <div className="empty-feed">
            <div>💬</div>
            <h3>Select a conversation</h3>
            <p>Choose someone to start chatting.</p>
          </div>
        )}
      </div>
    </div>
  </section>
)}
{active === 'Reels' && (
  <section className="reels-page">
    <div className="reels-top-heading">
      <h2>Reels <span>🎬</span></h2>
      <p>Discover videos from your community</p>
    </div>

    {posts.filter(
      (post) => post.media_type === 'video' && post.image
    ).length === 0 ? (
      <div className="empty-feed">
        <div>🎬</div>
        <h3>No Reels yet</h3>
        <p>Upload a video to your feed and it will appear here.</p>
        <button onClick={() => setActive('Create')}>
          ＋ Create a Reel
        </button>
      </div>
    ) : (
      <div className="reels-feed">
        {posts
          .filter(
            (post) => post.media_type === 'video' && post.image
          )
          .map((post) => (
            <article className="fullscreen-reel" key={post.id}>
              <video
  className="fullscreen-reel-video"
  src={post.image}
  muted
  playsInline
  loop
  preload="metadata"
/>

<button
  className="reel-sound-btn"
  onClick={(e) => {
    const video = e.currentTarget
      .closest('.fullscreen-reel')
      .querySelector('video')

    video.muted = !video.muted

    if (!video.muted) {
      video.play().catch(() => {})
    }

    e.currentTarget.textContent = video.muted ? '🔇' : '🔊'
  }}
>
  🔇
</button>

              <div className="reel-gradient"></div>

              <div className="fullscreen-reel-info">
                <strong>@{post.user}</strong>
                {post.caption && <p>{post.caption}</p>}
                <small>🎵 Original audio · A❤️B Vibe</small>
              </div>

              <div className="fullscreen-reel-actions">
                <button
                  className={liked.includes(post.id) ? 'liked' : ''}
                  onClick={() => toggleLike(post.id)}
                  title="Like"
                >
                  <span>{liked.includes(post.id) ? '♥' : '♡'}</span>
                  <small>{post.likes}</small>
                </button>

                <button
                  onClick={() => {
                    setActive('Home')
                    setOpenComments((old) =>
                      old.includes(post.id)
                        ? old
                        : [...old, post.id]
                    )

                    setTimeout(() => {
                      document
                        .getElementById(`post-${post.id}`)
                        ?.scrollIntoView({ behavior: 'smooth' })

                      loadComments(post.id)
                    }, 300)
                  }}
                  title="Comments"
                >
                  <span>💬</span>
                  <small>{post.comments}</small>
                </button>

                <button
                  onClick={async () => {
                    try {
                      if (navigator.share) {
                        await navigator.share({
                          title: 'A❤️B Vibe Reel',
                          text: post.caption || 'Check out this Reel!',
                          url: window.location.href,
                        })
                      } else {
                        await navigator.clipboard.writeText(
                          window.location.href
                        )
                        setNotice('Link copied! ❤️')
                      }
                    } catch (error) {
                      if (error.name !== 'AbortError') {
                        setNotice('Could not share this Reel.')
                      }
                    }
                  }}
                  title="Share"
                >
                  <span>↗</span>
                  <small>Share</small>
                </button>
              </div>

              <div className="reel-bottom-brand">
                a<span>♥</span>b vibe.
              </div>
            </article>
          ))}
      </div>
    )}
  </section>
)}
{active === 'Notifications' && (
  <section className="notifications-page">
    <div className="feed-heading">
      <h3>Notifications 🔔</h3>
      <span>{unreadCount} unread notifications</span>
    </div>

    {notifications.length === 0 ? (
      <div className="empty-feed">
        <div>🔔</div>
        <h3>No notifications yet</h3>
        <p>When someone likes, comments or follows you, you'll see it here.</p>
      </div>
    ) : (
      notifications.map((item) => (
        <button
          key={item.id}
          className={`notification-item ${item.is_read ? '' : 'unread'}`}
          onClick={() => markNotificationRead(item.id)}
        >
          <span className="notification-avatar">
            {initials(item.actorName)}
          </span>

          <span className="notification-message">
            <strong>{item.actorName}</strong>
            {item.type === 'follow' && ' started following you.'}
            {item.type === 'like' && ' liked your post. ❤️'}
            {item.type === 'comment' && ' commented on your post. 💬'}
            <small>{timeAgo(item.created_at)}</small>
          </span>

          {!item.is_read && (
            <span className="unread-dot"></span>
          )}
        </button>
      ))
    )}
  </section>
)}
{active === 'Profile' && (
  <Profile />
)}
       {active !== 'Notifications' &&
 active !== 'Messages' &&
 active !== 'Reels' && 
 active !== 'Profile' && (
  <div className="content-grid">

          <section className="feed-column">

            <div className="stories-card">
              <div className="section-heading">
                <h3>Stories</h3>
                <span>See all</span>
              </div>

              <div className="stories-list">

  <label className="story" htmlFor="story-upload">
    <div className="story-ring own-story">
      <div className="story-avatar">+</div>
    </div>
    <span>{uploadingStory ? 'Uploading...' : 'Your story'}</span>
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

  {stories
    .filter((story) => !story.own)
    .map((story) => (
      <button
  className="story"
  key={story.id}
  onClick={() => setSelectedStory(story)}
>
        <div className="story-ring">
          <div className="story-avatar">
            {initials(story.name)}
          </div>
        </div>
        <span>{story.name}</span>
      </button>
    ))}

</div>
            </div>

            <div className="create-card" id="create-post">
              <div className="create-heading">
                <div className="avatar">{initials(myName)}</div>
                <strong>Share a moment, {firstName(myName)}...</strong>
              </div>

              <textarea
                placeholder="What's happening in your world?"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
<div className="media-upload">
  <label htmlFor="post-media-input">
    📷 Choose Photo / Video
  </label>

  <input
    id="post-media-input"
    type="file"
    accept="image/*,video/*"
    onChange={(e) => {
      const file = e.target.files?.[0]
      if (!file) return
if (
  !file.type.startsWith('image/') &&
  !file.type.startsWith('video/')
) {
  setNotice('Please select an image or video.')
  e.target.value = ''
  return
}
      if (file.size > 50 * 1024 * 1024) {
        setNotice('File must be smaller than 50 MB.')
        e.target.value = ''
        return
      }

      if (mediaPreview) {
  URL.revokeObjectURL(mediaPreview)
}

setMediaFile(file)
setMediaPreview(URL.createObjectURL(file))
      setNotice('')
    }}
  />

  {mediaPreview && (
    <div className="media-preview">
      {mediaFile?.type.startsWith('video/') ? (
        <video src={mediaPreview} controls />
      ) : (
        <img src={mediaPreview} alt="Upload preview" />
      )}

      <button
        type="button"
        onClick={() => {
          URL.revokeObjectURL(mediaPreview)
          setMediaFile(null)
          setMediaPreview('')
          document.getElementById('post-media-input').value = ''
        }}
      >
        ✕ Remove
      </button>
    </div>
  )}
</div>
              <div className="create-footer">
                <span>📷 Photo moment</span>
                                <button
  onClick={createPost}
  disabled={posting || (!caption.trim() && !mediaFile)}
>
  {posting ? 'Sharing...' : '＋ Share post'}
</button>
  
              </div>
            </div>

            <div className="feed-heading">
              <h3>Your feed</h3>
              <span>Latest moments from your community</span>
            </div>

            {loading && <div className="empty-feed">Loading your feed...</div>}

            {!loading && visiblePosts.length === 0 && (
              <div className="empty-feed">
                <div>📸</div>
                <h3>No posts yet</h3>
                <p>Share your first moment and brighten someone's day!</p>
              </div>
            )}

            {!loading && visiblePosts.map((post) => (
              <article
  className="post-card"
  id={`post-${post.id}`}
  key={post.id}
>

                <div className="post-header">
                  <div className="avatar">{post.avatar}</div>
                  <div className="post-user">
                    <strong>{post.name}</strong>
                    <small>@{post.user} · {timeAgo(post.created_at)}</small>
                    {post.location && <small>📍 {post.location}</small>}
                  </div>
                  <button className="more-button">•••</button>
                </div>

                {post.caption && (
                  <p className="post-caption">{post.caption}</p>
                )}

                  {post.image && (
  post.media_type === 'video' ? (
    <video
      className="post-image"
      src={post.image}
      controls
      playsInline
    />
  ) : (
    <img
      className="post-image"
      src={post.image}
      alt="Shared post"
    />
  )
)}              

                <div className="post-stats">
                  <span>❤️ {post.likes} likes</span>
                  <span>{post.comments} comments</span>
                </div>

                <div className="post-actions">
                  <button
                    className={liked.includes(post.id) ? 'liked' : ''}
                    onClick={() => toggleLike(post.id)}
                  >
                    {liked.includes(post.id) ? '♥ Liked' : '♡ Like'}
                  </button>
                  
<button
  onClick={() => {
    const isOpen = openComments.includes(post.id)

    setOpenComments((old) =>
      isOpen
        ? old.filter((id) => id !== post.id)
        : [...old, post.id]
    )

    if (!isOpen) {
      loadComments(post.id)
    }
  }}
>
  💬 Comment
</button>

                  <button>↗ Share</button>
                </div>
{openComments.includes(post.id) && (
  <div className="comments-section">
    <h4>Comments</h4>

    {(comments[post.id] || [])
      .filter((comment) => !comment.parent_id)
      .map((comment) => (
        <div className="comment-item" key={comment.id}>
          <div className="comment-avatar">{comment.avatar}</div>

          <div className="comment-content">
            <strong>{comment.full_name}</strong>
            <small>@{comment.username}</small>
            <p>{comment.content}</p>

            <button
              onClick={() =>
                setReplyingTo({
                  postId: post.id,
                  commentId: comment.id
                })
              }
            >
              Reply
            </button>
            {comment.user_id === session.user.id && (
  <button
    onClick={() => {
      if (window.confirm('Delete this comment?')) {
        deleteComment(comment.id, post.id)
      }
    }}
  >
    🗑 Delete
  </button>
)}

            {(comments[post.id] || [])
              .filter((reply) => reply.parent_id === comment.id)
              .map((reply) => (
                <div className="reply-item" key={reply.id}>
  <strong>{reply.full_name}</strong>
  <small>@{reply.username}</small>
  <p>{reply.content}</p>

  {reply.user_id === session.user.id && (
    <button
      onClick={() => {
        if (window.confirm('Delete this reply?')) {
          deleteComment(reply.id, post.id)
        }
      }}
    >
      🗑 Delete
    </button>
  )}
</div>
              ))}
          </div>
        </div>
      ))}

    <div className="comment-input-row">
      <input
        value={commentInputs[post.id] || ''}
        onChange={(e) =>
          setCommentInputs((old) => ({
            ...old,
            [post.id]: e.target.value
          }))
        }
        placeholder={
          replyingTo?.postId === post.id
            ? 'Write a reply...'
            : 'Write a comment...'
        }
      />

      <button
  type="button"
  onClick={() => {
    console.log('Send clicked!')
    addComment(
      post.id,
      replyingTo?.postId === post.id
        ? replyingTo.commentId
        : null
    )
  }}
>
  Send
</button>
    </div>

    {replyingTo?.postId === post.id && (
      <button onClick={() => setReplyingTo(null)}>
        Cancel reply
      </button>
    )}
  </div>
)}
              </article>
            ))}

          </section>

          <aside className="right-column">

            <div className="profile-card">
              <div className="profile-cover"></div>
              <div className="profile-avatar">{initials(myName)}</div>
              <h3>{myName}</h3>
              <p>@{myUsername}</p>

              <div className="profile-stats">
                <div><strong>{posts.length}</strong><span>Posts</span></div>
                <div><strong>{followCounts.followers}</strong><span>Followers</span></div>
<div><strong>{followCounts.following}</strong><span>Following</span></div>
              </div>
            </div>

            <div className="suggestions-card">
              <div className="section-heading">
                <h3>People you may know</h3>
                <span>See all</span>
              </div>

            {suggestedUsers.map((person) => {
  const isFollowing = following.includes(person.id)

  return (
    <div className="suggestion" key={person.id}>
      <div className="avatar">
        {initials(person.full_name || person.username)}
      </div>

      <div className="suggestion-info">
        <strong>{person.full_name || 'Community member'}</strong>
        <small>@{person.username || 'friend'}</small>
      </div>

      <button onClick={() => toggleFollow(person.id)}>
        {isFollowing ? 'Following' : 'Follow'}
      </button>
    </div>
  )
})}
            </div>

            <div className="footer-note">
              About · Help · Privacy · Terms
              <p>© 2026 A❤️B Vibe</p>
            </div>

          </aside>
        </div>
        )}
      </main>
    </div>
  )
}

function formatPost(post, person) {
  return {
    id: post.id,
    user: person?.username || 'friend',
    name: person?.full_name || 'Community member',
    avatar: initials(person?.full_name || 'CM'),
    location: post.location || '',
    image: post.image_url || '',
    media_type: post.media_type || 'image',
    caption: post.caption || '',
    likes: post.likes_count || 0,
    comments: post.comments_count || 0,
    created_at: post.created_at,
  }
}

function initials(value = '') {
  return value.trim()
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || '♡'
}

function firstName(value = '') {
  return value.trim().split(/\s+/)[0] || 'friend'
}

function timeAgo(value) {
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - new Date(value || Date.now()).getTime()) / 60000)
  )

  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`
  return `${Math.floor(minutes / 1440)}d ago`
}

export default App

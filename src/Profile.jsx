
import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'
import './Profile.css'

export default function Profile() {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadProfile()
  }, [])

  async function loadProfile() {
    setLoading(true)
    setError('')

    const { data: authData, error: authError } =
      await supabase.auth.getUser()

    if (authError || !authData.user) {
      setError('Please log in to view your profile.')
      setLoading(false)
      return
    }

    const currentUser = authData.user
    setUser(currentUser)

    const { data: profileData, error: profileError } =
      await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .maybeSingle()

    if (profileError) {
      setError(profileError.message)
      setLoading(false)
      return
    }

    setProfile(profileData)
    setFullName(profileData?.full_name || '')
    setUsername(profileData?.username || '')
    setBio(profileData?.bio || '')

    const { data: postData, error: postError } =
      await supabase
        .from('posts')
        .select('*')
        .eq('user_id', currentUser.id)
        .order('created_at', { ascending: false })

    if (postError) {
      setError(postError.message)
    } else {
      console.log('PROFILE POSTS:', postData)
      setPosts(postData || [])
    }

    setLoading(false)
  }

  async function saveProfile() {
    if (!user) return

    setSaving(true)
    setError('')

    const { data, error: updateError } = await supabase
      .from('profiles')
      .update({
        full_name: fullName,
        username,
        bio,
      })
      .eq('id', user.id)
      .select()
      .single()

    if (updateError) {
      setError(updateError.message)
    } else {
      setProfile(data)
      setEditing(false)
    }

    setSaving(false)
  }

  if (loading) {
    return <div className="profile-loading">Loading profile...</div>
  }

  if (error && !profile) {
    return <div className="profile-error">{error}</div>
  }

  const initials = (profile?.full_name || username || 'AB')
    .slice(0, 2)
    .toUpperCase()

  return (
    <main className="profile-page">
      <section className="profile-header">
        <div className="profile-avatar">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="Profile" />
          ) : (
            <span>{initials}</span>
          )}
        </div>

        <div className="profile-details">
          <div className="profile-title">
            <h2>@{profile?.username || 'user'}</h2>
            <button onClick={() => setEditing(!editing)}>
              {editing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          <div className="profile-stats">
            <span><b>{posts.length}</b> posts</span>
            <span><b>0</b> followers</span>
            <span><b>0</b> following</span>
          </div>

          <h3>{profile?.full_name || 'Your Name'}</h3>
          <p>{profile?.bio || 'Welcome to my A❤️B Vibe profile!'}</p>
        </div>
      </section>

      {editing && (
        <section className="profile-edit">
          <h3>Edit your profile</h3>

          <label>Full name</label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
          />

          <label>Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Your username"
          />

          <label>Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Write something about yourself"
          />

          <button onClick={saveProfile} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </section>
      )}

      {error && <p className="profile-error">{error}</p>}

      <div className="profile-post-heading">
        <span>▦</span> POSTS
      </div>

      <section className="profile-post-grid">
        {posts.length === 0 ? (
          <div className="profile-empty">
            <h3>No posts yet</h3>
            <p>Your uploaded posts will appear here.</p>
          </div>
        ) : (
          posts.map((post) => (
            <div className="profile-post" key={post.id}>
              {post.media_type === 'video' ? (
                <video src={post.image_url} muted />
              ) : (
                <img src={post.image_url} alt={post.caption || 'Post'} />
              )}
            </div>
          ))
        )}
      </section>
    </main>
  )
}

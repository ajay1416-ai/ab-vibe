import { motion } from 'framer-motion'
import { Mic, MicOff, Phone, PhoneOff, Video, VideoOff } from 'lucide-react'
import Avatar3D from '../three/Avatar3D.jsx'

export default function CallOverlay({
  incomingCall,
  callStatus,
  callType,
  peer,
  isMuted,
  isCameraOff,
  remoteVideoRef,
  localVideoRef,
  remoteAudioRef,
  onAccept,
  onReject,
  onToggleMute,
  onToggleCamera,
  onEnd,
}) {
  const peerName = peer?.full_name || peer?.username || 'Vibe Member'

  if (incomingCall) {
    return (
      <motion.div
        className="modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="glass-panel-strong call-modal"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
        >
          <Avatar3D src={peer?.avatar_url} name={peerName} size={108} online />
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>
              Incoming {incomingCall.call_type === 'video' ? 'Video' : 'Audio'} Call
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13.5, marginTop: 4 }}>
              {peerName} is calling you…
            </p>
          </div>
          <div className="call-controls-row">
            <button type="button" className="call-circle-btn accept" onClick={onAccept} aria-label="Accept call">
              <Phone size={22} />
            </button>
            <button type="button" className="call-circle-btn decline" onClick={onReject} aria-label="Decline call">
              <PhoneOff size={22} />
            </button>
          </div>
        </motion.div>
      </motion.div>
    )
  }

  if (callStatus === 'idle') return null

  return (
    <motion.div
      className="modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className={`glass-panel-strong call-modal ${callType === 'video' ? 'is-video' : ''}`}
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
      >
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>
            {peerName}
          </h2>
          <p style={{ fontSize: 12.5, color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', marginTop: 3 }}>
            {callStatus === 'calling' && 'CALLING…'}
            {callStatus === 'connecting' && 'CONNECTING…'}
            {callStatus === 'connected' && 'CONNECTED'}
          </p>
        </div>

        {callType === 'video' ? (
          <div className="call-video-stage">
            <video ref={remoteVideoRef} autoPlay playsInline className="remote-video" />
            <video ref={localVideoRef} autoPlay muted playsInline className="local-video" />
          </div>
        ) : (
          <>
            <Avatar3D src={peer?.avatar_url} name={peerName} size={136} online />
            <audio ref={remoteAudioRef} autoPlay />
          </>
        )}

        <div className="call-controls-row">
          <button
            type="button"
            className={`call-circle-btn ${isMuted ? 'active' : ''}`}
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
          >
            {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
          </button>

          {callType === 'video' && (
            <button
              type="button"
              className={`call-circle-btn ${isCameraOff ? 'active' : ''}`}
              onClick={onToggleCamera}
              aria-label={isCameraOff ? 'Turn camera on' : 'Turn camera off'}
            >
              {isCameraOff ? <VideoOff size={20} /> : <Video size={20} />}
            </button>
          )}

          <button type="button" className="call-circle-btn decline" onClick={onEnd} aria-label="End call">
            <PhoneOff size={20} />
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

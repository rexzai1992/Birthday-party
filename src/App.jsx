import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Expand,
  Film,
  HardDrive,
  Heart,
  Eye,
  EyeOff,
  Image,
  Link,
  Music,
  MousePointer2,
  PartyPopper,
  Play,
  QrCode,
  Repeat,
  Save,
  Settings,
  Sparkles,
  Trash2,
  UploadCloud,
  Volume2,
  VolumeX,
  UserRound,
  X,
} from 'lucide-react'
import testPhoto1 from './assets/test-photos/test-photo-1.png'
import testPhoto2 from './assets/test-photos/test-photo-2.png'
import testPhoto3 from './assets/test-photos/test-photo-3.png'
import testPhoto4 from './assets/test-photos/test-photo-4.png'
import testPhoto5 from './assets/test-photos/test-photo-5.png'
import testPhotoPortrait from './assets/test-photos/test-photo-portrait.png'
import testPeople1 from './assets/test-photos/test-people-1.png'
import testPeople2 from './assets/test-photos/test-people-2.png'
import testPeople3 from './assets/test-photos/test-people-3.png'

const GB = 1024 * 1024 * 1024
const MB = 1024 * 1024
const IMAGE_LIMIT = 10 * MB
const VIDEO_LIMIT = 100 * MB
const AUDIO_LIMIT = 20 * MB
const DEFAULT_STORAGE_LIMIT = 2 * GB
const SETTINGS_KEY = 'birthday-storage-settings'
const SUBMISSIONS_KEY = 'birthday-submissions'
const APPROVED_ORDER_KEY = 'birthday-approved-order'
const HIDDEN_MOMENTS_KEY = 'birthday-hidden-moments'
const ACCEPTED_IMAGES = ['image/jpeg', 'image/png', 'image/webp']
const ACCEPTED_VIDEOS = ['video/mp4', 'video/quicktime', 'video/webm']
const ACCEPTED_AUDIO = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/webm', 'audio/mp4', 'audio/x-m4a']
const WISH_FONTS = {
  classic: 'Georgia, serif',
  modern: 'Inter, system-ui, sans-serif',
  playful: '"Comic Sans MS", "Trebuchet MS", cursive',
  elegant: '"Times New Roman", Georgia, serif',
}
const DEFAULT_WISH_STYLE = {
  font: 'classic',
  size: 32,
  x: 50,
  y: 68,
}

const testPhotos = [
  { id: 'test-photo-portrait', name: 'Portrait birthday test photo', sourceUrl: testPhotoPortrait, size: 2015233, caption: 'Portrait phone photo demo', wish: 'A favorite birthday moment, saved forever.' },
  { id: 'test-photo-1', name: 'Birthday cake test photo', sourceUrl: testPhoto1, size: 1901481, caption: 'Birthday cake and candles', wish: 'Wishing you a birthday filled with joy, laughter, and all the love you give so generously.' },
  { id: 'test-photo-2', name: 'Gift table test photo', sourceUrl: testPhoto2, size: 1993741, caption: 'Gift table memories', wish: 'May this year bring new adventures, warm memories, and many reasons to smile.' },
  { id: 'test-photo-3', name: 'Dessert table test photo', sourceUrl: testPhoto3, size: 1979560, caption: 'Sweet birthday treats', wish: 'So lucky to celebrate this beautiful day with you.' },
  { id: 'test-photo-4', name: 'Balloon wall test photo', sourceUrl: testPhoto4, size: 2030297, caption: 'Party photo backdrop', wish: 'Happy birthday with all our hearts.' },
  { id: 'test-photo-5', name: 'Birthday toast test photo', sourceUrl: testPhoto5, size: 2086171, caption: 'A toast to the birthday star', wish: 'Here is to music, memories, friendship, family, and many more celebrations together.' },
  { id: 'test-people-1', name: 'Friends selfie demo photo', sourceUrl: testPeople1, size: 2355910, caption: 'Friends birthday selfie', wish: 'Every laugh with you becomes a memory worth keeping.' },
  { id: 'test-people-2', name: 'Family cake moment demo photo', sourceUrl: testPeople2, size: 1883452, caption: 'Cake moment with family and friends', wish: 'Family, friends, cake, and one very loved birthday star.' },
  { id: 'test-people-3', name: 'Dance floor friends demo photo', sourceUrl: testPeople3, size: 2151569, caption: 'Friends celebrating together', wish: 'Tonight is all about celebrating you.' },
]

const DEFAULT_SETTINGS = {
  storageLimit: DEFAULT_STORAGE_LIMIT,
  birthdayName: 'Birthday Star',
  partyTitle: 'Birthday Memory Wall',
  coverPhotoUrl: testPhoto4,
  showWishesOnMedia: true,
  typingEffect: true,
  slideSeconds: 5,
  textAnimation: 'rise',
  transitionStyle: 'fade',
  songName: 'No real song selected',
  songUrl: '',
  songFileId: '',
  coverFileId: '',
}

const organizerMoments = [
  {
    id: 'organizer-1',
    guestName: 'Organizer',
    wish: 'Tonight is all about celebrating a life full of love, laughter, and unforgettable stories.',
    caption: 'Birthday highlight reel opener',
    wishStyle: DEFAULT_WISH_STYLE,
    type: 'organizer',
    status: 'approved',
    createdAt: new Date().toISOString(),
    files: [],
  },
  ...testPhotos.map((photo, index) => ({
    id: `organizer-test-${index + 1}`,
    guestName: 'Organizer Test Photo',
    wish: photo.wish,
    caption: photo.caption,
    wishStyle: DEFAULT_WISH_STYLE,
    type: 'organizer',
    status: 'approved',
    createdAt: new Date().toISOString(),
    files: [
      {
        id: photo.id,
        name: photo.name,
        type: 'image/png',
        size: photo.size,
        originalSize: photo.size,
        kind: 'photo',
        sourceUrl: photo.sourceUrl,
        uploadedAt: new Date().toISOString(),
      },
    ],
  })),
  {
    id: 'organizer-demo-video',
    guestName: 'Organizer Demo Video',
    wish: 'This demo video moment shows how motion-style memories will feel in the birthday presentation.',
    caption: 'Demo birthday video moment',
    wishStyle: { font: 'modern', size: 34, x: 50, y: 72 },
    type: 'organizer',
    status: 'approved',
    createdAt: new Date().toISOString(),
    files: [
      {
        id: 'demo-video-1',
        name: 'Animated birthday video demo',
        type: 'video/demo',
        size: 0,
        originalSize: 0,
        kind: 'demo-video',
        sourceUrl: testPhoto2,
        uploadedAt: new Date().toISOString(),
      },
    ],
  },
]

function formatBytes(bytes = 0) {
  if (bytes >= GB) return `${(bytes / GB).toFixed(2)} GB`
  if (bytes >= MB) return `${(bytes / MB).toFixed(1)} MB`
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${bytes} B`
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function getMediaSrc(file, mediaUrls) {
  return file.sourceUrl || mediaUrls[file.id]
}

function getWishTextStyle(wishStyle = DEFAULT_WISH_STYLE) {
  const safeX = Math.max(22, Math.min(78, wishStyle.x ?? DEFAULT_WISH_STYLE.x))
  const safeY = Math.max(24, Math.min(78, wishStyle.y ?? DEFAULT_WISH_STYLE.y))
  const safeSize = Math.max(20, Math.min(44, wishStyle.size ?? DEFAULT_WISH_STYLE.size))
  return {
    fontFamily: WISH_FONTS[wishStyle.font] || WISH_FONTS.classic,
    fontSize: `clamp(18px, ${safeSize / 10}vw, ${safeSize}px)`,
    left: `${safeX}%`,
    top: `${safeY}%`,
    maxHeight: '46vh',
    maxWidth: 'min(86vw, 980px)',
    overflowWrap: 'anywhere',
    overflow: 'hidden',
    transform: 'translate(-50%, -50%)',
  }
}

function getTextMotion(animation) {
  if (animation === 'zoom') return { initial: { opacity: 0, scale: 0.92 }, animate: { opacity: 1, scale: 1 } }
  if (animation === 'soft') return { initial: { opacity: 0 }, animate: { opacity: 1 } }
  return { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 } }
}

function getSlideMotion(transitionStyle) {
  if (transitionStyle === 'slide') return { initial: { opacity: 0, x: 80 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -80 } }
  if (transitionStyle === 'zoom') return { initial: { opacity: 0, scale: 1.06 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.98 } }
  return { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
}

function TypedWish({ className, enabled, text }) {
  const [visibleText, setVisibleText] = useState('')

  useEffect(() => {
    if (!enabled) return
    let character = 0
    const timer = setInterval(() => {
      character += 1
      setVisibleText(text.slice(0, character))
      if (character >= text.length) clearInterval(timer)
    }, 28)
    return () => clearInterval(timer)
  }, [enabled, text])

  return <p className={className}>{enabled ? visibleText : text}</p>
}

function DemoVideoMoment({ active, mediaUrls, slideMotion }) {
  return (
    <motion.div className="absolute inset-0 overflow-hidden bg-slate-950" key={`demo-video-${active.file.id}`} transition={{ duration: 0.8 }} {...slideMotion}>
      <motion.img
        animate={{ scale: [1, 1.09, 1.03], x: ['0%', '-2%', '1%'] }}
        className="absolute inset-0 h-full w-full object-cover opacity-90"
        src={getMediaSrc(active.file, mediaUrls)}
        transition={{ duration: 5, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' }}
        alt={active.caption || active.guestName}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(251,191,36,0.25),transparent_32%),linear-gradient(120deg,rgba(244,63,94,0.28),transparent_42%)]" />
      <motion.div animate={{ opacity: [0.3, 0.9, 0.35], scale: [0.95, 1.08, 1] }} className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30" transition={{ duration: 3.8, repeat: Infinity }} />
    </motion.div>
  )
}

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('birthday-pre-event-storage', 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains('files')) db.createObjectStore('files')
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

const localDemoStorage = {
  async saveFile(id, file) {
    const db = await openDb()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('files', 'readwrite')
      tx.objectStore('files').put(file, id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  },
  async getFile(id) {
    const db = await openDb()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('files', 'readonly')
      const request = tx.objectStore('files').get(id)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  },
  async deleteFile(id) {
    const db = await openDb()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('files', 'readwrite')
      tx.objectStore('files').delete(id)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error)
    })
  },
}

const r2StorageProvider = {
  async saveFile(id, file) {
    const apiUrl = import.meta.env.VITE_R2_API_URL
    if (!apiUrl) throw new Error('Cloudflare R2 API URL is not configured.')
    const response = await fetch(`${apiUrl.replace(/\/$/, '')}/files/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: {
        'content-type': file.type || 'application/octet-stream',
        'x-file-name': encodeURIComponent(file.name),
      },
      body: file,
    })
    if (!response.ok) throw new Error('Cloudflare R2 upload failed.')
  },
  async getFile(id) {
    const apiUrl = import.meta.env.VITE_R2_API_URL
    if (!apiUrl) return null
    const response = await fetch(`${apiUrl.replace(/\/$/, '')}/files/${encodeURIComponent(id)}`)
    if (response.status === 404) return null
    if (!response.ok) throw new Error('Cloudflare R2 download failed.')
    return response.blob()
  },
  async deleteFile(id) {
    const apiUrl = import.meta.env.VITE_R2_API_URL
    if (!apiUrl) throw new Error('Cloudflare R2 API URL is not configured.')
    const response = await fetch(`${apiUrl.replace(/\/$/, '')}/files/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
    if (!response.ok && response.status !== 404) throw new Error('Cloudflare R2 delete failed.')
  },
}

// R2 requires a server-side API because bucket credentials must never be exposed in React.
// Use worker/r2-upload-worker.js with an R2 binding, then set VITE_STORAGE_PROVIDER=r2
// and VITE_R2_API_URL to the deployed Worker URL.
const storageProvider = import.meta.env.VITE_STORAGE_PROVIDER === 'r2' ? r2StorageProvider : localDemoStorage

async function compressImageIfPossible(file) {
  if (!ACCEPTED_IMAGES.includes(file.type) || file.size < 2 * MB) return file

  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height))
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82))
  if (!blob || blob.size >= file.size) return file
  return new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' })
}

function loadSubmissions() {
  try {
    return JSON.parse(localStorage.getItem(SUBMISSIONS_KEY)) || []
  } catch {
    return []
  }
}

function loadSettings() {
  try {
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}) }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function settingsForStorage(settings) {
  return {
    ...settings,
    coverPhotoUrl: settings.coverFileId ? '' : settings.coverPhotoUrl,
    songUrl: settings.songFileId ? '' : settings.songUrl,
  }
}

async function copyText(value) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    // Fall back below for browsers that block clipboard on non-HTTPS LAN URLs.
  }

  const textarea = document.createElement('textarea')
  textarea.value = value
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.left = '-9999px'
  document.body.appendChild(textarea)
  textarea.select()
  const copied = document.execCommand('copy')
  textarea.remove()
  return copied
}

function App() {
  const isPresentPath = window.location.pathname === '/present'
  const isGuestUploadPath = window.location.pathname === '/upload'
  const [activeTab, setActiveTab] = useState(() => (window.location.pathname === '/present' ? 'playback' : 'upload'))
  const [submissions, setSubmissions] = useState(loadSubmissions)
  const [settings, setSettings] = useState(loadSettings)
  const [approvedOrder, setApprovedOrder] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(APPROVED_ORDER_KEY)) || []
    } catch {
      return []
    }
  })
  const [hiddenMomentIds, setHiddenMomentIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(HIDDEN_MOMENTS_KEY)) || []
    } catch {
      return []
    }
  })
  const [mediaUrls, setMediaUrls] = useState({})
  const mediaUrlsRef = useRef({})

  useEffect(() => localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(submissions)), [submissions])
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settingsForStorage(settings)))
    } catch (err) {
      console.warn('Could not save party settings locally.', err)
    }
  }, [settings])
  useEffect(() => localStorage.setItem(APPROVED_ORDER_KEY, JSON.stringify(approvedOrder)), [approvedOrder])
  useEffect(() => localStorage.setItem(HIDDEN_MOMENTS_KEY, JSON.stringify(hiddenMomentIds)), [hiddenMomentIds])
  useEffect(() => {
    mediaUrlsRef.current = mediaUrls
  }, [mediaUrls])

  useEffect(() => {
    let cancelled = false
    async function hydrateUrls() {
      const entries = []
      for (const submission of submissions) {
        for (const file of submission.files) {
          if (mediaUrls[file.id]) continue
          const blob = await storageProvider.getFile(file.id)
          if (blob) entries.push([file.id, URL.createObjectURL(blob)])
        }
      }
      if (!cancelled && entries.length) {
        setMediaUrls((current) => ({ ...current, ...Object.fromEntries(entries) }))
      }
    }
    hydrateUrls()
    return () => {
      cancelled = true
    }
  }, [mediaUrls, submissions])

  useEffect(() => {
    let cancelled = false

    async function hydrateSettingsMedia() {
      const patch = {}

      if (settings.coverFileId && !settings.coverPhotoUrl) {
        const coverBlob = await storageProvider.getFile(settings.coverFileId)
        if (coverBlob) {
          patch.coverPhotoUrl = URL.createObjectURL(coverBlob)
        }
      }

      if (settings.songFileId && !settings.songUrl) {
        const songBlob = await storageProvider.getFile(settings.songFileId)
        if (songBlob) {
          patch.songUrl = URL.createObjectURL(songBlob)
        }
      }

      if (!cancelled && Object.keys(patch).length) {
        setSettings((current) => ({ ...current, ...patch }))
      }
    }

    hydrateSettingsMedia().catch((err) => console.warn('Could not load party media from storage.', err))
    return () => {
      cancelled = true
    }
  }, [settings.coverFileId, settings.coverPhotoUrl, settings.songFileId, settings.songUrl])

  useEffect(() => () => {
    Object.values(mediaUrlsRef.current).forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const stats = useMemo(() => {
    const files = submissions.flatMap((submission) => submission.files)
    const used = files.reduce((sum, file) => sum + file.size, 0)
    const storageLimit = Math.max(1, Number(settings.storageLimit) || DEFAULT_STORAGE_LIMIT)
    return {
      used,
      remaining: Math.max(storageLimit - used, 0),
      photos: files.filter((file) => file.kind === 'photo').length,
      videos: files.filter((file) => file.kind === 'video').length,
      wishes: submissions.filter((submission) => submission.wish.trim()).length,
      files,
      percent: Math.min(100, (used / storageLimit) * 100),
    }
  }, [settings.storageLimit, submissions])

  const approvedSubmissions = useMemo(() => {
    const hidden = new Set(hiddenMomentIds)
    const approved = [...organizerMoments, ...submissions.filter((submission) => submission.status === 'approved')].filter((submission) => !hidden.has(submission.id))
    const order = new Map(approvedOrder.map((id, index) => [id, index]))
    return approved.sort((a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999))
  }, [approvedOrder, hiddenMomentIds, submissions])

  async function addSubmission(formData, onProgress) {
    const incomingFiles = [...formData.photos, ...formData.videos]
    const preparedFiles = []
    let projectedSize = stats.used

    for (const file of incomingFiles) {
      const isImage = ACCEPTED_IMAGES.includes(file.type)
      const isVideo = ACCEPTED_VIDEOS.includes(file.type)
      if (!isImage && !isVideo) throw new Error(`${file.name} is not a supported photo or video type.`)
      if (isImage && file.size > IMAGE_LIMIT) throw new Error(`${file.name} is larger than the 10MB image limit.`)
      if (isVideo && file.size > VIDEO_LIMIT) throw new Error(`${file.name} is larger than the 100MB video limit.`)

      const fileToSave = isImage ? await compressImageIfPossible(file) : file
      projectedSize += fileToSave.size
      const storageLimit = Math.max(1, Number(settings.storageLimit) || DEFAULT_STORAGE_LIMIT)
      if (projectedSize > storageLimit) {
        throw new Error('Storage is full. Please ask the organizer to increase the limit or remove unused uploads.')
      }
      preparedFiles.push({
        original: file,
        saved: fileToSave,
        meta: {
          id: crypto.randomUUID(),
          name: fileToSave.name,
          originalName: file.name,
          type: fileToSave.type,
          size: fileToSave.size,
          originalSize: file.size,
          kind: isImage ? 'photo' : 'video',
          uploadedAt: new Date().toISOString(),
        },
      })
    }

    for (let index = 0; index < preparedFiles.length; index += 1) {
      await storageProvider.saveFile(preparedFiles[index].meta.id, preparedFiles[index].saved)
      onProgress(Math.round(((index + 1) / preparedFiles.length) * 100))
    }

    const submission = {
      id: crypto.randomUUID(),
      guestName: formData.guestName.trim(),
      wish: formData.wish.trim(),
      caption: formData.caption.trim(),
      wishStyle: formData.wishStyle,
      status: 'pending',
      createdAt: new Date().toISOString(),
      files: preparedFiles.map((file) => file.meta),
    }
    setSubmissions((current) => [submission, ...current])
    return submission
  }

  async function deleteSubmission(id) {
    const submission = submissions.find((item) => item.id === id)
    if (submission) {
      await Promise.all(submission.files.map((file) => storageProvider.deleteFile(file.id)))
      setMediaUrls((current) => {
        const next = { ...current }
        submission.files.forEach((file) => {
          if (next[file.id]) {
            URL.revokeObjectURL(next[file.id])
            delete next[file.id]
          }
        })
        return next
      })
    }
    setSubmissions((current) => current.filter((item) => item.id !== id))
    setApprovedOrder((current) => current.filter((item) => item !== id))
    setHiddenMomentIds((current) => current.filter((item) => item !== id))
  }

  async function deleteFile(fileId) {
    await storageProvider.deleteFile(fileId)
    setMediaUrls((current) => {
      if (!current[fileId]) return current
      URL.revokeObjectURL(current[fileId])
      const next = { ...current }
      delete next[fileId]
      return next
    })
    setSubmissions((current) =>
      current
        .map((submission) => ({ ...submission, files: submission.files.filter((file) => file.id !== fileId) }))
        .filter((submission) => submission.files.length || submission.wish)
    )
  }

  function updateSubmission(id, patch) {
    setSubmissions((current) => current.map((submission) => (submission.id === id ? { ...submission, ...patch } : submission)))
  }

  function toggleHiddenMoment(id) {
    setHiddenMomentIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]))
  }

  async function clearRejected() {
    const rejected = submissions.filter((submission) => submission.status === 'rejected')
    await Promise.all(rejected.flatMap((submission) => submission.files).map((file) => storageProvider.deleteFile(file.id)))
    setMediaUrls((current) => {
      const next = { ...current }
      rejected.flatMap((submission) => submission.files).forEach((file) => {
        if (next[file.id]) {
          URL.revokeObjectURL(next[file.id])
          delete next[file.id]
        }
      })
      return next
    })
    setSubmissions((current) => current.filter((submission) => submission.status !== 'rejected'))
  }

  function moveApproved(id, direction) {
    const ids = approvedSubmissions.map((submission) => submission.id)
    const index = ids.indexOf(id)
    const nextIndex = index + direction
    if (index < 0 || nextIndex < 0 || nextIndex >= ids.length) return
    const reordered = [...ids]
    const [item] = reordered.splice(index, 1)
    reordered.splice(nextIndex, 0, item)
    setApprovedOrder(reordered)
  }

  function exportList() {
    const payload = submissions.map(({ id, guestName, wish, caption, wishStyle, status, createdAt, files }) => ({
      id,
      guestName,
      wish,
      caption,
      wishStyle,
      status,
      createdAt,
      files: files.map(({ name, kind, size, uploadedAt }) => ({ name, kind, size, uploadedAt })),
    }))
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'birthday-pre-event-submissions.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className={`min-h-screen text-slate-800 ${activeTab === 'playback' ? 'bg-slate-950' : 'bg-[#fff8f1]'}`}>
      {isGuestUploadPath ? (
        <div className="mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 sm:py-8">
          <UploadPage addSubmission={addSubmission} stats={stats} settings={settings} standalone />
        </div>
      ) : (
        <>
      {activeTab !== 'playback' && <Hero activeTab={activeTab} setActiveTab={setActiveTab} stats={stats} />}
      {activeTab === 'playback' && !isPresentPath && (
        <div className="border-b border-white/10 bg-slate-950 px-4 py-3 text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <button className="inline-flex min-h-11 items-center gap-2 rounded-md border border-white/15 px-4 font-bold hover:bg-white/10" type="button" onClick={() => setActiveTab('upload')}>
              <UploadCloud className="h-5 w-5" />
              Guest Upload
            </button>
            <div className="text-sm font-semibold text-white/70">Presentation link: {window.location.origin}/present</div>
          </div>
        </div>
      )}
      <div className={`mx-auto w-full ${activeTab === 'playback' ? 'max-w-none p-0' : 'max-w-7xl px-4 pb-10 sm:px-6 lg:px-8'}`}>
        <AnimatePresence mode="wait">
          {activeTab === 'upload' && (
            <Screen key="upload">
              <UploadPage addSubmission={addSubmission} stats={stats} settings={settings} />
            </Screen>
          )}
          {activeTab === 'organizer' && (
            <Screen key="organizer">
              <OrganizerDashboard
                approvedSubmissions={approvedSubmissions}
                clearRejected={clearRejected}
                deleteFile={deleteFile}
                deleteSubmission={deleteSubmission}
                hiddenMomentIds={hiddenMomentIds}
                exportList={exportList}
                mediaUrls={mediaUrls}
                moveApproved={moveApproved}
                setSettings={setSettings}
                settings={settings}
                stats={stats}
                submissions={submissions}
                toggleHiddenMoment={toggleHiddenMoment}
                updateSubmission={updateSubmission}
              />
            </Screen>
          )}
          {activeTab === 'share' && (
            <Screen key="share">
              <SharePage />
            </Screen>
          )}
          {activeTab === 'playback' && (
            <Screen key="playback">
              <Playback submissions={approvedSubmissions} mediaUrls={mediaUrls} settings={settings} />
            </Screen>
          )}
        </AnimatePresence>
      </div>
        </>
      )}
    </main>
  )
}

function Screen({ children }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
      {children}
    </motion.div>
  )
}

function Hero({ activeTab, setActiveTab, stats }) {
  const tabs = [
    ['upload', UploadCloud, 'Guest Upload'],
    ['organizer', Settings, 'Organizer'],
    ['share', QrCode, 'Share Link'],
    ['playback', Play, 'Party Mode'],
  ]

  return (
    <header className="relative overflow-hidden border-b border-rose-100 bg-[radial-gradient(circle_at_18%_12%,#ffe0ea_0,transparent_28%),linear-gradient(135deg,#fff8f1,#fff1d9_48%,#f3fbf8)]">
      <div className="mx-auto flex min-h-[360px] max-w-7xl flex-col justify-between px-4 py-6 sm:px-6 lg:px-8">
        <nav className="grid grid-cols-2 gap-2 rounded-lg border border-white/80 bg-white/80 p-2 shadow-sm backdrop-blur md:flex md:w-fit">
          {tabs.map(([id, Icon, label]) => (
            <button
              className={`flex min-h-12 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition ${
                activeTab === id ? 'bg-rose-500 text-white shadow-sm' : 'text-slate-700 hover:bg-rose-50'
              }`}
              key={id}
              onClick={() => setActiveTab(id)}
              type="button"
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          ))}
        </nav>
        <section className="grid gap-6 py-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <div className="mb-4 flex w-fit items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-4 py-2 text-sm font-semibold text-amber-800">
              <PartyPopper className="h-4 w-4" />
              Pre-event collection only
            </div>
            <h1 className="max-w-4xl text-4xl font-black leading-tight text-slate-950 sm:text-6xl">
              Birthday Memory Wall Studio
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-700">
              Collect birthday photos, videos, and wishes before the event, review every memory, then play only the approved moments on the big screen.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 rounded-lg border border-white bg-white/75 p-4 shadow-sm">
            <Stat label="Used" value={formatBytes(stats.used)} />
            <Stat label="Photos" value={stats.photos} />
            <Stat label="Videos" value={stats.videos} />
          </div>
        </section>
      </div>
    </header>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-md bg-white p-4 text-center shadow-sm">
      <div className="text-2xl font-black text-rose-600">{value}</div>
      <div className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
    </div>
  )
}

function UploadPage({ addSubmission, stats, settings, standalone = false }) {
  const previewObjectUrlRef = useRef('')
  const [guestName, setGuestName] = useState('')
  const [wish, setWish] = useState('')
  const [caption, setCaption] = useState('')
  const [wishStyle, setWishStyle] = useState(DEFAULT_WISH_STYLE)
  const [photos, setPhotos] = useState([])
  const [videos, setVideos] = useState([])
  const [previewUrl, setPreviewUrl] = useState('')
  const [previewKind, setPreviewKind] = useState('cover')
  const [previewPlaying, setPreviewPlaying] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [progress, setProgress] = useState(0)
  const selectedSize = [...photos, ...videos].reduce((sum, file) => sum + file.size, 0)
  const full = stats.used >= Math.max(1, Number(settings.storageLimit) || DEFAULT_STORAGE_LIMIT)
  const previewText = wish || 'Your birthday wish appears here'

  useEffect(() => {
    if (!previewPlaying) return
    const timer = setTimeout(() => setPreviewPlaying(false), 4200)
    return () => clearTimeout(timer)
  }, [previewPlaying])

  useEffect(() => () => {
    if (previewObjectUrlRef.current) URL.revokeObjectURL(previewObjectUrlRef.current)
  }, [])

  function setPreviewFromFile(file, kind) {
    if (previewObjectUrlRef.current) URL.revokeObjectURL(previewObjectUrlRef.current)
    if (!file) {
      previewObjectUrlRef.current = ''
      setPreviewUrl('')
      setPreviewKind('cover')
      return
    }
    const url = URL.createObjectURL(file)
    previewObjectUrlRef.current = url
    setPreviewUrl(url)
    setPreviewKind(kind)
  }

  function handlePhotos(nextPhotos) {
    setPhotos(nextPhotos)
    if (nextPhotos[0]) {
      setPreviewFromFile(nextPhotos[0], 'photo')
    } else if (videos[0]) {
      setPreviewFromFile(videos[0], 'video')
    } else {
      setPreviewFromFile(null, 'cover')
    }
  }

  function handleVideos(nextVideos) {
    setVideos(nextVideos)
    if (photos[0]) {
      setPreviewFromFile(photos[0], 'photo')
    } else if (nextVideos[0]) {
      setPreviewFromFile(nextVideos[0], 'video')
    } else {
      setPreviewFromFile(null, 'cover')
    }
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSuccess(false)
    setProgress(0)
    if (!guestName.trim()) return setError('Please enter your name.')
    if (!wish.trim() && photos.length === 0 && videos.length === 0) return setError('Please add a wish, photo, or video before submitting.')

    try {
      await addSubmission({ guestName, wish, caption, wishStyle, photos, videos }, setProgress)
      setGuestName('')
      setWish('')
      setCaption('')
      setWishStyle(DEFAULT_WISH_STYLE)
      setPhotos([])
      setVideos([])
      setPreviewFromFile(null, 'cover')
      setSuccess(true)
      setProgress(100)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
      <aside className="rounded-lg border border-rose-100 bg-white p-5 shadow-sm sm:p-6">
        <Sparkles className="mb-4 h-10 w-10 text-rose-500" />
        {standalone && <p className="mb-3 rounded-full bg-rose-50 px-4 py-2 text-sm font-black uppercase tracking-wide text-rose-700">Pre-event upload</p>}
        <h2 className="text-2xl font-black text-slate-950">Send your memory before the birthday</h2>
        <p className="mt-3 text-base leading-7 text-slate-600">
          Add a favorite photo, short video, or a birthday wish. The organizer will review everything before the final party playback.
        </p>
        <div className="mt-6 rounded-md bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          Photos can be JPG, PNG, or WEBP up to 10MB each. Videos can be MP4, MOV, or WEBM up to 100MB each.
        </div>
        <StorageBar stats={stats} settings={settings} selectedSize={selectedSize} />
      </aside>

      <form className="grid gap-5 rounded-lg border border-rose-100 bg-white p-4 shadow-sm sm:p-6 xl:grid-cols-[0.9fr_1.1fr]" onSubmit={submit}>
        <fieldset disabled={full} className="space-y-4">
          <TextInput icon={UserRound} label="Your name" value={guestName} onChange={setGuestName} placeholder="Your name" />
          <Textarea label="Birthday wish/message" value={wish} onChange={setWish} placeholder="Write your birthday message here" />
          <div className="grid gap-3 sm:grid-cols-2">
            <FileInput accept="image/jpeg,image/png,image/webp" files={photos} icon={Image} label="Photos" multiple onChange={handlePhotos} />
            <FileInput accept="video/mp4,video/quicktime,video/webm" files={videos} icon={Film} label="Videos" multiple onChange={handleVideos} />
          </div>
          <TextInput icon={Heart} label="Optional caption" value={caption} onChange={setCaption} placeholder="Example: Summer trip, 2018" />
          <WishStyleControls wishStyle={wishStyle} setWishStyle={setWishStyle} />
          {progress > 0 && progress < 100 && <div className="h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-rose-500" style={{ width: `${progress}%` }} /></div>}
          {error && <p className="rounded-md bg-red-50 p-4 font-semibold text-red-700">{error}</p>}
          {full && <p className="rounded-md bg-red-50 p-4 font-semibold text-red-700">Storage is full. Uploads are paused until the organizer frees space.</p>}
          {success && <p className="rounded-md bg-emerald-50 p-4 font-semibold text-emerald-700">Thank you! Your birthday memory has been submitted.</p>}
          <button className="flex min-h-14 w-full items-center justify-center gap-3 rounded-md bg-rose-500 px-5 text-lg font-black text-white shadow-sm transition hover:bg-rose-600 disabled:bg-slate-300" disabled={full} type="submit">
            <UploadCloud className="h-6 w-6" />
            Submit birthday memory
          </button>
        </fieldset>
        <StoryPreview
          caption={caption}
          guestName={guestName}
          previewKind={previewKind}
          previewPlaying={previewPlaying}
          previewText={previewText}
          previewUrl={previewUrl}
          setPreviewPlaying={setPreviewPlaying}
          setWishStyle={setWishStyle}
          wishStyle={wishStyle}
        />
      </form>
    </div>
  )
}

function WishStyleControls({ setWishStyle, wishStyle }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <div className="mb-3 flex items-center gap-2 font-black text-slate-900">
        <MousePointer2 className="h-5 w-5 text-rose-500" />
        Edit draggable wish text
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          <span className="mb-2 block text-sm font-bold text-slate-700">Wish font</span>
          <select className="min-h-12 w-full rounded-md border border-slate-200 bg-white px-3" value={wishStyle.font} onChange={(event) => setWishStyle((current) => ({ ...current, font: event.target.value }))}>
            <option value="classic">Classic</option>
            <option value="modern">Modern</option>
            <option value="playful">Playful</option>
            <option value="elegant">Elegant</option>
          </select>
        </label>
        <label>
          <span className="mb-2 block text-sm font-bold text-slate-700">Text size: {wishStyle.size}px</span>
          <input className="min-h-12 w-full accent-rose-500" min="22" max="54" step="1" type="range" value={wishStyle.size} onChange={(event) => setWishStyle((current) => ({ ...current, size: Number(event.target.value) }))} />
        </label>
      </div>
    </div>
  )
}

function StoryPreview({ caption, guestName, previewKind, previewPlaying, previewText, previewUrl, setPreviewPlaying, setWishStyle, wishStyle }) {
  const previewRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  function moveText(event) {
    if (!dragging || !previewRef.current) return
    const rect = previewRef.current.getBoundingClientRect()
    const point = event.touches?.[0] || event
    const x = Math.max(22, Math.min(78, ((point.clientX - rect.left) / rect.width) * 100))
    const y = Math.max(24, Math.min(78, ((point.clientY - rect.top) / rect.height) * 100))
    setWishStyle((current) => ({ ...current, x, y }))
  }

  return (
    <section className="rounded-lg bg-slate-950 p-3 text-white shadow-inner">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-rose-200">Story preview</p>
          <p className="text-xs text-white/55">Drag the wish text on the phone preview</p>
        </div>
        <button className="inline-flex min-h-11 items-center gap-2 rounded-md bg-white px-4 font-black text-slate-950" type="button" onClick={() => setPreviewPlaying(true)}><Play className="h-5 w-5" /> Preview</button>
      </div>
      <div
        className="relative mx-auto aspect-[9/16] max-h-[620px] w-full max-w-[360px] touch-none overflow-hidden rounded-[28px] border border-white/15 bg-slate-900"
        onMouseMove={moveText}
        onMouseUp={() => setDragging(false)}
        onTouchMove={moveText}
        onTouchEnd={() => setDragging(false)}
        ref={previewRef}
      >
        {!previewUrl && <img className="absolute inset-0 h-full w-full object-cover opacity-70" src={DEFAULT_SETTINGS.coverPhotoUrl} alt="" />}
        {previewKind === 'photo' && <img className="absolute inset-0 h-full w-full object-cover" src={previewUrl} alt="Selected preview" />}
        {previewKind === 'video' && <video className="absolute inset-0 h-full w-full object-cover" src={previewUrl} autoPlay={previewPlaying} muted loop playsInline />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
        <div className="absolute left-4 top-4 right-4">
          <p className="truncate text-sm font-black text-white">{guestName || 'Your name'}</p>
          {caption && <p className="truncate text-xs font-semibold text-white/70">{caption}</p>}
        </div>
        <div
          className="absolute z-10 w-[84%] select-none rounded-lg bg-black/25 px-3 py-2 text-center font-semibold leading-tight text-white shadow-lg backdrop-blur-sm"
          onMouseDown={() => setDragging(true)}
          onTouchStart={() => setDragging(true)}
          style={getWishTextStyle(wishStyle)}
        >
          {previewPlaying ? <TypedWish className="m-0" enabled text={previewText} /> : previewText}
        </div>
      </div>
    </section>
  )
}

function TextInput({ icon: Icon, label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-700">{label}</span>
      <span className="flex min-h-14 items-center gap-3 rounded-md border border-slate-200 bg-white px-4 focus-within:border-rose-400">
        <Icon className="h-5 w-5 text-rose-500" />
        <input className="w-full outline-none" placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} />
      </span>
    </label>
  )
}

function Textarea({ label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-700">{label}</span>
      <textarea className="min-h-32 w-full rounded-md border border-slate-200 p-4 outline-none focus:border-rose-400" placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  )
}

function FileInput({ accept, files, icon: Icon, label, multiple, onChange }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-700">{label}</span>
      <span className="flex min-h-20 flex-col items-center justify-center rounded-md border-2 border-dashed border-rose-200 bg-rose-50/50 p-4 text-center font-semibold text-slate-700">
        <Icon className="mb-2 h-7 w-7 text-rose-500" />
        Tap to choose files
        <input className="sr-only" type="file" accept={accept} multiple={multiple} onChange={(event) => onChange([...event.target.files])} />
      </span>
      {files.length > 0 && <p className="mt-2 text-sm text-slate-500">{files.length} selected, {formatBytes(files.reduce((sum, file) => sum + file.size, 0))}</p>}
    </label>
  )
}

function StorageBar({ stats, settings, selectedSize = 0 }) {
  const projected = stats.used + selectedSize
  const limit = Math.max(1, Number(settings.storageLimit) || DEFAULT_STORAGE_LIMIT)
  const projectedPercent = Math.min(100, (projected / limit) * 100)
  return (
    <div className="mt-6">
      <div className="mb-2 flex justify-between text-sm font-bold text-slate-600">
        <span>Estimated storage after submit</span>
        <span>{formatBytes(projected)} / {formatBytes(limit)}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full ${projectedPercent > 90 ? 'bg-red-500' : 'bg-rose-500'}`} style={{ width: `${projectedPercent}%` }} />
      </div>
      {projectedPercent > 85 && <p className="mt-3 text-sm font-bold text-red-600">Storage is almost full.</p>}
    </div>
  )
}

function OrganizerDashboard(props) {
  return (
    <div className="space-y-6">
      <PartySettingsPanel {...props} />
      <StoragePanel {...props} />
      <ControlRoomPanel {...props} />
      <ReviewPanel {...props} />
    </div>
  )
}

function PartySettingsPanel({ setSettings, settings }) {
  const [birthdayName, setBirthdayName] = useState(settings.birthdayName)
  const [partyTitle, setPartyTitle] = useState(settings.partyTitle)
  const [coverPhotoUrl, setCoverPhotoUrl] = useState(settings.coverPhotoUrl)
  const [coverFileId, setCoverFileId] = useState(settings.coverFileId)
  const [showWishesOnMedia, setShowWishesOnMedia] = useState(settings.showWishesOnMedia)
  const [typingEffect, setTypingEffect] = useState(settings.typingEffect)
  const [slideSeconds, setSlideSeconds] = useState(settings.slideSeconds)
  const [textAnimation, setTextAnimation] = useState(settings.textAnimation)
  const [transitionStyle, setTransitionStyle] = useState(settings.transitionStyle)
  const [songName, setSongName] = useState(settings.songName)
  const [songUrl, setSongUrl] = useState(settings.songUrl)
  const [songFileId, setSongFileId] = useState(settings.songFileId)
  const [coverError, setCoverError] = useState('')
  const [songError, setSongError] = useState('')

  async function chooseCover(file) {
    setCoverError('')
    if (!file) return
    if (!ACCEPTED_IMAGES.includes(file.type)) {
      setCoverError('Please choose a JPG, PNG, or WEBP cover photo.')
      return
    }
    if (file.size > IMAGE_LIMIT) {
      setCoverError('Cover photo must be 10MB or smaller for this local demo.')
      return
    }
    const image = await compressImageIfPossible(file)
    try {
      const id = `party-cover-${crypto.randomUUID()}`
      await storageProvider.saveFile(id, image)
      setCoverFileId(id)
      setCoverPhotoUrl(URL.createObjectURL(image))
    } catch (err) {
      setCoverError(err.message || 'Could not save the cover photo.')
    }
  }

  async function chooseSong(file) {
    setSongError('')
    if (!file) return
    if (!ACCEPTED_AUDIO.includes(file.type)) {
      setSongError('Please choose an MP3, WAV, OGG, WEBM, or M4A audio file.')
      return
    }
    if (file.size > AUDIO_LIMIT) {
      setSongError('Song file must be 20MB or smaller for this local demo.')
      return
    }
    try {
      const id = `party-song-${crypto.randomUUID()}`
      await storageProvider.saveFile(id, file)
      setSongName(file.name)
      setSongFileId(id)
      setSongUrl(URL.createObjectURL(file))
    } catch (err) {
      setSongError(err.message || 'Could not save the song file.')
    }
  }

  function savePartySettings() {
    setSettings((current) => ({
      ...current,
      birthdayName: birthdayName.trim() || DEFAULT_SETTINGS.birthdayName,
      partyTitle: partyTitle.trim() || DEFAULT_SETTINGS.partyTitle,
      coverPhotoUrl,
      coverFileId,
      showWishesOnMedia,
      typingEffect,
      slideSeconds: Math.max(3, Math.min(15, Number(slideSeconds) || DEFAULT_SETTINGS.slideSeconds)),
      textAnimation,
      transitionStyle,
      songName: songName || DEFAULT_SETTINGS.songName,
      songUrl,
      songFileId,
    }))
  }

  return (
    <section className="rounded-lg border border-rose-100 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="flex-1">
          <h2 className="flex items-center gap-2 text-2xl font-black text-slate-950"><PartyPopper className="h-6 w-6 text-rose-500" /> Birthday Party Settings</h2>
          <p className="mt-2 text-sm text-slate-500">Set the cover screen shown before the presentation starts and after it finishes.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <TextInput icon={UserRound} label="Whose birthday party is it?" value={birthdayName} onChange={setBirthdayName} placeholder="Example: Sofia" />
            <TextInput icon={Sparkles} label="Party title" value={partyTitle} onChange={setPartyTitle} placeholder="Example: Sofia's 30th Birthday" />
          </div>
          <label className="mt-5 block">
            <span className="mb-2 block text-sm font-bold text-slate-700">Cover photo</span>
            <span className="flex min-h-16 items-center justify-center gap-3 rounded-md border-2 border-dashed border-rose-200 bg-rose-50/50 p-4 text-center font-semibold text-slate-700">
              <Image className="h-6 w-6 text-rose-500" />
              Choose a static cover photo
              <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => chooseCover(event.target.files[0])} />
            </span>
          </label>
          {coverError && <p className="mt-3 rounded-md bg-red-50 p-3 text-sm font-semibold text-red-700">{coverError}</p>}
          <label className="mt-5 block">
            <span className="mb-2 block text-sm font-bold text-slate-700">Birthday song</span>
            <span className="flex min-h-16 items-center justify-center gap-3 rounded-md border-2 border-dashed border-rose-200 bg-rose-50/50 p-4 text-center font-semibold text-slate-700">
              <Music className="h-6 w-6 text-rose-500" />
              Choose song audio
              <input className="sr-only" type="file" accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/webm,audio/mp4,audio/x-m4a,.m4a" onChange={(event) => chooseSong(event.target.files[0])} />
            </span>
          </label>
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-md bg-slate-50 p-3 text-sm font-semibold text-slate-700">
            <Music className="h-5 w-5 text-rose-500" />
            {songName || DEFAULT_SETTINGS.songName}
            {songUrl && <button className="ml-auto rounded-md border border-slate-200 px-3 py-2 text-xs font-black text-slate-600" type="button" onClick={() => { setSongName(DEFAULT_SETTINGS.songName); setSongUrl(''); setSongFileId('') }}>Remove song</button>}
          </div>
          {songError && <p className="mt-3 rounded-md bg-red-50 p-3 text-sm font-semibold text-red-700">{songError}</p>}
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="flex min-h-14 items-center justify-between gap-3 rounded-md border border-slate-200 px-4">
              <span className="font-bold text-slate-700">Show wishes on photos/videos</span>
              <input className="h-5 w-5 accent-rose-500" type="checkbox" checked={showWishesOnMedia} onChange={(event) => setShowWishesOnMedia(event.target.checked)} />
            </label>
            <label className="flex min-h-14 items-center justify-between gap-3 rounded-md border border-slate-200 px-4">
              <span className="font-bold text-slate-700">Typing effect for wishes</span>
              <input className="h-5 w-5 accent-rose-500" type="checkbox" checked={typingEffect} onChange={(event) => setTypingEffect(event.target.checked)} />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">Slide duration: {slideSeconds}s</span>
              <input className="w-full accent-rose-500" min="3" max="15" step="1" type="range" value={slideSeconds} onChange={(event) => setSlideSeconds(event.target.value)} />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">Text animation</span>
              <select className="min-h-12 w-full rounded-md border border-slate-200 px-3" value={textAnimation} onChange={(event) => setTextAnimation(event.target.value)}>
                <option value="rise">Rise</option>
                <option value="zoom">Zoom</option>
                <option value="soft">Soft fade</option>
              </select>
            </label>
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-bold text-slate-700">Slide transition</span>
              <select className="min-h-12 w-full rounded-md border border-slate-200 px-3" value={transitionStyle} onChange={(event) => setTransitionStyle(event.target.value)}>
                <option value="fade">Fade</option>
                <option value="slide">Slide</option>
                <option value="zoom">Cinematic zoom</option>
              </select>
            </label>
          </div>
          <button className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-rose-500 px-5 font-black text-white" type="button" onClick={savePartySettings}><Save className="h-5 w-5" /> Save party settings</button>
        </div>
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-950 lg:w-96">
          <img className="h-56 w-full object-cover opacity-85" src={coverPhotoUrl} alt="Party cover preview" />
          <div className="p-4 text-white">
            <p className="text-sm font-black uppercase tracking-[0.2em] text-amber-300">Celebrating</p>
            <p className="mt-1 text-2xl font-black">{birthdayName || DEFAULT_SETTINGS.birthdayName}</p>
            <p className="mt-1 text-white/70">{partyTitle || DEFAULT_SETTINGS.partyTitle}</p>
            <p className="mt-3 flex items-center gap-2 text-sm text-white/70"><Music className="h-4 w-4" /> {songName || DEFAULT_SETTINGS.songName}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function StoragePanel({ clearRejected, deleteFile, exportList, setSettings, settings, stats, submissions }) {
  const [limitGb, setLimitGb] = useState((settings.storageLimit / GB).toFixed(1))
  const rejectedCount = submissions.filter((submission) => submission.status === 'rejected').length
  const parsedLimitGb = Number(limitGb)
  const canSaveLimit = Number.isFinite(parsedLimitGb) && parsedLimitGb >= 0.1

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-black text-slate-950"><HardDrive className="h-6 w-6 text-rose-500" /> Storage Control Panel</h2>
          <p className="mt-2 text-sm text-slate-500">Local demo storage uses IndexedDB and localStorage. Browser storage is for testing, not final event production hosting.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-200 px-4 font-bold" type="button" onClick={exportList}><Download className="h-5 w-5" /> Export list</button>
          <button className="inline-flex min-h-11 items-center gap-2 rounded-md bg-slate-900 px-4 font-bold text-white" type="button" onClick={clearRejected}><Trash2 className="h-5 w-5" /> Clear rejected ({rejectedCount})</button>
        </div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-5">
        <Stat label="Used" value={formatBytes(stats.used)} />
        <Stat label="Remaining" value={formatBytes(stats.remaining)} />
        <Stat label="Photos" value={stats.photos} />
        <Stat label="Videos" value={stats.videos} />
        <Stat label="Wishes" value={stats.wishes} />
      </div>
      <StorageBar stats={stats} settings={settings} />
      <div className="mt-5 flex flex-col gap-3 rounded-md bg-slate-50 p-4 sm:flex-row sm:items-end">
        <label className="flex-1">
          <span className="mb-2 block text-sm font-bold">Maximum storage limit in GB</span>
          <input className="min-h-12 w-full rounded-md border border-slate-200 px-3" min="0.1" step="0.1" type="number" value={limitGb} onChange={(event) => setLimitGb(event.target.value)} />
        </label>
        <button className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-rose-500 px-5 font-black text-white disabled:bg-slate-300" disabled={!canSaveLimit} type="button" onClick={() => setSettings((current) => ({ ...current, storageLimit: parsedLimitGb * GB }))}><Save className="h-5 w-5" /> Save limit</button>
      </div>
      {!canSaveLimit && <p className="mt-2 text-sm font-semibold text-red-600">Storage limit must be 0.1GB or higher.</p>}
      <div className="mt-5 overflow-hidden rounded-md border border-slate-200">
        <div className="grid grid-cols-[1fr_110px_145px_72px] bg-slate-50 px-3 py-2 text-xs font-black uppercase text-slate-500">
          <span>Media item</span><span>Size</span><span>Upload date</span><span></span>
        </div>
        {stats.files.length === 0 && <p className="p-4 text-sm text-slate-500">No uploaded media yet.</p>}
        {stats.files.map((file) => (
          <div className="grid grid-cols-[1fr_110px_145px_72px] items-center border-t border-slate-100 px-3 py-3 text-sm" key={file.id}>
            <span className="truncate font-semibold">{file.name}</span>
            <span>{formatBytes(file.size)}</span>
            <span>{formatDate(file.uploadedAt)}</span>
            <button className="flex h-9 w-9 items-center justify-center rounded-md text-red-600 hover:bg-red-50" type="button" title="Delete file" onClick={() => deleteFile(file.id)}><Trash2 className="h-5 w-5" /></button>
          </div>
        ))}
      </div>
    </section>
  )
}

function ControlRoomPanel({ deleteSubmission, hiddenMomentIds, mediaUrls, submissions, toggleHiddenMoment, updateSubmission }) {
  const allMoments = [...organizerMoments, ...submissions]
  const visibleCount = allMoments.filter((moment) => !hiddenMomentIds.includes(moment.id)).length

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-black text-slate-950">Control Room Queue</h2>
          <p className="mt-2 text-sm text-slate-500">See every upload and wish in one queue. Hide items to keep them out of Party Mode, or delete guest submissions completely.</p>
        </div>
        <div className="rounded-md bg-slate-50 px-4 py-3 text-sm font-black text-slate-700">{visibleCount} visible / {allMoments.length} total</div>
      </div>
      <div className="mt-5 space-y-3">
        {allMoments.map((moment) => {
          const hidden = hiddenMomentIds.includes(moment.id)
          const mediaSize = moment.files.reduce((sum, file) => sum + file.size, 0)
          return (
            <article className={`grid gap-3 rounded-lg border p-3 md:grid-cols-[84px_1fr_auto] md:items-center ${hidden ? 'border-slate-200 bg-slate-50 opacity-65' : 'border-rose-100 bg-white'}`} key={moment.id}>
              <div className="h-20 w-full overflow-hidden rounded-md bg-slate-900 md:w-20">
                {moment.files[0]?.kind === 'photo' && <img className="h-full w-full object-cover" src={getMediaSrc(moment.files[0], mediaUrls)} alt="" />}
                {moment.files[0]?.kind === 'video' && <video className="h-full w-full object-cover" src={getMediaSrc(moment.files[0], mediaUrls)} muted />}
                {moment.files[0]?.kind === 'demo-video' && <img className="h-full w-full object-cover" src={getMediaSrc(moment.files[0], mediaUrls)} alt="" />}
                {!moment.files[0] && <div className="flex h-full w-full items-center justify-center bg-rose-50 text-rose-600"><Heart className="h-7 w-7" /></div>}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-lg font-black text-slate-950">{moment.caption || moment.guestName}</p>
                  <span className={`rounded-full px-3 py-1 text-xs font-black uppercase ${hidden ? 'bg-slate-200 text-slate-600' : moment.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : moment.status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>{hidden ? 'hidden' : moment.status}</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-500">{moment.guestName} · {moment.files.length} media · {moment.wish ? 'wish included' : 'no wish'} · {formatBytes(mediaSize)}</p>
                {moment.wish && <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-700">{moment.wish}</p>}
              </div>
              <div className="flex flex-wrap gap-2 md:justify-end">
                <button className="inline-flex min-h-10 items-center gap-2 rounded-md border border-slate-200 px-3 font-bold text-slate-700" type="button" onClick={() => toggleHiddenMoment(moment.id)}>
                  {hidden ? <Eye className="h-5 w-5" /> : <EyeOff className="h-5 w-5" />}
                  {hidden ? 'Show' : 'Hide'}
                </button>
                {!moment.type && (
                  <>
                    <button className="inline-flex min-h-10 items-center gap-2 rounded-md bg-emerald-600 px-3 font-bold text-white" type="button" onClick={() => updateSubmission(moment.id, { status: 'approved' })}><Check className="h-5 w-5" /> Approve</button>
                    <button className="inline-flex min-h-10 items-center gap-2 rounded-md bg-amber-500 px-3 font-bold text-white" type="button" onClick={() => updateSubmission(moment.id, { status: 'rejected' })}><X className="h-5 w-5" /> Reject</button>
                    <button className="inline-flex min-h-10 items-center gap-2 rounded-md border border-red-200 px-3 font-bold text-red-600" type="button" onClick={() => deleteSubmission(moment.id)}><Trash2 className="h-5 w-5" /> Delete</button>
                  </>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function ReviewPanel({ approvedSubmissions, deleteSubmission, mediaUrls, moveApproved, submissions, updateSubmission }) {
  return (
    <section className="grid gap-6 xl:grid-cols-[1fr_0.75fr]">
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-2xl font-black text-slate-950">Organizer Review</h2>
        <div className="mt-4 space-y-4">
          {submissions.length === 0 && <p className="rounded-md bg-slate-50 p-4 text-slate-500">Guest submissions will appear here for approval before playback.</p>}
          {submissions.map((submission) => (
            <SubmissionCard key={submission.id} deleteSubmission={deleteSubmission} mediaUrls={mediaUrls} submission={submission} updateSubmission={updateSubmission} />
          ))}
        </div>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-2xl font-black text-slate-950">Approved Playback Queue</h2>
        <div className="mt-4 space-y-3">
          {approvedSubmissions.map((submission, index) => (
            <div className="flex items-center gap-3 rounded-md border border-slate-200 p-3" key={submission.id}>
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-rose-50 font-black text-rose-600">{index + 1}</div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{submission.caption || submission.guestName}</p>
                <p className="text-sm text-slate-500">{submission.files.length} media, {submission.wish ? 'wish included' : 'no wish'}</p>
              </div>
              <button className="rounded-md p-2 hover:bg-slate-50" title="Move up" type="button" onClick={() => moveApproved(submission.id, -1)}><ChevronUp className="h-5 w-5" /></button>
              <button className="rounded-md p-2 hover:bg-slate-50" title="Move down" type="button" onClick={() => moveApproved(submission.id, 1)}><ChevronDown className="h-5 w-5" /></button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function SubmissionCard({ deleteSubmission, mediaUrls, submission, updateSubmission }) {
  const impact = submission.files.reduce((sum, file) => sum + file.size, 0)
  return (
    <article className="rounded-lg border border-slate-200 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-lg font-black text-slate-950">{submission.guestName}</p>
          <p className="text-sm text-slate-500">{formatDate(submission.createdAt)} · {formatBytes(impact)}</p>
          <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-black uppercase ${submission.status === 'approved' ? 'bg-emerald-50 text-emerald-700' : submission.status === 'rejected' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>{submission.status} review</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="inline-flex min-h-10 items-center gap-2 rounded-md bg-emerald-600 px-3 font-bold text-white" type="button" onClick={() => updateSubmission(submission.id, { status: 'approved' })}><Check className="h-5 w-5" /> Approve</button>
          <button className="inline-flex min-h-10 items-center gap-2 rounded-md bg-amber-500 px-3 font-bold text-white" type="button" onClick={() => updateSubmission(submission.id, { status: 'rejected' })}><X className="h-5 w-5" /> Reject</button>
          <button className="inline-flex min-h-10 items-center gap-2 rounded-md border border-red-200 px-3 font-bold text-red-600" type="button" onClick={() => deleteSubmission(submission.id)}><Trash2 className="h-5 w-5" /> Delete</button>
        </div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <Textarea label="Edit wish" value={submission.wish} onChange={(wish) => updateSubmission(submission.id, { wish })} />
        <TextInput icon={Heart} label="Edit caption" value={submission.caption} onChange={(caption) => updateSubmission(submission.id, { caption })} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {submission.files.map((file) => (
          <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-50" key={file.id}>
            {file.kind === 'photo' && <img className="h-36 w-full object-cover" src={getMediaSrc(file, mediaUrls)} alt={file.name} />}
            {file.kind === 'video' && <video className="h-36 w-full object-cover" src={getMediaSrc(file, mediaUrls)} controls />}
            {file.kind === 'demo-video' && <img className="h-36 w-full object-cover" src={getMediaSrc(file, mediaUrls)} alt={file.name} />}
            <div className="p-3 text-sm">
              <p className="truncate font-bold">{file.name}</p>
              <p className="text-slate-500">{formatBytes(file.size)}</p>
            </div>
          </div>
        ))}
      </div>
    </article>
  )
}

function SharePage() {
  const uploadLink = `${window.location.origin}/upload`
  const presentLink = `${window.location.origin}/present`
  const message = `Hi! We're preparing a birthday surprise video wall. Please upload your photos, videos, and birthday wishes here before the event: ${uploadLink}`
  return (
    <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="rounded-lg border border-rose-100 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-2xl font-black text-slate-950"><Link className="h-6 w-6 text-rose-500" /> Pre-event Upload Link</h2>
        <p className="mt-3 text-slate-600">Send this link to friends and family before the event</p>
        <div className="mt-5 flex min-h-14 items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-4">
          <span className="truncate text-sm font-semibold">{uploadLink}</span>
          <button className="rounded-md bg-rose-500 p-3 text-white" type="button" title="Copy link" onClick={() => copyText(uploadLink)}><Copy className="h-5 w-5" /></button>
        </div>
        <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-4">
          <p className="mb-2 font-black text-slate-900">Party presentation link</p>
          <div className="flex min-h-12 items-center justify-between gap-3">
            <span className="truncate text-sm font-semibold">{presentLink}</span>
            <button className="rounded-md bg-slate-900 p-3 text-white" type="button" title="Copy presentation link" onClick={() => copyText(presentLink)}><Copy className="h-5 w-5" /></button>
          </div>
        </div>
        <div className="mt-5 rounded-md bg-emerald-50 p-4">
          <p className="mb-2 font-black text-emerald-900">Suggested WhatsApp message</p>
          <p className="leading-7 text-emerald-900">{message}</p>
        </div>
      </div>
      <div className="rounded-lg border border-rose-100 bg-white p-6 shadow-sm">
        <div className="mx-auto grid aspect-square max-w-sm grid-cols-7 gap-2 rounded-lg border border-slate-200 bg-white p-5">
          {Array.from({ length: 49 }).map((_, index) => (
            <div key={index} className={`rounded-sm ${[0, 1, 2, 7, 14, 42, 43, 44, 35, 28, 4, 5, 6, 13, 20, 46, 47, 48, 41, 34, 16, 18, 24, 30, 32, 38].includes(index) ? 'bg-slate-950' : 'bg-rose-50'}`} />
          ))}
        </div>
        <p className="mt-4 text-center font-bold text-slate-600">QR code placeholder for the pre-event upload page</p>
      </div>
    </section>
  )
}

function Playback({ submissions, mediaUrls, settings }) {
  const presentationRef = useRef(null)
  const audioRef = useRef(null)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [loop, setLoop] = useState(false)
  const slides = submissions.flatMap((submission) => {
    const mediaSlides = submission.files.map((file) => ({ ...submission, file }))
    if (!submission.wish) return mediaSlides
    if (mediaSlides.length > 0 && settings.showWishesOnMedia) return mediaSlides
    return [...mediaSlides, { ...submission, file: null }]
  })
  const active = playing ? slides[index] : null
  const coverPhotoUrl = settings.coverPhotoUrl || DEFAULT_SETTINGS.coverPhotoUrl
  const birthdayName = settings.birthdayName || DEFAULT_SETTINGS.birthdayName
  const partyTitle = settings.partyTitle || DEFAULT_SETTINGS.partyTitle
  const slideMotion = getSlideMotion(settings.transitionStyle)
  const textMotion = getTextMotion(settings.textAnimation)
  const slideDuration = Math.max(3, Math.min(15, Number(settings.slideSeconds) || DEFAULT_SETTINGS.slideSeconds)) * 1000
  const shouldUseVideoDuration = playing && active?.file?.kind === 'video'

  const playSong = useCallback(async () => {
    if (!soundOn || !settings.songUrl || !audioRef.current) return
    audioRef.current.currentTime = 0
    audioRef.current.volume = 0.75
    audioRef.current.loop = loop
    await audioRef.current.play()
  }, [loop, settings.songUrl, soundOn])

  const stopSong = useCallback(() => {
    if (audioRef.current) audioRef.current.pause()
  }, [])

  useEffect(() => {
    if (!playing || slides.length === 0) return
    if (shouldUseVideoDuration) return
    const timer = setTimeout(() => {
      if (index >= slides.length - 1) {
        if (loop) {
          setIndex(0)
        } else {
          setPlaying(false)
          setIndex(0)
          stopSong()
        }
      } else {
        setIndex((current) => current + 1)
      }
    }, slideDuration)
    return () => clearTimeout(timer)
  }, [index, loop, playing, shouldUseVideoDuration, slideDuration, slides.length, stopSong])

  useEffect(() => {
    if (!playing) {
      stopSong()
      return
    }
    if (soundOn) {
      playSong().catch(() => setSoundOn(false))
    } else {
      stopSong()
    }
  }, [loop, playSong, playing, settings.songUrl, soundOn, stopSong])

  useEffect(() => () => stopSong(), [stopSong])

  function startPresentation() {
    if (slides.length === 0) return
    setIndex(0)
    setPlaying(true)
    setSoundOn(Boolean(settings.songUrl))
  }

  async function enterFullScreen() {
    if (presentationRef.current?.requestFullscreen) {
      await presentationRef.current.requestFullscreen()
    }
  }

  function goToNextSlide() {
    if (slides.length === 0) return
    if (index >= slides.length - 1) {
      if (loop) {
        setIndex(0)
      } else {
        setPlaying(false)
        setIndex(0)
        stopSong()
      }
    } else {
      setIndex((current) => current + 1)
    }
  }

  return (
    <section className="min-h-screen bg-slate-950 text-white">
      {settings.songUrl && <audio ref={audioRef} src={settings.songUrl} />}
      <div ref={presentationRef} className="relative min-h-screen bg-slate-950">
        <div className="absolute right-4 top-4 z-30 flex flex-wrap justify-end gap-2">
          <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-white/15 bg-black/35 px-4 font-black text-white backdrop-blur hover:bg-white/10" type="button" onClick={enterFullScreen}><Expand className="h-5 w-5" /> Full screen</button>
          <button className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-4 font-black backdrop-blur ${soundOn ? 'border-emerald-300/40 bg-emerald-500/25 text-white' : 'border-white/15 bg-black/35 text-white'}`} disabled={!settings.songUrl} type="button" onClick={() => setSoundOn((value) => !value)}>{soundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />} Sound</button>
          <button className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-md border px-4 font-black backdrop-blur ${loop ? 'border-amber-300/40 bg-amber-500/25 text-white' : 'border-white/15 bg-black/35 text-white'}`} type="button" onClick={() => setLoop((value) => !value)}><Repeat className="h-5 w-5" /> Loop</button>
        </div>
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden">
          {!playing && (
            <>
              <img className="absolute inset-0 h-full w-full object-cover opacity-70" src={coverPhotoUrl} alt="Birthday party cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/20" />
              <div className="relative z-10 px-6 text-center">
                <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
                  <p className="text-sm font-black uppercase tracking-[0.35em] text-amber-300">Celebrating</p>
                  <h3 className="mt-4 text-5xl font-black leading-tight sm:text-7xl">{birthdayName}</h3>
                  <p className="mx-auto mt-4 max-w-3xl text-2xl font-semibold text-white/85">{partyTitle}</p>
                  {!settings.songUrl && <p className="mx-auto mt-5 max-w-xl rounded-md bg-black/35 px-4 py-3 text-sm font-semibold text-white/75 backdrop-blur">Upload a real birthday song in Organizer settings to enable sound.</p>}
                </motion.div>
              </div>
              <button className="absolute bottom-6 right-6 z-20 inline-flex min-h-14 items-center justify-center gap-2 rounded-md bg-rose-500 px-6 text-sm font-black uppercase tracking-[0.18em] text-white shadow-lg outline-none hover:bg-rose-600 disabled:bg-white/20 sm:bottom-8 sm:right-8" disabled={slides.length === 0} type="button" onClick={startPresentation}><Play className="h-5 w-5" /> Start</button>
            </>
          )}
          {playing && !active && <p className="text-xl font-bold">Approve submissions to build the party playback queue.</p>}
          <AnimatePresence mode="wait">
            {active?.file?.kind === 'photo' && (
              <motion.div className="absolute inset-0" key={`${index}-${active.file.id}`} transition={{ duration: 0.8 }} {...slideMotion}>
                <img className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl" src={getMediaSrc(active.file, mediaUrls)} alt="" />
                <img className="absolute inset-0 m-auto h-full max-h-full w-full max-w-full object-contain opacity-95" src={getMediaSrc(active.file, mediaUrls)} alt={active.caption || active.guestName} />
              </motion.div>
            )}
            {active?.file?.kind === 'video' && (
              <motion.video className="absolute inset-0 h-full w-full object-cover opacity-90" key={`${index}-${active.file.id}`} src={getMediaSrc(active.file, mediaUrls)} autoPlay muted={!soundOn} playsInline transition={{ duration: 0.8 }} onEnded={goToNextSlide} {...slideMotion} />
            )}
            {active?.file?.kind === 'demo-video' && <DemoVideoMoment active={active} mediaUrls={mediaUrls} slideMotion={slideMotion} />}
          </AnimatePresence>
          {active && !active.file && (
            <>
              <img className="absolute inset-0 h-full w-full object-cover opacity-35" src={coverPhotoUrl} alt="" />
              <div className="absolute inset-0 bg-black/65" />
              <motion.div className="relative z-10 mx-auto max-w-5xl px-6 text-center" key={`${index}-${active.id}-wish`} transition={{ duration: 0.7 }} {...textMotion}>
                <p className="text-sm font-black uppercase tracking-[0.3em] text-amber-300">{active.guestName}</p>
                <h3 className="mt-4 text-3xl font-black text-white/95 sm:text-5xl">{active.caption || 'Birthday wish'}</h3>
                <TypedWish className="mx-auto mt-8 max-h-[46vh] max-w-5xl overflow-hidden text-balance text-2xl font-semibold leading-tight text-white sm:text-5xl" enabled={settings.typingEffect} text={active.wish} />
              </motion.div>
            </>
          )}
          {active?.file && (
            <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/55 via-transparent to-black/20">
              <motion.div className="absolute left-8 top-8 right-8" key={`${index}-${active.id}`} transition={{ duration: 0.7 }} {...textMotion}>
                <p className="text-sm font-black uppercase tracking-[0.25em] text-amber-300">{active.guestName}</p>
                <h3 className="mt-2 max-w-4xl text-2xl font-black sm:text-4xl">{active.caption || 'Birthday memory'}</h3>
              </motion.div>
              {active.wish && settings.showWishesOnMedia && (
                <motion.div className="absolute z-20 w-[82%] rounded-xl bg-black/35 px-5 py-4 text-center text-white shadow-2xl backdrop-blur-sm" key={`${index}-${active.id}-wish-overlay`} style={getWishTextStyle(active.wishStyle)} transition={{ duration: 0.7 }} {...textMotion}>
                  <TypedWish className="m-0 text-balance font-semibold leading-tight" enabled={settings.typingEffect} text={active.wish} />
                </motion.div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default App

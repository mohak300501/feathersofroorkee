import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Bird, Camera, User, Users } from 'lucide-react'
import LoadingSpinner from '../components/General/LoadingSpinner'

interface PublicBirdPhoto {
  id: string
  imagekitFilePath?: string
  driveFileId?: string
  addedAt?: string
  birdCommonName: string
  birdCommonCode: string
}

interface PublicWalkPhoto {
  id: string
  imagekitFilePath?: string
  driveFileId?: string
  info?: string
  addedAt?: string
  walkCode: string
  walkTitle: string
}

interface PublicProfileData {
  username: string
  userPhoto: string
  birdIdBySound: { id: string; commonName: string; commonCode: string }[]
  birdPhotoCount: number
  walkPhotoCount: number
  birdPhotos: PublicBirdPhoto[]
  walkPhotos: PublicWalkPhoto[]
  walksAttended: {
    id: string
    walkCode: string
    title: string
    datetime: string
    location: string
  }[]
}

const imageUrl = (imagekitFilePath?: string, driveFileId?: string, width = 800) => {
  if (imagekitFilePath) {
    return imagekitFilePath.startsWith('http')
      ? imagekitFilePath
      : `${import.meta.env.VITE_IMAGEKIT_URL_ENDPOINT}${imagekitFilePath}`
  }
  return driveFileId ? `https://drive.google.com/thumbnail?id=${driveFileId}&sz=w${width}` : ''
}

const PublicProfile = () => {
  const { username: rawUsername } = useParams<{ username: string }>()
  const username = rawUsername?.replace(/^@/, '') // React Router 6+ doesn't allow @ in route
  const [profile, setProfile] = useState<PublicProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showBirdList, setShowBirdList] = useState(false)

  useEffect(() => {
    let active = true
    const fetchProfile = async () => {
      setLoading(true)
      setError(null)
      setProfile(null)
      setShowBirdList(false)
      try {
        const query = new URLSearchParams({ username: username || '' })
        console.log(query)
        const response = await fetch(`/api/General/publicProfile?${query}`)
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'Unable to load this profile.')
        if (!data.success || !data.profile) throw new Error('Invalid public profile response.')
        if (active) setProfile(data.profile as PublicProfileData)
      } catch (fetchError) {
        console.error('Error fetching public profile:', fetchError)
        if (active) {
          setError(fetchError instanceof Error ? fetchError.message : 'Unable to load this profile.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void fetchProfile()
    return () => { active = false }
  }, [username])

  if (loading) return <LoadingSpinner />

  if (error || !profile) {
    return (
      <div className="glass-card mx-auto max-w-2xl py-16 text-center">
        <User className="mx-auto mb-4 h-12 w-12 text-slate-400" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile unavailable</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">{error || 'This profile could not be found.'}</p>
      </div>
    )
  }

  const profilePhotoUrl = imageUrl(profile.userPhoto)
  const identifiedBirdCount = profile.birdIdBySound.length

  return (
    <div className="mx-auto max-w-6xl space-y-10 animate-fade-in">
      <header className="glass-card flex flex-col items-center gap-6 p-8 text-center sm:flex-row sm:text-left">
        <div className="h-32 w-32 shrink-0 overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-lg dark:border-slate-700 dark:bg-slate-800">
          {profilePhotoUrl ? (
            <img src={profilePhotoUrl} alt={`@${profile.username}`} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-400">
              <User className="h-14 w-14" />
            </div>
          )}
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">Public profile</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">@{profile.username}</h1>
          <p className="mt-2 text-slate-600 dark:text-slate-300">Check out my stats below!</p>
        </div>
      </header>

      {(identifiedBirdCount > 0 || profile.walksAttended.length > 0 || profile.birdPhotoCount > 0 || profile.walkPhotoCount > 0) && (
        <section aria-label="Profile highlights" className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {identifiedBirdCount > 0 && (
            <div className="glass-card p-5 text-center">
              <Bird className="mx-auto mb-2 h-7 w-7 text-primary-600 dark:text-primary-400" />
              <p className="text-slate-700 dark:text-slate-200">
                I can identify{' '}
                <button
                  type="button"
                  aria-expanded={showBirdList}
                  aria-controls="sound-identified-birds"
                  onClick={() => setShowBirdList(open => !open)}
                  className="font-bold text-primary-600 hover:underline dark:text-primary-400"
                >
                  {identifiedBirdCount}
                </button>{' '}
                birds by sound alone!
              </p>
              {showBirdList && (
                <ul id="sound-identified-birds" className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-left dark:border-slate-700">
                  {profile.birdIdBySound.map(bird => (
                    <li key={bird.id}>
                      {bird.commonCode ? (
                        <Link to={`/bird/${encodeURIComponent(bird.commonCode)}`} className="text-primary-600 hover:underline dark:text-primary-400">
                          {bird.commonName}
                        </Link>
                      ) : (
                        <span className="text-slate-600 dark:text-slate-300">{bird.commonName}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {profile.walksAttended.length > 0 && (
            <div className="glass-card p-5 text-center">
              <Users className="mx-auto mb-2 h-7 w-7 text-primary-600 dark:text-primary-400" />
              <p className="font-bold text-slate-900 dark:text-white">{profile.walksAttended.length}</p>
              <p className="text-slate-600 dark:text-slate-300">Walks attended</p>
            </div>
          )}
          {profile.birdPhotoCount > 0 && (
            <div className="glass-card p-5 text-center">
              <Camera className="mx-auto mb-2 h-7 w-7 text-primary-600 dark:text-primary-400" />
              <p className="font-bold text-slate-900 dark:text-white">{profile.birdPhotoCount}</p>
              <p className="text-slate-600 dark:text-slate-300">Bird photos</p>
            </div>
          )}
          {profile.walkPhotoCount > 0 && (
            <div className="glass-card p-5 text-center">
              <Camera className="mx-auto mb-2 h-7 w-7 text-primary-600 dark:text-primary-400" />
              <p className="font-bold text-slate-900 dark:text-white">{profile.walkPhotoCount}</p>
              <p className="text-slate-600 dark:text-slate-300">Walk photos</p>
            </div>
          )}
        </section>
      )}

      {profile.birdPhotos.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Latest bird photos</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {profile.birdPhotos.map(photo => {
              const src = imageUrl(photo.imagekitFilePath, photo.driveFileId)
              const tile = (
                <div className="overflow-hidden rounded-xl bg-slate-200 shadow-md dark:bg-slate-800">
                  {src ? <img src={src} alt={photo.birdCommonName} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-300 hover:scale-105" /> : <div className="aspect-square" />}
                  <p className="truncate p-3 text-sm font-medium text-slate-700 dark:text-slate-200">{photo.birdCommonName}</p>
                </div>
              )
              return photo.birdCommonCode
                ? <Link key={photo.id} to={`/bird/${encodeURIComponent(photo.birdCommonCode)}`} aria-label={`View ${photo.birdCommonName}`} className="min-w-0">{tile}</Link>
                : <div key={photo.id} className="min-w-0">{tile}</div>
            })}
          </div>
        </section>
      )}

      {profile.walkPhotos.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Latest walk photos</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {profile.walkPhotos.map(photo => {
              const src = imageUrl(photo.imagekitFilePath, photo.driveFileId)
              const tile = (
                <div className="overflow-hidden rounded-xl bg-slate-200 shadow-md dark:bg-slate-800">
                  {src ? <img src={src} alt={photo.walkTitle} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-300 hover:scale-105" /> : <div className="aspect-square" />}
                  <p className="truncate p-3 text-sm font-medium text-slate-700 dark:text-slate-200">{photo.walkTitle}</p>
                </div>
              )
              return photo.walkCode
                ? <Link key={photo.id} to={`/walk/${encodeURIComponent(photo.walkCode)}`} aria-label={`View ${photo.walkTitle}`} className="min-w-0">{tile}</Link>
                : <div key={photo.id} className="min-w-0">{tile}</div>
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export default PublicProfile;
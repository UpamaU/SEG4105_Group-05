/**
 * Club-only form for editing the current club's public profile.
 */
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { useToast } from '../components/useToast'
import { useRole } from '../context/useRole'
import {
  CATEGORIES,
  getClubForCurrentUser,
  updateClubProfile,
  type Category,
} from '../lib/api'

type FieldErrors = {
  name?: string
  category?: string
  contactEmail?: string
}

/** Simple email shape check matching the API. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Chevron-left glyph for the back control. */
function BackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15 6 9 12l6 6"
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Builds initials from a display name for the logo preview. */
function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?'
}

/** Club edit-profile form; students are sent home. */
export function EditClubProfile() {
  const { role } = useRole()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [category, setCategory] = useState<Category | ''>('')
  const [contactEmail, setContactEmail] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [loaded, setLoaded] = useState(false)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [apiError, setApiError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (role !== 'club') return

    let cancelled = false
    getClubForCurrentUser()
      .then((club) => {
        if (cancelled) return
        setName(club.name)
        setBio(club.bio)
        setCategory(club.category)
        setContactEmail(club.contactEmail)
        setLogoUrl(club.logoUrl ?? '')
        setLoaded(true)
      })
      .catch(() => {
        if (!cancelled) setLoaded(true)
      })

    return () => {
      cancelled = true
    }
  }, [role])

  if (role !== 'club') {
    return <Navigate to="/home" replace />
  }

  /** Checks required fields and email shape before save. */
  function validate(): FieldErrors {
    const next: FieldErrors = {}
    if (!name.trim()) next.name = 'Club name is required'
    if (!category) next.category = 'Category is required'
    const email = contactEmail.trim()
    if (!email) {
      next.contactEmail = 'Contact email is required'
    } else if (!EMAIL_PATTERN.test(email)) {
      next.contactEmail = 'Enter a valid email address'
    }
    return next
  }

  /** Saves the club profile, toasts success, and returns to Profile. */
  async function handleSubmit() {
    const nextErrors = validate()
    setErrors(nextErrors)
    setApiError('')
    if (Object.keys(nextErrors).length > 0 || !category) return

    setSaving(true)
    try {
      await updateClubProfile(
        {
          name: name.trim(),
          bio: bio.trim(),
          category,
          contactEmail: contactEmail.trim(),
          logoUrl: logoUrl.trim() || undefined,
        },
        role,
      )
      showToast('Club profile updated')
      navigate('/profile')
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Could not save profile')
    } finally {
      setSaving(false)
    }
  }

  const previewName = name.trim() || 'Club'
  const previewInitials = initials(previewName)

  return (
    <main className="min-h-full bg-linear-to-b from-white to-[#fafafa] px-[22px] pt-[calc(max(env(safe-area-inset-top),0.25rem)+4px)] pb-8">
      <Link
        to="/profile"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-ink"
      >
        <BackIcon /> Back
      </Link>

      <header className="mb-5">
        <span className="block text-[10px] font-extrabold tracking-[0.14em] text-orange-dark">
          CLUB SETTINGS
        </span>
        <h1 className="mt-0.5 text-[27px] font-extrabold tracking-[-0.045em] text-ink">
          Edit club profile
        </h1>
      </header>

      {!loaded ? (
        <p className="text-sm text-muted">Loading...</p>
      ) : (
        <>
          <div className="mb-5 flex items-center gap-3.5 rounded-[18px] border border-orange/35 bg-white/90 p-3.5">
            {logoUrl.trim() ? (
              <img
                src={logoUrl.trim()}
                alt=""
                className="size-14 shrink-0 rounded-full border border-orange/40 object-cover"
              />
            ) : (
              <div className="grid size-14 shrink-0 place-items-center rounded-full border border-orange/40 bg-linear-to-br from-[#cf6c49] to-[#913e28] text-sm font-extrabold text-white">
                {previewInitials}
              </div>
            )}
            <div className="min-w-0">
              <strong className="block text-sm text-ink">Logo preview</strong>
              <small className="mt-0.5 block text-[10px] text-muted">
                Initials are used when no logo URL is set
              </small>
            </div>
          </div>

          <div className="grid gap-[15px]">
            <Input
              label="Club name"
              hint="Required"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {errors.name && <p className="-mt-2 text-sm text-[#a34c39]">{errors.name}</p>}

            <label className="grid gap-2 text-[11px] font-bold text-[#6f6259]">
              <span className="flex items-baseline justify-between gap-2">
                <span>Bio</span>
                <em className="text-[8px] font-medium not-italic text-[#a6978d]">Optional</em>
              </span>
              <textarea
                value={bio}
                rows={3}
                className="w-full resize-none rounded-[14px] border border-orange/35 bg-white/90 px-3.5 py-3.5 text-[13px] font-normal text-ink outline-none shadow-[0_7px_20px_rgba(99,59,46,0.055)] focus:border-orange focus:shadow-[0_0_0_3px_rgba(198,124,78,0.1)]"
                onChange={(e) => setBio(e.target.value)}
              />
            </label>

            <label className="grid gap-2 text-[11px] font-bold text-[#6f6259]">
              <span className="flex items-baseline justify-between gap-2">
                <span>Category</span>
                <em className="text-[8px] font-medium not-italic text-[#a6978d]">Required</em>
              </span>
              <select
                value={category}
                className="w-full appearance-none rounded-[14px] border border-orange/35 bg-white/90 px-3.5 py-3.5 text-[13px] font-normal text-ink outline-none shadow-[0_7px_20px_rgba(99,59,46,0.055)] focus:border-orange focus:shadow-[0_0_0_3px_rgba(198,124,78,0.1)]"
                onChange={(e) => setCategory(e.target.value as Category | '')}
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            {errors.category && (
              <p className="-mt-2 text-sm text-[#a34c39]">{errors.category}</p>
            )}

            <Input
              label="Contact email"
              hint="Required"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
            />
            {errors.contactEmail && (
              <p className="-mt-2 text-sm text-[#a34c39]">{errors.contactEmail}</p>
            )}

            <Input
              label="Logo URL"
              hint="Optional"
              value={logoUrl}
              placeholder="https://…"
              onChange={(e) => setLogoUrl(e.target.value)}
            />
          </div>

          {apiError && <p className="mt-4 text-sm text-[#a34c39]">{apiError}</p>}

          <Button className="mt-[18px]" disabled={saving} onClick={handleSubmit}>
            {saving ? 'Saving…' : 'Save club profile'}
          </Button>
          <Link
            to="/profile"
            className="mt-2.5 block w-full rounded-[14px] border border-transparent py-3.5 text-center text-[13px] font-bold text-muted"
          >
            Cancel
          </Link>
        </>
      )}
    </main>
  )
}

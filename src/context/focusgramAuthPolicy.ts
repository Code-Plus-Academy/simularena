export interface VerifiedFocusgramIdentity {
  id: string;
  name: string;
  username?: string;
  email: string;
  role: string;
  account_type?: string;
  institution?: string;
  avatarUrl?: string;
  bio?: string;
}

/**
 * Convert only a server-returned /auth/me identity into the app's profile.
 * Cached profiles and URL-supplied user objects must never be used as proof
 * of an authenticated session.
 */
export function normalizeVerifiedFocusgramIdentity(payload: unknown): VerifiedFocusgramIdentity | null {
  if (!payload || typeof payload !== 'object') return null;

  const envelope = payload as { user?: unknown };
  const candidate = envelope.user && typeof envelope.user === 'object'
    ? envelope.user as Record<string, unknown>
    : payload as Record<string, unknown>;

  const id = String(candidate.id ?? candidate.user_id ?? '').trim();
  const email = String(candidate.email ?? '').trim();
  if (!id || !email || !email.includes('@')) return null;

  const username = typeof candidate.username === 'string' ? candidate.username : undefined;
  const suppliedName = candidate.name ?? candidate.full_name ?? username;
  const name = typeof suppliedName === 'string' && suppliedName.trim()
    ? suppliedName.trim()
    : email.split('@')[0];

  const institutionValue = candidate.college_name ?? candidate.university_name ?? candidate.institution;
  const avatarValue = candidate.avatar_url ?? candidate.avatarUrl;

  return {
    id,
    name,
    ...(username ? { username } : {}),
    email,
    role: typeof candidate.role === 'string' ? candidate.role : 'unassigned',
    ...(typeof candidate.account_type === 'string' ? { account_type: candidate.account_type } : {}),
    ...(typeof institutionValue === 'string' ? { institution: institutionValue } : {}),
    ...(typeof avatarValue === 'string' ? { avatarUrl: avatarValue } : {}),
    ...(typeof candidate.bio === 'string' ? { bio: candidate.bio } : {}),
  };
}

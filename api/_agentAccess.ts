// A preview must never inherit a live credential for registration or play.
// This configuration module is server-only; expose the mode, not the settings.
const preview = process.env.VERCEL_ENV === 'preview'
const url = preview ? process.env.GD_TEST_AGENTS_URL : process.env.SUPABASE_URL
const key = preview ? process.env.GD_TEST_AGENTS_SERVICE_ROLE_KEY : process.env.SUPABASE_SERVICE_ROLE_KEY
// The live Grind District database. A preview must never point robots at it.
const PRODUCTION_SUPABASE_REF = 'wkdugboeqcbobnsthjpr'
const ref = process.env.GD_TEST_AGENTS_PROJECT_REF
const norm = (v?: string) => v?.replace(/\/$/, '').toLowerCase()
// On the lesson-art Preview deployment the ordinary SUPABASE_* and PRIVY_* settings
// are themselves scoped to the isolated preview project and preview Privy app, so the
// guard checks that the configured database is the declared preview project and is
// NOT the production project, instead of requiring it to differ from those settings.
const isolated = preview && process.env.VERCEL_GIT_COMMIT_REF === 'lesson-art' && process.env.GD_TEST_AGENTS_ISOLATED === '1'
  && !!url && !!key && !!ref
  && /^[a-z0-9-]+$/.test(ref)
  && ref !== PRODUCTION_SUPABASE_REF
  && norm(url) === 'https://' + ref + '.supabase.co'
  && !norm(url)!.includes(PRODUCTION_SUPABASE_REF)
  && !!process.env.GD_TEST_AGENTS_PRIVY_APP_ID && !!process.env.GD_TEST_AGENTS_PRIVY_SECRET
  && process.env.GD_TEST_AGENTS_PRIVY_APP_ID === process.env.VITE_PRIVY_APP_ID
  && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url)
export const agentAccess = !url || !key || (preview && !isolated) ? 'read-only' : preview ? 'isolated' : 'registered'
export const agentDatabase = agentAccess === 'read-only' ? null : { url: url!, key: key! }

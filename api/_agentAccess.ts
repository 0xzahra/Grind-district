// A preview must never inherit a live credential for registration or play.
// This configuration module is server-only; expose the mode, not the settings.
const preview = process.env.VERCEL_ENV === 'preview'
const url = preview ? process.env.GD_TEST_AGENTS_URL : process.env.SUPABASE_URL
const key = preview ? process.env.GD_TEST_AGENTS_SERVICE_ROLE_KEY : process.env.SUPABASE_SERVICE_ROLE_KEY
const isolated = preview && process.env.GD_TEST_AGENTS_ISOLATED === '1'
  && !!url && !!key && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url)
  && url.replace(/\/$/, '').toLowerCase() !== process.env.SUPABASE_URL?.replace(/\/$/, '').toLowerCase()
  && key !== process.env.SUPABASE_SERVICE_ROLE_KEY
export const agentAccess = !url || !key || (preview && !isolated) ? 'read-only' : preview ? 'isolated' : 'registered'
export const agentDatabase = agentAccess === 'read-only' ? null : { url: url!, key: key! }

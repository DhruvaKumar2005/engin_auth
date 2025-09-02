// server/config/passport.js
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import AppleStrategy from 'passport-apple';
import userModel from '../models/userModel.js';

/**
 * Helper: find or create (or link) a user from oauth profile info
 */
async function upsertOAuthUser({ provider, providerId, email, name, avatar }) {
  // 1) try find by providerId (already linked)
  let user = await userModel.findOne({ 'providers.provider': provider, 'providers.providerId': providerId });
  if (user) return user;

  // 2) if email exists, try find by email and link provider
  if (email) {
    user = await userModel.findOne({ email });
    if (user) {
      user.providers = user.providers || [];
      const exists = user.providers.some(p => p.provider === provider && p.providerId === providerId);
      if (!exists) user.providers.push({ provider, providerId });
      if (!user.avatar && avatar) user.avatar = avatar;
      await user.save();
      return user;
    }
  }

  // 3) create new user (if no email from provider, create a fallback unique email)
  const safeEmail = email || `${provider}_${providerId}@no-email.local`;
  const newUser = await userModel.create({
    name: name || '',
    email: safeEmail,
    password: '', // no local password
    avatar: avatar || '',
    providers: [{ provider, providerId }],
    isAccountVerified: true,
  });

  return newUser;
}

/* ------------------ Google ------------------ */
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL,
}, async (accessToken, refreshToken, profile, done) => {
  try {
    const email = profile.emails?.[0]?.value;
    const user = await upsertOAuthUser({
      provider: 'google',
      providerId: profile.id,
      email,
      name: profile.displayName || (profile.name && `${profile.name.givenName || ''} ${profile.name.familyName || ''}`.trim()),
      avatar: profile.photos?.[0]?.value || ''
    });
    done(null, user);
  } catch (err) { done(err); }
}));

/* ------------------ GitHub ------------------ */
passport.use(new GitHubStrategy({
  clientID: process.env.GITHUB_CLIENT_ID,
  clientSecret: process.env.GITHUB_CLIENT_SECRET,
  callbackURL: process.env.GITHUB_CALLBACK_URL,
  scope: ['user:email']
}, async (accessToken, refreshToken, profile, done) => {
  try {
    const email = profile.emails && profile.emails.length ? profile.emails[0].value : (profile._json?.email || null);
    const avatar = profile._json?.avatar_url || null;
    const user = await upsertOAuthUser({
      provider: 'github',
      providerId: profile.id,
      email,
      name: profile.displayName || profile.username || '',
      avatar
    });
    done(null, user);
  } catch (err) { done(err); }
}));

/* ------------------ Apple ------------------ */
/**
 * Note: Apple requires HTTPS redirect URIs (ngrok in dev).
 * passport-apple verify signature: (accessToken, refreshToken, idToken, profile, done)
 */
passport.use(new AppleStrategy({
  clientID: process.env.APPLE_CLIENT_ID,
  teamID: process.env.APPLE_TEAM_ID,
  keyID: process.env.APPLE_KEY_ID,
  callbackURL: process.env.APPLE_CALLBACK_URL,
  privateKeyString: process.env.APPLE_PRIVATE_KEY,
  passReqToCallback: false,
  scope: ['name', 'email'],
}, async (accessToken, refreshToken, idToken, profile, done) => {
  try {
    // profile may contain email/name depending on Apple; fallback to idToken if needed
    const profileEmail = profile?.email || null;
    const providerId = profile?.id || (idToken ? (typeof idToken === 'object' && idToken.sub) || null : null);
    const name = profile?.name ? `${profile.name.firstName || ''} ${profile.name.lastName || ''}`.trim() : '';
    const user = await upsertOAuthUser({
      provider: 'apple',
      providerId: providerId || (`apple_${Date.now()}`),
      email: profileEmail,
      name,
      avatar: ''
    });

    done(null, user);
  } catch (err) { done(err); }
}));

export default passport;

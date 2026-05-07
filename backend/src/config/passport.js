import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/User.js";

const nameFromEmail = (email) => {
  const localPart = email?.split("@")[0] || "Google User";
  return localPart
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .trim();
};

const extractGoogleProfile = (profile) => {
  const email = profile.emails?.[0]?.value?.toLowerCase();
  const profileName = [profile.name?.givenName, profile.name?.familyName].filter(Boolean).join(" ").trim();
  const name = (profile.displayName || profileName || nameFromEmail(email)).trim();

  return {
    email,
    name,
    googleId: profile.id,
    avatarUrl: profile.photos?.[0]?.value
  };
};

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL
      },
      async (_accessToken, _refreshToken, profile, done) => {
        try {
          const googleProfile = extractGoogleProfile(profile);
          if (!googleProfile.email) throw new Error("Google account did not provide an email address");

          let user = await User.findOne({ $or: [{ googleId: googleProfile.googleId }, { email: googleProfile.email }] });
          if (!user) {
            user = await User.create({
              name: googleProfile.name,
              email: googleProfile.email,
              googleId: googleProfile.googleId,
              avatarUrl: googleProfile.avatarUrl,
              role: "customer"
            });
          } else {
            user.googleId = googleProfile.googleId;
            user.name = googleProfile.name || user.name;
            user.avatarUrl = googleProfile.avatarUrl || user.avatarUrl;
            await user.save();
          }
          done(null, user);
        } catch (error) {
          done(error);
        }
      }
    )
  );
}

export default passport;

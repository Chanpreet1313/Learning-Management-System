import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import sequelize from "../config/database.js";
import { QueryTypes } from "sequelize";

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;
        const name = profile.displayName;
        console.log("🔍 GOOGLE PROFILE:", profile);
        // ✅ SELECT USER
        const rows = await sequelize.query(
          "SELECT * FROM users WHERE Email = :email",
          {
            replacements: { email },
            type: QueryTypes.SELECT,
          }
        );

        let user;

        // ✅ CREATE USER IF NOT EXISTS
        if (rows.length === 0) {
          await sequelize.query(
            `
  INSERT INTO Users
  (
    FullName,
    Email,
    PasswordHash,
    Role,
    Status
  )
  VALUES
  (
    :fullName,
    :email,
    :passwordHash,
    :role,
    :status
  )
  `,
            {
              replacements: {
                fullName: name,
                email,
                passwordHash: null,
                role: "student",
                status: "approved"
              },
              type: QueryTypes.INSERT
            }
          );

          // re-fetch user (important in MSSQL)
          const newUser = await sequelize.query(
            "SELECT * FROM users WHERE email = :email",
            {
              replacements: { email },
              type: QueryTypes.SELECT,
            }
          );

          user = newUser[0];
        } else {
          user = rows[0];
        }

        return done(null, user);
      } catch (err) {
        console.log("🔥 GOOGLE AUTH ERROR FULL:", err);
        console.log("🔥 MESSAGE:", err.message);
        console.log("🔥 ORIGINAL:", err.original);
        return done(err, null);
      }
    }
  )
);

// session
passport.serializeUser((user, done) => {
  console.log("SERIALIZE USER:", user);
  done(null, user.UserID);
});
passport.deserializeUser(async (id, done) => {
  try {

    console.log("DESERIALIZE ID:", id);

    const rows = await sequelize.query(
      "SELECT * FROM Users WHERE UserID = :id",
      {
        replacements: { id },
        type: QueryTypes.SELECT
      }
    );

    if (!rows.length) {
      console.log("USER NOT FOUND");
      return done(null, false);
    }

    console.log("DESERIALIZED USER:", rows[0]);

    done(null, rows[0]);

  } catch (err) {
    console.log("DESERIALIZE ERROR:", err);
    done(err, null);
  }
});
export default passport;
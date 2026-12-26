import { createClient } from "@supabase/supabase-js";
import { User } from "../models/index.js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const createUserInDB = async (supabaseUser, role = "passenger") => {
  let user = await User.findOne({ where: { sub: supabaseUser.id } });

  if (!user) {
    user = await User.create({
      sub: supabaseUser.id,
      email: supabaseUser.email,
      name: supabaseUser.user_metadata?.full_name || "No Name",
      role,
      isVerified: !!supabaseUser.email_confirmed_at,
    });
  }

  return user;
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) return res.status(400).json({ error: error.message });

  const { session, user } = data;

  if (!session || !user)
    return res.status(401).json({ error: "Invalid credentials" });

  if (!user.email_confirmed_at) {
    return res.status(403).json({ error: "Email not verified" });
  }

  const dbUser = await createUserInDB(
    user,
    user.user_metadata?.role || "passenger"
  );

  await createUserInDB(user, user.user_metadata?.role || "passenger");

  res.cookie("refresh_token", session.refresh_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "None",
    path: "/",
  });

  return res.json({
    access_token: session.access_token,
    user: dbUser,
  });
};

export const signUp = async (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role)
    return res.status(400).json({ error: "Email and password are required" });

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { role },
    },
  });

  if (error) return res.status(400).json({ error: error.message });

  const { session, user } = data;

  const dbUser = await createUserInDB(user, role);

  res.cookie("refresh_token", session?.refresh_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "None",
    path: "/",
  });

  return res.json({ access_token: session?.access_token, user: dbUser });
};

export const refreshToken = async (req, res) => {
  const refresh_token = req.cookies?.refresh_token;
  if (!refresh_token)
    return res.status(401).json({ error: "No refresh token" });

  const { data, error } = await supabase.auth.refreshSession({ refresh_token });
  if (error) return res.status(401).json({ error: error.message });

  const { session, user } = data;

  const dbUser = await User.findOne({ where: { sub: user.id } });

  res.cookie("refresh_token", session.refresh_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "None",
    path: "/",
  });

  return res.json({
    access_token: session.access_token,
    user: dbUser || user,
  });
};

export const logout = (req, res) => {
  res.clearCookie("refresh_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "None",
    path: "/",
  });
  return res.json({ message: "Logged out" });
};

const { supabaseAdmin } = require("../../../config/supabase");

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
module.exports = async (req, res) => {
  try {
    const { email, password, full_name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Create user via admin API (skips email confirmation)
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: full_name || "" },
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Ensure profile row exists
    const { data: existingProfile } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("id", data.user.id)
      .maybeSingle();

    if (!existingProfile) {
      await supabaseAdmin.from("profiles").insert({
        id: data.user.id,
        email,
        full_name: full_name || "",
        role: "customer",
      });
    }

    // Auto-login: generate a session
    const { data: signInData, error: signInError } =
      await supabaseAdmin.auth.admin.generateLink({
        type: "magiclink",
        email,
      });

    // Sign in with password to get a real session
    const { supabase } = require("../../../config/supabase");
    const { data: loginData, error: loginError } =
      await supabase.auth.signInWithPassword({ email, password });

    if (loginError || !loginData.session) {
      // Registration succeeded but auto-login failed – still return success
      return res.status(201).json({
        message: "Registration successful",
        user: {
          id: data.user.id,
          email: data.user.email,
          full_name: full_name || "",
          role: "customer",
          avatar_url: "",
        },
      });
    }

    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", data.user.id)
      .single();

    res.status(201).json({
      message: "Registration successful",
      session: {
        access_token: loginData.session.access_token,
        refresh_token: loginData.session.refresh_token,
        expires_at: loginData.session.expires_at,
      },
      user: {
        id: data.user.id,
        email: data.user.email,
        full_name: profile?.full_name || full_name || "",
        role: profile?.role || "customer",
        avatar_url: profile?.avatar_url || "",
      },
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Registration failed" });
  }
};

/**
 * Seed accounts for NPMX Ecommerce
 * Run: node migrations/seeds/seed-accounts.js
 *
 * Creates one admin and one customer account using Supabase Admin API.
 * Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in config.env
 */
require("dotenv").config({ path: "./config/config.env" });
const { supabaseAdmin } = require("../../config/supabase");

const accounts = [
  {
    email: "admin@npmx.com",
    password: "admin123",
    full_name: "NPMX Admin",
    role: "admin",
  },
  {
    email: "customer@npmx.com",
    password: "customer123",
    full_name: "NPMX Customer",
    role: "customer",
  },
];

async function seedAccounts() {
  console.log("🌱 Seeding accounts...\n");

  for (const account of accounts) {
    try {
      // Check if user already exists by listing users with email filter
      const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
      const existing = existingUsers?.users?.find((u) => u.email === account.email);

      if (existing) {
        console.log(`⚠️  User ${account.email} already exists (id: ${existing.id})`);

        // Ensure profile exists and role is correct
        const { error: profileError } = await supabaseAdmin
          .from("profiles")
          .upsert(
            {
              id: existing.id,
              email: account.email,
              full_name: account.full_name,
              role: account.role,
            },
            { onConflict: "id" }
          );

        if (profileError) {
          console.log(`   ❌ Profile update failed: ${profileError.message}`);
        } else {
          console.log(`   ✅ Profile updated (role: ${account.role})`);
        }
        continue;
      }

      // Create user with email_confirm: true so they can sign in immediately
      const { data: newUser, error: createError } =
        await supabaseAdmin.auth.admin.createUser({
          email: account.email,
          password: account.password,
          email_confirm: true,
          user_metadata: {
            full_name: account.full_name,
          },
        });

      if (createError) {
        console.log(`❌ Failed to create ${account.email}: ${createError.message}`);
        continue;
      }

      console.log(`✅ Created user: ${account.email} (id: ${newUser.user.id})`);

      // Create profile
      const { error: profileError } = await supabaseAdmin
        .from("profiles")
        .upsert(
          {
            id: newUser.user.id,
            email: account.email,
            full_name: account.full_name,
            role: account.role,
          },
          { onConflict: "id" }
        );

      if (profileError) {
        console.log(`   ❌ Profile creation failed: ${profileError.message}`);
      } else {
        console.log(`   ✅ Profile created (role: ${account.role})`);
      }
    } catch (err) {
      console.error(`❌ Error processing ${account.email}:`, err.message);
    }
  }

  console.log("\n📋 Account Summary:");
  console.log("   Admin:    admin@npmx.com    / admin123");
  console.log("   Customer: customer@npmx.com / customer123");
  console.log("\n✅ Seed accounts complete!");
}

seedAccounts().catch(console.error);

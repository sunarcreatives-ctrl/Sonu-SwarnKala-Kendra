// Supabase Edge Function: manage-admins
// Deploy with: supabase functions deploy manage-admins
// Requires SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (auto-injected by Supabase)


import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: corsHeaders,
  });
}

Deno.serve(async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return jsonResponse(
      { error: "Method not allowed" },
      405,
    );
  }

  try {
    // Environment variables
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceRoleKey = Deno.env.get(
      "SUPABASE_SERVICE_ROLE_KEY",
    );

    if (!supabaseUrl || !supabaseAnonKey || !serviceRoleKey) {
      return jsonResponse(
        { error: "Missing Supabase environment variables" },
        500,
      );
    }

    // Authorization header
    const authHeader = req.headers.get("Authorization");

    if (!authHeader) {
      return jsonResponse(
        { error: "Missing Authorization header" },
        401,
      );
    }

    // Verify logged-in user
    const userClient = createClient(
      supabaseUrl,
      supabaseAnonKey,
      {
        global: {
          headers: {
            Authorization: authHeader,
          },
        },
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    );

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();

    if (userError || !user) {
      return jsonResponse(
        { error: "Unauthorized" },
        401,
      );
    }

    // Server-side admin client
    const adminClient = createClient(
      supabaseUrl,
      serviceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    );

    // Verify caller is an active super admin
    const {
      data: callerAdmin,
      error: callerError,
    } = await adminClient
      .from("admin_users")
      .select("id, user_id, role, is_active")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (callerError) {
      throw callerError;
    }

    if (!callerAdmin || callerAdmin.role !== "super_admin") {
      return jsonResponse(
        {
          error:
            "Only an active super_admin can manage administrators.",
        },
        403,
      );
    }

    // Read request body
    let body: {
      action?: string;
      email?: string;
      full_name?: string;
      role?: string;
      id?: string;
      is_active?: boolean;
    };

    try {
      body = await req.json();
    } catch {
      return jsonResponse(
        { error: "Invalid JSON request body" },
        400,
      );
    }

    const action = body.action;

    // ACTION 1: LIST ADMINS
    if (action === "list") {
      const { data, error } = await adminClient
        .from("admin_users")
        .select(
          "id, user_id, email, full_name, role, is_active, created_at",
        )
        .order("created_at", { ascending: true });

      if (error) {
        throw error;
      }

      return jsonResponse({
        success: true,
        admins: data ?? [],
      });
    }

    // ACTION 2: INVITE ADMIN
    if (action === "invite") {
      const email = String(body.email || "")
        .trim()
        .toLowerCase();

      const fullName = String(
        body.full_name || "Admin",
      ).trim();

      const role =
        body.role === "super_admin" ? "super_admin" : "admin";

      if (!email) {
        return jsonResponse(
          { error: "Email is required" },
          400,
        );
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(email)) {
        return jsonResponse(
          { error: "Invalid email address" },
          400,
        );
      }

      if (!fullName) {
        return jsonResponse(
          { error: "Full name is required" },
          400,
        );
      }

      // Send invitation
      const {
        data: inviteData,
        error: inviteError,
      } = await adminClient.auth.admin.inviteUserByEmail(
        email,
        {
          data: {
            full_name: fullName,
          },
        },
      );

      if (inviteError) {
        throw inviteError;
      }

      if (!inviteData.user) {
        throw new Error("User invitation failed");
      }

      // Save admin details
      const { error: insertError } = await adminClient
        .from("admin_users")
        .upsert(
          {
            user_id: inviteData.user.id,
            email,
            full_name: fullName,
            role,
            is_active: true,
          },
          {
            onConflict: "user_id",
          },
        );

      if (insertError) {
        throw insertError;
      }

      return jsonResponse({
        success: true,
        message: "Administrator invited successfully",
        user_id: inviteData.user.id,
      });
    }

    // ACTION 3: ACTIVATE / DEACTIVATE ADMIN
    if (action === "toggle_active") {
      const targetId = String(body.id || "");
      const isActive = body.is_active;

      if (!targetId) {
        return jsonResponse(
          { error: "Admin record ID is required" },
          400,
        );
      }

      if (typeof isActive !== "boolean") {
        return jsonResponse(
          { error: "is_active must be true or false" },
          400,
        );
      }

      // Prevent self-deactivation
      if (targetId === callerAdmin.id && !isActive) {
        return jsonResponse(
          {
            error: "You cannot deactivate your own account.",
          },
          400,
        );
      }

      const { data, error } = await adminClient
        .from("admin_users")
        .update({
          is_active: isActive,
        })
        .eq("id", targetId)
        .select("id, email, is_active")
        .maybeSingle();

      if (error) {
        throw error;
      }

      if (!data) {
        return jsonResponse(
          { error: "Administrator not found" },
          404,
        );
      }

      return jsonResponse({
        success: true,
        message: isActive
          ? "Administrator activated successfully"
          : "Administrator deactivated successfully",
        admin: data,
      });
    }

    // Invalid action
    return jsonResponse(
      { error: "Invalid action" },
      400,
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : "Unexpected server error";

    console.error("manage-admins error:", message);

    return jsonResponse(
      { error: message },
      500,
    );
  }
});


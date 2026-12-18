import { createClient } from "@/lib/supabase/server";
import HeaderView from "@/components/HeaderView";

export default async function Header() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;

  let role: string | null = null;
  let firstName = "";
  if (user) {
    const { data, error } = await supabase
      .from("profiles")
      .select("role, first_name")
      .eq("id", user.id)
      .single();
    if (error) console.error("Header profil :", error.message);
    role = data?.role ?? null;
    firstName = data?.first_name ?? "";
  }

  return (
    <HeaderView
      loggedIn={!!user}
      isVendor={role === "vendor"}
      displayName={firstName || user?.email?.split("@")[0] || ""}
    />
  );
}

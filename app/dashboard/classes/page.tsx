import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ClassesView } from "@/components/classes-view"

export default async function ClassesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  if (!profile?.school_id) redirect("/dashboard/setup")

  const { data: classes } = await supabase
    .from("classes")
    .select("*, profiles(full_name), students(id)")
    .eq("school_id", profile.school_id)
    .order("name")

  return <ClassesView classes={classes || []} schoolId={profile.school_id} userId={user.id} />
}

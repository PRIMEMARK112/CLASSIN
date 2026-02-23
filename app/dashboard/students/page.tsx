import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { StudentsView } from "@/components/students-view"

export default async function StudentsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  if (!profile?.school_id) redirect("/dashboard/setup")

  const { data: students } = await supabase
    .from("students")
    .select("*, classes(name)")
    .eq("school_id", profile.school_id)
    .order("last_name")

  const { data: classes } = await supabase
    .from("classes")
    .select("id, name")
    .eq("school_id", profile.school_id)
    .order("name")

  return <StudentsView students={students || []} classes={classes || []} schoolId={profile.school_id} />
}

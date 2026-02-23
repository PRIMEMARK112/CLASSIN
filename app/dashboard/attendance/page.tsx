import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AttendanceView } from "@/components/attendance-view"

export default async function AttendancePage() {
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
    .select("*")
    .eq("school_id", profile.school_id)
    .order("name")

  return <AttendanceView classes={classes || []} userId={user.id} schoolId={profile.school_id} />
}

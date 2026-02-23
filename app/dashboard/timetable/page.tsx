import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { TimetableView } from "@/components/timetable-view"

export default async function TimetablePage() {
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
    .select("id, name")
    .eq("school_id", profile.school_id)
    .order("name")

  const { data: terms } = await supabase
    .from("terms")
    .select("*")
    .eq("school_id", profile.school_id)
    .order("start_date", { ascending: false })

  const currentTerm = terms?.find((t) => t.is_current) || null

  // Load timetable entries for the current term
  let timetableEntries: Array<{
    id: string
    class_id: string
    term_id: string
    subject: string
    day_of_week: number
    start_time: string
    end_time: string
    room: string | null
  }> = []

  if (currentTerm) {
    const { data } = await supabase
      .from("timetable")
      .select("*")
      .eq("term_id", currentTerm.id)
      .order("day_of_week")
      .order("start_time")

    timetableEntries = data || []
  }

  return (
    <TimetableView
      classes={classes || []}
      terms={terms || []}
      currentTerm={currentTerm}
      timetableEntries={timetableEntries}
      schoolId={profile.school_id}
      userId={user.id}
    />
  )
}

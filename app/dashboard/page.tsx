import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { DashboardOverview } from "@/components/dashboard-overview"

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  // If no school, show onboarding
  if (!profile?.school_id) {
    redirect("/dashboard/setup")
  }

  const { data: classes } = await supabase
    .from("classes")
    .select("*")
    .eq("school_id", profile.school_id)

  const { data: students } = await supabase
    .from("students")
    .select("*")
    .eq("school_id", profile.school_id)

  const today = new Date().toISOString().split("T")[0]
  const { data: todayAttendance } = await supabase
    .from("attendance")
    .select("*, students(first_name, last_name)")
    .eq("date", today)

  const { data: terms } = await supabase
    .from("terms")
    .select("*")
    .eq("school_id", profile.school_id)
    .eq("is_current", true)
    .limit(1)

  return (
    <DashboardOverview
      classes={classes || []}
      students={students || []}
      todayAttendance={todayAttendance || []}
      currentTerm={terms?.[0] || null}
    />
  )
}

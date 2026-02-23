import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { SmsLogView } from "@/components/sms-log-view"

export default async function SmsLogPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  if (!profile?.school_id) redirect("/dashboard/setup")

  const { data: smsLogs } = await supabase
    .from("sms_log")
    .select("*, students(first_name, last_name)")
    .order("created_at", { ascending: false })
    .limit(100)

  return <SmsLogView logs={smsLogs || []} />
}

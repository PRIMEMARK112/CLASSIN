"use client"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState, useEffect, useCallback } from "react"
import { toast } from "sonner"
import { Check, X, Clock, Shield, Save, MessageSquare } from "lucide-react"
import { cn } from "@/lib/utils"

interface StudentRecord {
  id: string
  first_name: string
  last_name: string
  parent_phone: string | null
  parent_name: string | null
  attendance?: {
    id: string
    status: string
    sms_sent: boolean
    notes: string | null
  } | null
}

type AttendanceStatus = "present" | "absent" | "late" | "excused"

export function AttendanceView({
  classes,
  userId,
  schoolId,
}: {
  classes: Array<{ id: string; name: string }>
  userId: string
  schoolId: string
}) {
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [students, setStudents] = useState<StudentRecord[]>([])
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const loadStudents = useCallback(async () => {
    if (!selectedClass) return
    setIsLoading(true)

    try {
      const supabase = createClient()

      const { data: studentList, error } = await supabase
        .from("students")
        .select("id, first_name, last_name, parent_phone, parent_name")
        .eq("class_id", selectedClass)
        .order("last_name")

      if (error) throw error

      // Load existing attendance for the date
      const { data: attendanceRecords } = await supabase
        .from("attendance")
        .select("id, student_id, status, sms_sent, notes")
        .eq("class_id", selectedClass)
        .eq("date", selectedDate)

      const attendanceMap: Record<string, { id: string; status: string; sms_sent: boolean; notes: string | null }> = {}
      attendanceRecords?.forEach((r) => {
        attendanceMap[r.student_id] = { id: r.id, status: r.status, sms_sent: r.sms_sent, notes: r.notes }
      })

      const enriched = (studentList || []).map((s) => ({
        ...s,
        attendance: attendanceMap[s.id] || null,
      }))

      setStudents(enriched)

      // Prefill statuses
      const prefilled: Record<string, AttendanceStatus> = {}
      enriched.forEach((s) => {
        if (s.attendance) {
          prefilled[s.id] = s.attendance.status as AttendanceStatus
        }
      })
      setStatuses(prefilled)
    } catch (error) {
      toast.error("Failed to load students")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }, [selectedClass, selectedDate])

  useEffect(() => {
    loadStudents()
  }, [loadStudents])

  const setStatus = (studentId: string, status: AttendanceStatus) => {
    setStatuses((prev) => ({ ...prev, [studentId]: status }))
  }

  const markAllPresent = () => {
    const all: Record<string, AttendanceStatus> = {}
    students.forEach((s) => {
      all[s.id] = "present"
    })
    setStatuses(all)
  }

  const saveAttendance = async () => {
    if (Object.keys(statuses).length === 0) {
      toast.error("Please mark attendance for at least one student")
      return
    }

    setIsSaving(true)
    try {
      const supabase = createClient()
      const records = Object.entries(statuses).map(([studentId, status]) => ({
        student_id: studentId,
        class_id: selectedClass,
        date: selectedDate,
        status,
        marked_by: userId,
      }))

      // Upsert attendance records
      const { error } = await supabase
        .from("attendance")
        .upsert(records, { onConflict: "student_id,date" })

      if (error) throw error

      toast.success("Attendance saved successfully!")

      // Trigger SMS for absent students
      const absentStudents = students.filter(
        (s) => statuses[s.id] === "absent" && s.parent_phone
      )

      if (absentStudents.length > 0) {
        const smsRecords = absentStudents.map((s) => ({
          student_id: s.id,
          parent_phone: s.parent_phone!,
          message: `Dear ${s.parent_name || "Parent"}, your child ${s.first_name} ${s.last_name} was marked absent today (${selectedDate}). Please contact the school for any clarification. - Inshule`,
          status: "pending" as const,
        }))

        await supabase.from("sms_log").insert(smsRecords)
        toast.info(`SMS queued for ${absentStudents.length} absent student(s)`)
      }

      loadStudents()
    } catch (error) {
      toast.error("Failed to save attendance")
      console.error(error)
    } finally {
      setIsSaving(false)
    }
  }

  const statusButtons: { status: AttendanceStatus; icon: typeof Check; label: string }[] = [
    { status: "present", icon: Check, label: "Present" },
    { status: "absent", icon: X, label: "Absent" },
    { status: "late", icon: Clock, label: "Late" },
    { status: "excused", icon: Shield, label: "Excused" },
  ]

  const statusColors: Record<string, string> = {
    present: "bg-accent text-accent-foreground",
    absent: "bg-destructive text-destructive-foreground",
    late: "bg-chart-3 text-foreground",
    excused: "bg-muted text-muted-foreground",
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Take Attendance</h1>
        <p className="text-muted-foreground">Mark student attendance for a class</p>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div className="grid gap-2">
          <Label>Class</Label>
          <Select value={selectedClass} onValueChange={setSelectedClass}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select class" />
            </SelectTrigger>
            <SelectContent>
              {classes.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label>Date</Label>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-[180px]"
          />
        </div>
        {selectedClass && students.length > 0 && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={markAllPresent}>
              Mark All Present
            </Button>
            <Button onClick={saveAttendance} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Saving..." : "Save Attendance"}
            </Button>
          </div>
        )}
      </div>

      {!selectedClass && (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">Select a class to begin taking attendance</p>
          </CardContent>
        </Card>
      )}

      {selectedClass && isLoading && (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">Loading students...</p>
          </CardContent>
        </Card>
      )}

      {selectedClass && !isLoading && students.length === 0 && (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">No students found in this class. Add students first.</p>
          </CardContent>
        </Card>
      )}

      {selectedClass && !isLoading && students.length > 0 && (
        <div className="flex flex-col gap-3">
          {students.map((student, index) => (
            <Card key={student.id}>
              <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-medium text-foreground">
                      {student.first_name} {student.last_name}
                    </p>
                    <div className="flex items-center gap-2">
                      {student.parent_phone && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MessageSquare className="h-3 w-3" />
                          {student.parent_phone}
                        </span>
                      )}
                      {student.attendance?.sms_sent && (
                        <span className="rounded bg-primary/10 px-1.5 py-0.5 text-xs text-primary">
                          SMS sent
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  {statusButtons.map(({ status, icon: Icon, label }) => (
                    <Button
                      key={status}
                      variant="outline"
                      size="sm"
                      className={cn(
                        "gap-1",
                        statuses[student.id] === status && statusColors[status]
                      )}
                      onClick={() => setStatus(student.id, status)}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{label}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

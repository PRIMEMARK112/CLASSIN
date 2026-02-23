"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, GraduationCap, ClipboardCheck, CalendarDays } from "lucide-react"

interface DashboardOverviewProps {
  classes: Array<{ id: string; name: string }>
  students: Array<{ id: string; first_name: string; last_name: string }>
  todayAttendance: Array<{
    id: string
    status: string
    students: { first_name: string; last_name: string } | null
  }>
  currentTerm: { id: string; name: string; start_date: string; end_date: string } | null
}

export function DashboardOverview({
  classes,
  students,
  todayAttendance,
  currentTerm,
}: DashboardOverviewProps) {
  const presentCount = todayAttendance.filter((a) => a.status === "present").length
  const absentCount = todayAttendance.filter((a) => a.status === "absent").length
  const lateCount = todayAttendance.filter((a) => a.status === "late").length
  const totalMarked = todayAttendance.length
  const attendanceRate = totalMarked > 0 ? Math.round((presentCount / totalMarked) * 100) : 0

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">
          {currentTerm
            ? `Current term: ${currentTerm.name}`
            : "Welcome to Inshule"}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Classes
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{classes.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Students
            </CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{students.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {"Today's Attendance"}
            </CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {totalMarked > 0 ? `${attendanceRate}%` : "Not taken"}
            </div>
            {totalMarked > 0 && (
              <p className="text-xs text-muted-foreground">
                {presentCount} present, {absentCount} absent, {lateCount} late
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Current Term
            </CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {currentTerm ? currentTerm.name : "None"}
            </div>
            {currentTerm && (
              <p className="text-xs text-muted-foreground">
                {new Date(currentTerm.start_date).toLocaleDateString()} - {new Date(currentTerm.end_date).toLocaleDateString()}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {todayAttendance.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{"Today's Attendance Log"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              {todayAttendance.slice(0, 10).map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between rounded-lg border px-4 py-2"
                >
                  <span className="text-sm text-foreground">
                    {record.students
                      ? `${record.students.first_name} ${record.students.last_name}`
                      : "Unknown"}
                  </span>
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-medium ${
                      record.status === "present"
                        ? "bg-accent/10 text-accent"
                        : record.status === "absent"
                        ? "bg-destructive/10 text-destructive"
                        : record.status === "late"
                        ? "bg-chart-3/10 text-chart-3"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {record.status}
                  </span>
                </div>
              ))}
              {todayAttendance.length > 10 && (
                <p className="text-center text-sm text-muted-foreground">
                  and {todayAttendance.length - 10} more records...
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

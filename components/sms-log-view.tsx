"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { MessageSquare } from "lucide-react"

interface SmsRecord {
  id: string
  parent_phone: string
  message: string
  status: string
  sent_at: string | null
  created_at: string
  students: { first_name: string; last_name: string } | null
}

export function SmsLogView({ logs }: { logs: SmsRecord[] }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">SMS Log</h1>
        <p className="text-muted-foreground">
          View all SMS notifications sent to parents
        </p>
      </div>

      {logs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <MessageSquare className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-lg font-medium text-foreground">No SMS sent yet</p>
            <p className="text-sm text-muted-foreground">
              SMS notifications will appear here when attendance is marked
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Parent Phone</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-medium">
                      {log.students
                        ? `${log.students.first_name} ${log.students.last_name}`
                        : "Unknown"}
                    </TableCell>
                    <TableCell>{log.parent_phone}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {log.message}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          log.status === "sent"
                            ? "default"
                            : log.status === "failed"
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {log.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(log.created_at).toLocaleDateString()}{" "}
                      {new Date(log.created_at).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      <Card>
        <CardContent className="py-4">
          <p className="text-sm text-muted-foreground">
            <strong className="text-foreground">Note:</strong> SMS messages are currently queued in the
            database. To send real SMS messages, connect an SMS provider (like Twilio or Africa&apos;s
            Talking) via the API route at <code className="rounded bg-muted px-1 py-0.5">/api/sms/send</code>.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

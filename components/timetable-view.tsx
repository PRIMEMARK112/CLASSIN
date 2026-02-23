"use client"

import React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Plus, CalendarDays, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]

interface TimetableEntry {
  id: string
  class_id: string
  term_id: string
  subject: string
  day_of_week: number
  start_time: string
  end_time: string
  room: string | null
}

interface TermRecord {
  id: string
  name: string
  start_date: string
  end_date: string
  is_current: boolean
}

export function TimetableView({
  classes,
  terms,
  currentTerm,
  timetableEntries,
  schoolId,
  userId,
}: {
  classes: Array<{ id: string; name: string }>
  terms: TermRecord[]
  currentTerm: TermRecord | null
  timetableEntries: TimetableEntry[]
  schoolId: string
  userId: string
}) {
  const [isEntryOpen, setIsEntryOpen] = useState(false)
  const [isTermOpen, setIsTermOpen] = useState(false)
  const [selectedClass, setSelectedClass] = useState<string>(classes[0]?.id || "")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  // Term form
  const [termName, setTermName] = useState("")
  const [termStart, setTermStart] = useState("")
  const [termEnd, setTermEnd] = useState("")

  // Entry form
  const [entryClassId, setEntryClassId] = useState("")
  const [entrySubject, setEntrySubject] = useState("")
  const [entryDay, setEntryDay] = useState("0")
  const [entryStartTime, setEntryStartTime] = useState("08:00")
  const [entryEndTime, setEntryEndTime] = useState("09:00")
  const [entryRoom, setEntryRoom] = useState("")

  const handleCreateTerm = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const supabase = createClient()

      // Set all other terms as not current
      await supabase
        .from("terms")
        .update({ is_current: false })
        .eq("school_id", schoolId)

      const { error } = await supabase.from("terms").insert({
        name: termName,
        school_id: schoolId,
        start_date: termStart,
        end_date: termEnd,
        is_current: true,
      })

      if (error) throw error
      toast.success("Term created!")
      setTermName("")
      setTermStart("")
      setTermEnd("")
      setIsTermOpen(false)
      router.refresh()
    } catch (error) {
      toast.error("Failed to create term")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateEntry = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentTerm) {
      toast.error("Please create a term first")
      return
    }
    setIsLoading(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.from("timetable").insert({
        class_id: entryClassId,
        term_id: currentTerm.id,
        subject: entrySubject,
        day_of_week: parseInt(entryDay),
        start_time: entryStartTime,
        end_time: entryEndTime,
        teacher_id: userId,
        room: entryRoom || null,
      })

      if (error) throw error
      toast.success("Timetable entry added!")
      setEntrySubject("")
      setEntryRoom("")
      setIsEntryOpen(false)
      router.refresh()
    } catch (error) {
      toast.error("Failed to add timetable entry")
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteEntry = async (entryId: string) => {
    try {
      const supabase = createClient()
      const { error } = await supabase.from("timetable").delete().eq("id", entryId)
      if (error) throw error
      toast.success("Entry removed")
      router.refresh()
    } catch (error) {
      toast.error("Failed to remove entry")
      console.error(error)
    }
  }

  const filteredEntries = timetableEntries.filter(
    (e) => !selectedClass || e.class_id === selectedClass
  )

  const entriesByDay = DAYS.map((day, index) =>
    filteredEntries
      .filter((e) => e.day_of_week === index)
      .sort((a, b) => a.start_time.localeCompare(b.start_time))
  )

  const getClassName = (classId: string) =>
    classes.find((c) => c.id === classId)?.name || "Unknown"

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Timetable</h1>
          <p className="text-muted-foreground">
            {currentTerm
              ? `Viewing: ${currentTerm.name} (${new Date(currentTerm.start_date).toLocaleDateString()} - ${new Date(currentTerm.end_date).toLocaleDateString()})`
              : "No term selected"}
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isTermOpen} onOpenChange={setIsTermOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                New Term
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Term</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateTerm} className="flex flex-col gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="termName">Term Name</Label>
                  <Input
                    id="termName"
                    placeholder="e.g., First Term 2026"
                    required
                    value={termName}
                    onChange={(e) => setTermName(e.target.value)}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="termStart">Start Date</Label>
                    <Input
                      id="termStart"
                      type="date"
                      required
                      value={termStart}
                      onChange={(e) => setTermStart(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="termEnd">End Date</Label>
                    <Input
                      id="termEnd"
                      type="date"
                      required
                      value={termEnd}
                      onChange={(e) => setTermEnd(e.target.value)}
                    />
                  </div>
                </div>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Creating..." : "Create Term"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          {currentTerm && (
            <Dialog open={isEntryOpen} onOpenChange={setIsEntryOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Entry
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Timetable Entry</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateEntry} className="flex flex-col gap-4">
                  <div className="grid gap-2">
                    <Label>Class</Label>
                    <Select value={entryClassId} onValueChange={setEntryClassId} required>
                      <SelectTrigger>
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
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      placeholder="e.g., Mathematics"
                      required
                      value={entrySubject}
                      onChange={(e) => setEntrySubject(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label>Day</Label>
                    <Select value={entryDay} onValueChange={setEntryDay}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DAYS.map((day, i) => (
                          <SelectItem key={i} value={i.toString()}>
                            {day}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="startTime">Start Time</Label>
                      <Input
                        id="startTime"
                        type="time"
                        required
                        value={entryStartTime}
                        onChange={(e) => setEntryStartTime(e.target.value)}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="endTime">End Time</Label>
                      <Input
                        id="endTime"
                        type="time"
                        required
                        value={entryEndTime}
                        onChange={(e) => setEntryEndTime(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="room">Room (optional)</Label>
                    <Input
                      id="room"
                      placeholder="e.g., Room 101"
                      value={entryRoom}
                      onChange={(e) => setEntryRoom(e.target.value)}
                    />
                  </div>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? "Adding..." : "Add Entry"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {!currentTerm ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <CalendarDays className="mb-4 h-12 w-12 text-muted-foreground" />
            <p className="text-lg font-medium text-foreground">No term created</p>
            <p className="text-sm text-muted-foreground">Create a term to start building your timetable</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {classes.length > 1 && (
            <div className="flex items-center gap-4">
              <Label>Filter by class:</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="All classes" />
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
          )}

          <Tabs defaultValue="0" className="w-full">
            <TabsList className="w-full justify-start overflow-x-auto">
              {DAYS.map((day, index) => (
                <TabsTrigger key={index} value={index.toString()} className="min-w-[100px]">
                  {day}
                </TabsTrigger>
              ))}
            </TabsList>

            {DAYS.map((day, dayIndex) => (
              <TabsContent key={dayIndex} value={dayIndex.toString()}>
                {entriesByDay[dayIndex].length === 0 ? (
                  <Card>
                    <CardContent className="flex items-center justify-center py-8">
                      <p className="text-muted-foreground">No entries for {day}</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="flex flex-col gap-3">
                    {entriesByDay[dayIndex].map((entry) => (
                      <Card key={entry.id}>
                        <CardContent className="flex items-center justify-between py-4">
                          <div className="flex items-center gap-4">
                            <div className="flex flex-col items-center rounded-lg bg-primary/10 px-3 py-2">
                              <span className="text-xs font-medium text-primary">
                                {entry.start_time.slice(0, 5)}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {entry.end_time.slice(0, 5)}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{entry.subject}</p>
                              <p className="text-sm text-muted-foreground">
                                {getClassName(entry.class_id)}
                                {entry.room ? ` - ${entry.room}` : ""}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteEntry(entry.id)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete entry</span>
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </>
      )}
    </div>
  )
}

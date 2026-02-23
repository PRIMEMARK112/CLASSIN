"use client"

import React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { BookOpen } from "lucide-react"
import { toast } from "sonner"

export default function SetupPage() {
  const [schoolName, setSchoolName] = useState("")
  const [schoolAddress, setSchoolAddress] = useState("")
  const [schoolPhone, setSchoolPhone] = useState("")
  const [fullName, setFullName] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      // Create school
      const { data: school, error: schoolError } = await supabase
        .from("schools")
        .insert({
          name: schoolName,
          address: schoolAddress || null,
          phone: schoolPhone || null,
        })
        .select()
        .single()

      if (schoolError) throw schoolError

      // Update profile with school and role
      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          full_name: fullName,
          school_id: school.id,
          role: "admin",
        })
        .eq("id", user.id)

      if (profileError) throw profileError

      toast.success("School set up successfully!")
      router.push("/dashboard")
      router.refresh()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Setup failed")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <BookOpen className="h-6 w-6 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Set up your school</h1>
          <p className="text-center text-sm text-muted-foreground">
            Before you can start tracking attendance, let us know about your school.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>School Details</CardTitle>
            <CardDescription>This information helps organize your classes and students.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSetup} className="flex flex-col gap-4">
              <div className="grid gap-2">
                <Label htmlFor="fullName">Your Full Name</Label>
                <Input
                  id="fullName"
                  placeholder="John Doe"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="schoolName">School Name</Label>
                <Input
                  id="schoolName"
                  placeholder="Greenfield Academy"
                  required
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="schoolAddress">Address (optional)</Label>
                <Input
                  id="schoolAddress"
                  placeholder="123 School Lane"
                  value={schoolAddress}
                  onChange={(e) => setSchoolAddress(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="schoolPhone">Phone (optional)</Label>
                <Input
                  id="schoolPhone"
                  placeholder="+234..."
                  value={schoolPhone}
                  onChange={(e) => setSchoolPhone(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={isLoading} className="mt-2">
                {isLoading ? "Setting up..." : "Continue"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

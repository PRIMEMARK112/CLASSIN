-- Schools policies: users can see their own school
CREATE POLICY "users_view_own_school" ON public.schools
  FOR SELECT USING (
    id IN (SELECT school_id FROM public.profiles WHERE id = auth.uid())
  );

CREATE POLICY "admins_manage_schools" ON public.schools
  FOR ALL USING (
    id IN (SELECT school_id FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Profiles policies
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_select_same_school" ON public.profiles
  FOR SELECT USING (
    school_id IN (SELECT school_id FROM public.profiles WHERE id = auth.uid())
  );

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Classes policies: users can see classes in their school
CREATE POLICY "classes_select_same_school" ON public.classes
  FOR SELECT USING (
    school_id IN (SELECT school_id FROM public.profiles WHERE id = auth.uid())
  );

CREATE POLICY "classes_manage_admin" ON public.classes
  FOR ALL USING (
    school_id IN (SELECT school_id FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "classes_manage_teacher" ON public.classes
  FOR ALL USING (teacher_id = auth.uid());

-- Students policies
CREATE POLICY "students_select_same_school" ON public.students
  FOR SELECT USING (
    school_id IN (SELECT school_id FROM public.profiles WHERE id = auth.uid())
  );

CREATE POLICY "students_manage_admin" ON public.students
  FOR ALL USING (
    school_id IN (SELECT school_id FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "students_manage_teacher" ON public.students
  FOR ALL USING (
    class_id IN (SELECT id FROM public.classes WHERE teacher_id = auth.uid())
  );

-- Attendance policies
CREATE POLICY "attendance_select_same_school" ON public.attendance
  FOR SELECT USING (
    class_id IN (
      SELECT c.id FROM public.classes c
      JOIN public.profiles p ON p.school_id = c.school_id
      WHERE p.id = auth.uid()
    )
  );

CREATE POLICY "attendance_insert_teacher" ON public.attendance
  FOR INSERT WITH CHECK (marked_by = auth.uid());

CREATE POLICY "attendance_update_teacher" ON public.attendance
  FOR UPDATE USING (marked_by = auth.uid());

-- Terms policies
CREATE POLICY "terms_select_same_school" ON public.terms
  FOR SELECT USING (
    school_id IN (SELECT school_id FROM public.profiles WHERE id = auth.uid())
  );

CREATE POLICY "terms_manage_admin" ON public.terms
  FOR ALL USING (
    school_id IN (SELECT school_id FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Timetable policies
CREATE POLICY "timetable_select_same_school" ON public.timetable
  FOR SELECT USING (
    class_id IN (
      SELECT c.id FROM public.classes c
      JOIN public.profiles p ON p.school_id = c.school_id
      WHERE p.id = auth.uid()
    )
  );

CREATE POLICY "timetable_manage_admin" ON public.timetable
  FOR ALL USING (
    class_id IN (
      SELECT c.id FROM public.classes c
      JOIN public.profiles p ON p.school_id = c.school_id
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

CREATE POLICY "timetable_manage_teacher" ON public.timetable
  FOR ALL USING (teacher_id = auth.uid());

-- SMS log policies
CREATE POLICY "sms_log_select_same_school" ON public.sms_log
  FOR SELECT USING (
    student_id IN (
      SELECT s.id FROM public.students s
      JOIN public.profiles p ON p.school_id = s.school_id
      WHERE p.id = auth.uid()
    )
  );

CREATE POLICY "sms_log_insert" ON public.sms_log
  FOR INSERT WITH CHECK (
    student_id IN (
      SELECT s.id FROM public.students s
      JOIN public.profiles p ON p.school_id = s.school_id
      WHERE p.id = auth.uid()
    )
  );

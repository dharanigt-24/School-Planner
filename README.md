# School Planner

A lightweight campus planner built with HTML, CSS, and JavaScript.

- Open `index.html` for the student dashboard.
- On the dashboard, enter grade average, attendance, and assignment-completion percentages to calculate an equally weighted academic score. Score snapshots are saved in browser storage, with one history entry per day. Separate school-efficiency indicators use the current timetable and resource inventory; teacher capacity uses the 16-hour weekly limit, and room utilization is limited to weekday locations listed in the timetable rather than the full campus.
- The dashboard also has four sequential school-management challenges: record an academic baseline, prepare conflict-free rooms, balance teacher schedules within their rules, and reach an academic score of 80. Completed levels remain unlocked in browser storage.
- Open `buildings.html` to browse campus buildings, filter classrooms, view room details, and create, edit, or delete rooms.
- Open `resources.html` to track equipment and supply quantities, search or filter inventory, and assign resources to campus buildings and rooms.
- Open `teachers.html` to browse teacher profiles, search departments, and view weekly office-hour availability.
- Open `subjects.html` to browse the subject catalog, filter by department, and add, edit, or delete subjects. Optional subject period rules restrict scheduling to selected weekdays and a shared daily time window.
- Open `groups.html` to browse student groups and class sections, manage memberships and enrollment, and add new listings.
- Open `timetable.html` to switch between daily and weekly schedule views, navigate by day or week, add, edit, or delete recurring class and study-group series, reschedule a single meeting by dragging or using the arrow keys, or preview an automatically generated recurring layout for the currently scheduled classes. The manual editor validates required details, weekdays, and 15-minute time windows with field-level errors, then checks teacher, subject-period, room, and overlap rules. Changing a series' days or times replaces its generated placements, while details-only edits preserve them. Generation preserves meeting counts, durations, instructors, and rooms; it respects teacher availability and limits, subject period rules, and fixed study-group bookings. Applying a preview saves recurring placements while preserving one-off changes. Subject period violations, existing teacher conflicts, and classroom double-bookings are listed and highlighted; manual rescheduling also blocks subject-period violations and overlapping bookings that use the same location label.
- Classroom, resource, subject, group, membership, section, and timetable changes are saved in the browser so they remain available after reload.

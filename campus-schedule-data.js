(() => {
  const initialScheduleItems = [
    { id: "psy-101", code: "PSY 101", name: "Introduction to Psychology", days: ["mon", "wed"], start: "09:00", end: "10:15", location: "North Hall · Room 204", contact: "Dr. Sarah Chen", teacherId: "sarah-chen", type: "class" },
    { id: "math-202", code: "MATH 202", name: "Calculus II", days: ["tue", "thu"], start: "10:30", end: "11:45", location: "Science Hall · Room 312", contact: "Prof. Marcus Lee", teacherId: "marcus-lee", type: "class" },
    { id: "env-110", code: "ENV 110", name: "Environmental Science", days: ["mon", "wed"], start: "13:00", end: "14:15", location: "North Hall · Room 108", contact: "Dr. Emily Park", teacherId: "emily-park", type: "class" },
    { id: "eng-215", code: "ENG 215", name: "Creative Writing Workshop", days: ["tue", "thu"], start: "14:30", end: "15:45", location: "Arts Building · Room 06", contact: "Ms. Olivia Brooks", teacherId: "olivia-brooks", type: "class" },
    { id: "psychology-group", code: "STUDY GROUP", name: "Psychology Peer Review", days: ["mon"], start: "16:30", end: "17:30", location: "North Hall · Room 210", contact: "Student-led", type: "study" },
    { id: "calculus-group", code: "STUDY GROUP", name: "Calculus Study Circle", days: ["tue"], start: "16:00", end: "17:00", location: "Willow Library · Study Room 2", contact: "Student-led", type: "study" },
    { id: "biology-group", code: "STUDY GROUP", name: "Bio Lab Study Buddies", days: ["wed"], start: "15:30", end: "16:30", location: "Science Center · Commons", contact: "Student-led", type: "study" },
    { id: "writing-group", code: "STUDY GROUP", name: "The Draft Room", days: ["thu"], start: "16:00", end: "17:00", location: "Arts Building · Studio 3", contact: "Student-led", type: "study" },
    { id: "climate-group", code: "STUDY GROUP", name: "Campus Climate Collective", days: ["fri"], start: "13:00", end: "14:00", location: "Science Center · Green Lab", contact: "Student-led", type: "study" },
  ];

  window.CAMPUS_INITIAL_SCHEDULE_ITEMS = initialScheduleItems;
})();

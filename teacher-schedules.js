window.CAMPUS_TEACHER_RULES = {
  allowedDays: ["mon", "tue", "wed", "thu", "fri"],
  workStart: "08:00",
  workEnd: "17:00",
  maxDailyTeachingMinutes: 4 * 60,
  maxWeeklyTeachingMinutes: 16 * 60,
  minimumClassBreakMinutes: 15,
};

window.CAMPUS_TEACHER_SCHEDULES = {
  "sarah-chen": {
    mon: [["09:00", "10:15", "class", "Introduction to Psychology", "North Hall · 204"], ["10:30", "12:00", "office", "Student office hours", "North Hall · 204B"], ["13:00", "14:15", "class", "Cognitive Science", "North Hall · 208"]],
    tue: [["09:00", "11:00", "office", "Student office hours", "North Hall · 204B"], ["13:00", "14:15", "class", "Introduction to Psychology", "North Hall · 204"]],
    wed: [["09:00", "10:15", "class", "Introduction to Psychology", "North Hall · 204"], ["11:00", "12:30", "office", "Student office hours", "North Hall · 204B"], ["14:00", "15:00", "class", "Research seminar", "North Hall · 212"]],
    thu: [["10:00", "11:15", "class", "Cognitive Science", "North Hall · 208"], ["13:00", "15:00", "office", "Student office hours", "North Hall · 204B"]],
    fri: [["09:30", "11:30", "office", "Student office hours", "North Hall · 204B"], ["13:30", "14:45", "class", "Introduction to Psychology", "North Hall · 204"]],
  },
  "marcus-lee": {
    mon: [["08:30", "09:45", "class", "Calculus II", "Science Hall · 312"], ["10:00", "11:30", "office", "Drop-in problem solving", "North Hall · 318"], ["13:00", "14:15", "class", "Applied Mathematics", "North Hall · 306"]],
    tue: [["09:00", "10:30", "office", "Drop-in problem solving", "North Hall · 318"], ["11:00", "12:15", "class", "Calculus II", "Science Hall · 312"], ["14:00", "15:15", "class", "Applied Mathematics", "North Hall · 306"]],
    wed: [["10:30", "11:45", "class", "Calculus II", "Science Hall · 312"], ["13:00", "15:00", "office", "Drop-in problem solving", "North Hall · 318"]],
    thu: [["08:30", "09:45", "class", "Applied Mathematics", "North Hall · 306"], ["10:00", "11:30", "office", "Drop-in problem solving", "North Hall · 318"], ["13:00", "14:15", "class", "Calculus II", "Science Hall · 312"]],
    fri: [["09:00", "10:15", "class", "Calculus II", "Science Hall · 312"], ["11:00", "12:30", "office", "Drop-in problem solving", "North Hall · 318"]],
  },
  "emily-park": {
    mon: [["09:30", "11:00", "class", "Conservation Biology", "Science Center · 214"], ["11:30", "13:00", "office", "Student office hours", "Science Center · 226"], ["14:00", "15:15", "class", "Environmental Science", "Room 108"]],
    tue: [["09:00", "11:00", "office", "Student office hours", "Science Center · 226"], ["13:00", "15:00", "class", "Field ecology lab", "Science Center · Lab 2"]],
    wed: [["13:00", "14:15", "class", "Environmental Science", "Room 108"], ["14:30", "16:00", "office", "Student office hours", "Science Center · 226"]],
    thu: [["09:00", "10:15", "class", "Conservation Biology", "Science Center · 214"], ["11:00", "12:30", "office", "Student office hours", "Science Center · 226"]],
    fri: [["09:00", "11:00", "class", "Field ecology lab", "Outdoor classroom"], ["13:00", "15:00", "office", "Student office hours", "Science Center · 226"]],
  },
  "olivia-brooks": {
    mon: [["10:00", "11:15", "class", "Writing & Rhetoric", "Arts Building · 08"], ["13:00", "14:30", "office", "Writing consultations", "Arts Building · 112"]],
    tue: [["09:00", "10:30", "office", "Writing consultations", "Arts Building · 112"], ["13:00", "14:15", "class", "Creative Writing Workshop", "Arts Building · 06"]],
    wed: [["10:00", "11:15", "class", "Writing & Rhetoric", "Arts Building · 08"], ["12:00", "14:00", "office", "Writing consultations", "Arts Building · 112"]],
    thu: [["09:00", "10:30", "office", "Writing consultations", "Arts Building · 112"], ["14:30", "15:45", "class", "Creative Writing Workshop", "Arts Building · 06"]],
    fri: [["10:00", "11:15", "class", "Writing & Rhetoric", "Arts Building · 08"], ["12:00", "13:30", "office", "Writing consultations", "Arts Building · 112"]],
  },
  "daniel-kim": {
    mon: [["08:30", "10:30", "class", "Cellular Biology lab", "Science Center · Lab 4"], ["11:00", "12:30", "office", "Student office hours", "Science Center · 314"], ["14:00", "15:15", "class", "Genetics", "Science Center · 208"]],
    tue: [["10:00", "11:15", "class", "Cellular Biology", "Science Center · 208"], ["12:30", "14:30", "office", "Student office hours", "Science Center · 314"]],
    wed: [["09:00", "10:30", "office", "Student office hours", "Science Center · 314"], ["13:00", "15:00", "class", "Cellular Biology lab", "Science Center · Lab 4"]],
    thu: [["10:00", "11:15", "class", "Genetics", "Science Center · 208"], ["12:00", "14:00", "office", "Student office hours", "Science Center · 314"]],
    fri: [["09:00", "10:15", "class", "Cellular Biology", "Science Center · 208"], ["11:00", "12:30", "office", "Student office hours", "Science Center · 314"]],
  },
  "aisha-patel": {
    mon: [["09:00", "10:15", "class", "Modern World History", "Humanities · 201"], ["11:00", "13:00", "office", "Student office hours", "Willow Library · 402"], ["14:00", "15:15", "class", "Public History", "Humanities · 106"]],
    tue: [["09:30", "11:30", "office", "Student office hours", "Willow Library · 402"], ["13:00", "14:15", "class", "Modern World History", "Humanities · 201"]],
    wed: [["09:00", "10:15", "class", "Modern World History", "Humanities · 201"], ["11:00", "12:00", "office", "Student office hours", "Willow Library · 402"]],
    thu: [["10:00", "11:15", "class", "Public History", "Humanities · 106"], ["12:00", "14:00", "office", "Student office hours", "Willow Library · 402"]],
    fri: [["09:30", "11:30", "office", "Student office hours", "Willow Library · 402"]],
  },
};

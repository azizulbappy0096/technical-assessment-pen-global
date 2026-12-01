export function gradeClassification(mark: number) {
  return mark >= 70 ? "Distinction" : mark >= 60 ? "Merit" : mark >= 40 ? "Pass" : "Fail";
}

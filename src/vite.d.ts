declare module 'virtual:lesson-catalog' {
  const lessons: import('./content/parse').LessonSummary[]
  export default lessons
}

declare module 'virtual:lesson-search' {
  const searchText: import('./content/parse').SearchText
  export default searchText
}

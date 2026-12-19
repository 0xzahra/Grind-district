// English Campus mentor film. Legacy lessons still handle original mode, juniors and other languages.
// Start/end offsets are seconds within a shared MP4, not separate curriculum or certificate IDs.
type Segment = Readonly<{ file: string; label: string; start: number; end?: number; quizAt: number; previous: number; part: 'intro' | 'key' | 'recap' | 'detail' }>
const intro = '/demo/campus-mentor-intro.mp4'
const key = '/demo/campus-mentor-pilot.mp4?cut=3'
const recap = '/demo/campus-mentor-recap.mp4'
export const INTERNET_MENTOR_QUIZ_BREAK = 13.15
const segments: Readonly<Partial<Record<number, Segment>>> = {
  0: { file: intro, label: 'Zahra introduces the internet and servers', start: 0, quizAt: 1, previous: 0, part: 'intro' },
  // Chapter links from the legacy sequence are still meaningful.
  1: { file: intro, label: 'Zahra explains what a server does', start: 6.15, quizAt: 1, previous: 0, part: 'intro' },
  2: { file: key, label: 'Zahra demonstrates how a web page loads', start: 0, quizAt: 2, previous: 0, part: 'key' },
  3: { file: recap, label: 'Zahra shows how people use the internet', start: 0, end: INTERNET_MENTOR_QUIZ_BREAK, quizAt: 3, previous: 2, part: 'recap' },
  // The approved key film covers the request through 11.38s; the failed request starts at 12.07s.
  // Each direct/resumed lesson chapter opens the matching part of that same mentor film.
  4: { file: key, label: 'Zahra follows the exam timetable request', start: 0, end: 11.72, quizAt: 4, previous: 3, part: 'detail' },
  5: { file: key, label: 'Zahra troubleshoots the timetable and checks a saved copy', start: 11.94, quizAt: 5, previous: 4, part: 'detail' },
  6: { file: recap, label: 'Zahra plans her data budget', start: INTERNET_MENTOR_QUIZ_BREAK, quizAt: 6, previous: 5, part: 'recap' },
}
export const internetMentorClip = (at: number): Segment | undefined => segments[at]

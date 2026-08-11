const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

async function parseErrorDetail(res, fallback) {
  const body = await res.json().catch(() => ({}));
  return body.detail || fallback;
}

export function generateCourse(topic, weeks, { onStatus, onComplete, onError }) {
  const url = `${API_BASE}/generate?topic=${encodeURIComponent(topic)}&weeks=${weeks}`;
  const eventSource = new EventSource(url);

  eventSource.addEventListener("status", (e) => {
    const data = JSON.parse(e.data);
    onStatus(data.message);
  });

  eventSource.addEventListener("complete", (e) => {
    const course = JSON.parse(e.data);
    onComplete(course);
    eventSource.close();
  });

  eventSource.addEventListener("error", (e) => {
    onError(e.data ? JSON.parse(e.data).message : "Connection lost");
    eventSource.close();
  });

  return () => eventSource.close();
}

export async function saveCourse(course, topic, accessToken) {
  const res = await fetch(`${API_BASE}/courses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ topic, course }),
  });
  if (!res.ok) throw new Error(await parseErrorDetail(res, "Failed to save course"));
  return res.json();
}

export async function fetchCourses(accessToken) {
  const res = await fetch(`${API_BASE}/courses`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorDetail(res, "Failed to fetch courses"));
  return res.json();
}

export async function fetchCourseById(courseId, accessToken) {
  const res = await fetch(`${API_BASE}/courses/${courseId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorDetail(res, "Failed to fetch course"));
  return res.json();
}

export async function submitQuiz(courseId, weekNumber, lessonIndex, answers, accessToken) {
  const res = await fetch(`${API_BASE}/courses/${courseId}/quiz-check`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ week_number: weekNumber, lesson_index: lessonIndex, answers }),
  });
  if (!res.ok) throw new Error(await parseErrorDetail(res, "Failed to check quiz"));
  return res.json();
}
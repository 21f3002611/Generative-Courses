import { useState, useEffect } from "react";
import CourseGenerator from "./components/CourseGenerator";
import StreamProgress from "./components/StreamProgress";
import CourseView from "./components/CourseView";
import CourseList from "./components/CourseList";
import Auth from "./components/Auth";
import ChalkRule from "./components/ChalkRule";
import { generateCourse, saveCourse, fetchCourses, fetchCourseById } from "./api";
import { supabase } from "./supabaseClient";
import "./App.css";

export default function App() {
  const [session, setSession] = useState(undefined);
  const [status, setStatus] = useState(null);
  const [course, setCourse] = useState(null);
  const [courseId, setCourseId] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      fetchCourses(session.access_token).then(setCourses).catch((e) => setError(e.message));
    }
  }, [session]);

  function handleGenerate(topic, weeks) {
    setLoading(true);
    setCourse(null);
    setCourseId(null);
    setError(null);
    setStatus("Designing curriculum...");

    generateCourse(topic, weeks, {
      onStatus: (msg) => setStatus(msg),
      onComplete: async (generatedCourse) => {
        setCourse(generatedCourse);
        setStatus(null);
        setLoading(false);

        try {
          const saved = await saveCourse(generatedCourse, topic, session.access_token);
          setCourseId(saved.id);
          const updated = await fetchCourses(session.access_token);
          setCourses(updated);
        } catch (e) {
          setError("Course generated but failed to save: " + e.message);
        }
      },
      onError: (msg) => {
        setError(msg);
        setStatus(null);
        setLoading(false);
      },
    });
  }

  async function handleSelectCourse(id) {
    setError(null);
    try {
      const loaded = await fetchCourseById(id, session.access_token);
      setCourse(loaded);
      setCourseId(id);
    } catch (e) {
      setError("Failed to load course: " + e.message);
    }
  }

  if (session === undefined) {
    return <div className="app-loading">loading…</div>;
  }

  if (session === null) {
    return <Auth />;
  }

  return (
    <div className="shell">
      <aside className="rail">
        <div className="brand">
          <div className="brand-mark">
            Syllabus<em>.</em>
          </div>
          <button className="sign-out" onClick={() => supabase.auth.signOut()}>
            Sign out
          </button>
        </div>

        <div className="rail-section">
          <div className="rail-label">New course</div>
          <CourseGenerator onGenerate={handleGenerate} disabled={loading} />
        </div>

        <div className="rail-section" style={{ flex: 1, minHeight: 0 }}>
          <div className="rail-label">Your shelf</div>
          <CourseList courses={courses} onSelect={handleSelectCourse} activeId={courseId} />
        </div>
      </aside>

      <main className="main">
        <StreamProgress message={status} />
        {error && <p className="error-banner">{error}</p>}

        {course ? (
          <CourseView course={course} courseId={courseId} accessToken={session?.access_token} />
        ) : (
          !status && (
            <div className="empty-state">
              <h2>Describe what you want to learn</h2>
              <ChalkRule width={110} />
              <p style={{ marginTop: "0.85rem" }}>
                Type a topic and a duration on the left — you'll get a full curriculum with
                lessons and quizzes, streamed in as it's generated.
              </p>
            </div>
          )
        )}
      </main>
    </div>
  );
}
import QuizView from "./QuizView";
import ChalkRule from "./ChalkRule";
import { submitQuiz } from "../api";

export default function CourseView({ course, courseId, accessToken }) {
  if (!course) return null;

  return (
    <div>
      <div className="course-header">
        <h2 className="course-title">{course.title}</h2>
        <p className="course-desc">{course.description}</p>
      </div>

      {course.weeks.map((week) => (
        <div className="week-block" key={week.week_number}>
          <div className="week-heading">
            <span className="week-tag">WEEK {String(week.week_number).padStart(2, "0")}</span>
            <span className="week-theme">{week.theme}</span>
          </div>
          <ChalkRule subtle width={100} />

          {week.lessons.map((lesson, i) => (
            <div className="lesson-card" key={i}>
              <h4 className="lesson-title">{lesson.title}</h4>
              <p className="lesson-content">{lesson.content}</p>

              {lesson.key_concepts?.length > 0 && (
                <div className="concepts">
                  {lesson.key_concepts.map((c, j) => (
                    <span className="concept-chip" key={j}>
                      {c}
                    </span>
                  ))}
                </div>
              )}

              {courseId && (
                <QuizView
                  quiz={lesson.quiz}
                  onSubmit={(answers) =>
                    submitQuiz(courseId, week.week_number, i, answers, accessToken)
                  }
                />
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
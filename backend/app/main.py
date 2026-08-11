import os
import json
import logging
from fastapi import FastAPI, Depends, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sse_starlette.sse import EventSourceResponse
from pydantic import BaseModel

from app.generation import generate_course, GenerationError
from app.schemas import Course
from app.auth import get_current_user, AuthedUser
from app.db import save_course, get_user_courses, get_course_by_id
from app.quiz import score_quiz, QuizResult

logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")
logger = logging.getLogger("generative_courses")

app = FastAPI(title="Generative Courses API")

allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    # Any exception NOT already turned into an HTTPException lands here.
    # Without this, an unexpected error can surface to the browser as an
    # opaque failure with no server-side trace pointing at the cause.
    logger.exception(f"Unhandled error on {request.method} {request.url.path}: {exc}")
    return JSONResponse(status_code=500, content={"detail": f"Internal error: {exc}"})


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/generate")
async def generate(topic: str, weeks: int = 1):
    async def event_stream():
        yield {"event": "status", "data": json.dumps({"message": f"Designing curriculum for '{topic}'..."})}

        try:
            course: Course = generate_course(topic, weeks)
        except GenerationError as e:
            yield {"event": "error", "data": json.dumps({"message": str(e)})}
            return

        yield {"event": "status", "data": json.dumps({"message": "Validated. Finalizing..."})}
        yield {"event": "complete", "data": course.model_dump_json()}

    return EventSourceResponse(event_stream())


class SaveCourseRequest(BaseModel):
    topic: str
    course: Course


@app.post("/courses")
def create_course(body: SaveCourseRequest, user: AuthedUser = Depends(get_current_user)):
    try:
        saved = save_course(body.course, body.topic, user.user_id, user.access_token)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save course: {e}")
    return saved


@app.get("/courses")
def list_courses(user: AuthedUser = Depends(get_current_user)):
    return get_user_courses(user.user_id, user.access_token)


@app.get("/courses/{course_id}")
def get_course(course_id: str, user: AuthedUser = Depends(get_current_user)):
    course = get_course_by_id(course_id, user.access_token)
    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")
    return course


class QuizSubmission(BaseModel):
    week_number: int
    lesson_index: int
    answers: list[int]


@app.post("/courses/{course_id}/quiz-check", response_model=QuizResult)
def check_quiz(course_id: str, body: QuizSubmission, user: AuthedUser = Depends(get_current_user)):
    logger.info(
        f"quiz-check requested: course_id={course_id} user_id={user.user_id} "
        f"week_number={body.week_number} lesson_index={body.lesson_index} "
        f"answers_len={len(body.answers)}"
    )

    course = get_course_by_id(course_id, user.access_token)
    if course is None:
        logger.warning(f"quiz-check 404: no course row returned for id={course_id}, user_id={user.user_id}")
        raise HTTPException(status_code=404, detail="Course not found")

    available_weeks = [w.week_number for w in course.weeks]
    week = next((w for w in course.weeks if w.week_number == body.week_number), None)
    if week is None:
        logger.warning(
            f"quiz-check 404: week_number={body.week_number} not in available weeks {available_weeks}"
        )
        raise HTTPException(status_code=404, detail="Week not found")

    if body.lesson_index < 0 or body.lesson_index >= len(week.lessons):
        logger.warning(
            f"quiz-check 404: lesson_index={body.lesson_index} out of range "
            f"(week {body.week_number} has {len(week.lessons)} lessons)"
        )
        raise HTTPException(status_code=404, detail="Lesson not found")

    lesson = week.lessons[body.lesson_index]

    try:
        return score_quiz(lesson, body.answers)
    except ValueError as e:
        logger.warning(f"quiz-check 400: {e}")
        raise HTTPException(status_code=400, detail=str(e))
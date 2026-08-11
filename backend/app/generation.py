import json
from pydantic import ValidationError

from app.config import get_settings
from app.llm import generate_course_raw
from app.schemas import Course


class GenerationError(Exception):
    pass


def generate_course(topic: str, weeks: int) -> Course:
    settings = get_settings()
    last_error: str | None = None

    for attempt in range(1, settings.max_generation_retries + 1):
        raw = generate_course_raw(topic, weeks, retry_context=last_error)

        try:
            data = json.loads(raw)
        except json.JSONDecodeError as e:
            last_error = f"Output was not valid JSON: {e}"
            continue

        try:
            course = Course(**data)
            course.validate_week_count()
            return course
        except (ValidationError, AssertionError) as e:
            last_error = f"JSON did not match schema: {e}"
            continue

    raise GenerationError(
        f"Failed to generate a valid course after {settings.max_generation_retries} attempts. "
        f"Last error: {last_error}"
    )
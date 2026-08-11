"""
Data models for Generative Courses.

These schemas are the contract between:
  - the LLM (what shape it must generate)
  - the API (what FastAPI validates and returns)
  - the database (what gets persisted)
  - the frontend (what it renders)

Built bottom-up: QuizQuestion -> Lesson -> Week -> Course.
"""

from pydantic import BaseModel, Field


class QuizQuestion(BaseModel):
    question: str
    options: list[str] = Field(min_length=2, max_length=6)
    correct_answer_index: int
    explanation: str


class Lesson(BaseModel):
    title: str
    content: str  # markdown, kept as free text on purpose
    key_concepts: list[str]
    quiz: list[QuizQuestion] = Field(min_length=1, max_length=5)


class Week(BaseModel):
    week_number: int
    theme: str
    lessons: list[Lesson] = Field(min_length=1, max_length=7)


class Course(BaseModel):
    title: str
    description: str
    total_weeks: int
    weeks: list[Week] = Field(min_length=1)

    def validate_week_count(self):
        assert len(self.weeks) == self.total_weeks, (
            f"total_weeks={self.total_weeks} but got {len(self.weeks)} weeks"
        )
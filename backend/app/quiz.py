from pydantic import BaseModel

from app.schemas import Lesson


class QuestionResult(BaseModel):
    question: str
    selected_index: int
    correct_index: int
    is_correct: bool
    explanation: str


class QuizResult(BaseModel):
    total: int
    correct_count: int
    results: list[QuestionResult]


def score_quiz(lesson: Lesson, answers: list[int]) -> QuizResult:
    if len(answers) != len(lesson.quiz):
        raise ValueError(
            f"Expected {len(lesson.quiz)} answers, got {len(answers)}"
        )

    results = []
    correct_count = 0

    for question, selected in zip(lesson.quiz, answers):
        is_correct = selected == question.correct_answer_index
        if is_correct:
            correct_count += 1

        results.append(QuestionResult(
            question=question.question,
            selected_index=selected,
            correct_index=question.correct_answer_index,
            is_correct=is_correct,
            explanation=question.explanation,
        ))

    return QuizResult(total=len(results), correct_count=correct_count, results=results)
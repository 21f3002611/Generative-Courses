import json
from groq import Groq

from app.config import get_settings
from app.schemas import Course


SYSTEM_PROMPT = """You are a curriculum designer. Given a topic and a duration, \
generate a complete course as JSON matching the exact schema provided. \
Do not include any text outside the JSON object. Do not use markdown code fences."""


def build_user_prompt(topic: str, weeks: int, retry_context: str | None = None) -> str:
    schema = Course.model_json_schema()
    prompt = f"""Topic: {topic}
Duration: {weeks} week(s)

Generate a Course matching this JSON schema exactly:
{json.dumps(schema, indent=2)}

Return ONLY the JSON object. total_weeks must equal {weeks}, and len(weeks) must equal {weeks}."""

    if retry_context:
        prompt += f"\n\nYour previous attempt failed with this error, fix it: {retry_context}"

    return prompt


def generate_course_raw(topic: str, weeks: int, retry_context: str | None = None) -> str:
    settings = get_settings()
    client = Groq(api_key=settings.groq_api_key)

    response = client.chat.completions.create(
        model=settings.groq_model,
        temperature=0.7,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": build_user_prompt(topic, weeks, retry_context)},
        ],
    )
    return response.choices[0].message.content
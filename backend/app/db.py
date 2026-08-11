import logging

from supabase import create_client, Client

from app.config import get_settings
from app.schemas import Course

logger = logging.getLogger("generative_courses")


def get_supabase_client(access_token: str | None = None) -> Client:
    settings = get_settings()
    client = create_client(settings.supabase_url, settings.supabase_anon_key)

    if access_token:
        client.postgrest.auth(access_token)

    return client


def save_course(course: Course, topic: str, user_id: str, access_token: str) -> dict:
    client = get_supabase_client(access_token)

    result = client.table("courses").insert({
        "user_id": user_id,
        "topic": topic,
        "data": course.model_dump(mode="json"),
    }).execute()

    return result.data[0]


def get_user_courses(user_id: str, access_token: str) -> list[dict]:
    client = get_supabase_client(access_token)

    result = (
        client.table("courses")
        .select("id, topic, created_at")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .execute()
    )

    return result.data


def get_course_by_id(course_id: str, access_token: str) -> Course | None:
    client = get_supabase_client(access_token)

    result = client.table("courses").select("data").eq("id", course_id).execute()

    if not result.data:
        logger.warning(f"get_course_by_id: no row found for id={course_id} (RLS or missing row)")
        return None

    return Course(**result.data[0]["data"])
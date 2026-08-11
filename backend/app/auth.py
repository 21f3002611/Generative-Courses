from fastapi import Header, HTTPException
from supabase import create_client

from app.config import get_settings


class AuthedUser:
    def __init__(self, user_id: str, access_token: str):
        self.user_id = user_id
        self.access_token = access_token


def get_current_user(authorization: str = Header(...)) -> AuthedUser:
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or malformed Authorization header")

    token = authorization.removeprefix("Bearer ").strip()

    settings = get_settings()
    client = create_client(settings.supabase_url, settings.supabase_anon_key)

    try:
        user_response = client.auth.get_user(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    if not user_response or not user_response.user:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    return AuthedUser(user_id=user_response.user.id, access_token=token)
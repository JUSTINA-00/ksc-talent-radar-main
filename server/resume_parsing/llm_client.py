"""
LLM client using the Google Gemini API (free tier — no credit card needed).

Setup (one-time, each teammate/machine):
    1. pip install google-genai python-dotenv
    2. Get a free API key at https://aistudio.google.com (Get API key button)
    3. Put it in a .env file in this folder (never commit this file):
           GEMINI_API_KEY=AIza...

We pass our Pydantic model directly as response_schema — Gemini's SDK
validates the model's output against it automatically and hands back an
already-validated Python object via response.parsed.
"""

import os
from typing import Type, TypeVar

from dotenv import load_dotenv
from google import genai
from pydantic import BaseModel

load_dotenv()  # reads GEMINI_API_KEY from a local .env file

MODEL_NAME = "gemini-2.5-flash"  # on the free tier as of 2026

_client = None
T = TypeVar("T", bound=BaseModel)


class LLMCallError(Exception):
    pass


def _get_client() -> "genai.Client":
    global _client
    if _client is None:
        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            raise LLMCallError(
                "GEMINI_API_KEY not set. Create a .env file in this folder "
                "with: GEMINI_API_KEY=AIza..."
            )
        _client = genai.Client(api_key=api_key)
    return _client


def call_llm(prompt: str, response_model: Type[T], system: str = "") -> T:
    """
    Sends a prompt to Gemini and returns an instance of response_model,
    already validated by the SDK against that Pydantic schema.
    """
    client = _get_client()

    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config={
                "response_mime_type": "application/json",
                "response_schema": response_model,
                "system_instruction": system,
                "temperature": 0.1,
            },
        )
    except Exception as e:
        raise LLMCallError(f"Gemini API call failed: {e}") from e

    if response.parsed is None:
        raise LLMCallError(
            f"Gemini didn't return data matching the schema. Raw text: {response.text[:500]}"
        )

    return response.parsed

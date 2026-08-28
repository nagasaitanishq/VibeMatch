import os
import time
import json
import base64
import mimetypes
import requests


OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

# Vision model
MODEL_NAME = "google/gemini-2.5-flash"


def image_to_data_url(image_path):
    mime_type, _ = mimetypes.guess_type(image_path)

    if not mime_type:
        mime_type = "image/jpeg"

    with open(image_path, "rb") as image_file:
        encoded = base64.b64encode(
            image_file.read()
        ).decode("utf-8")

    return f"data:{mime_type};base64,{encoded}"


def analyze_image(image_path=None, prompt="", language="Any"):

    # User didn't provide anything
    if not image_path and not prompt.strip():
        return {
            "status": "error",
            "message": "Please upload an image or enter a description."
        }

    api_key = os.getenv("OPENROUTER_API_KEY")

    if not api_key:
        return {
            "status": "error",
            "message": "OPENROUTER_API_KEY is not configured."
        }

    # =====================================================
    # INSTRUCTIONS
    # =====================================================

    instructions = f"""
Language: {language}

User Prompt:
{prompt}

"""

    if image_path:
        instructions += """
Analyze the uploaded image and understand its overall
mood, atmosphere, colors, environment and emotional feeling.

If the user also provided a prompt, combine the image
understanding with the user's prompt.

Recommend music that matches the image and prompt.
"""

    else:
        instructions += """
Recommend songs using ONLY the user's description.
"""

    instructions += """

Return ONLY valid JSON in exactly this format:

{
  "mood": "",
  "genre": "",
  "energy": "",
  "language": "",
  "search_query": "",
  "reason": ""
}

Rules:
- Keep reason under 10 words.
- Make search_query suitable for Spotify.
- Do not add markdown.
- Do not add explanations outside JSON.
"""

    # =====================================================
    # MESSAGE
    # =====================================================

    content = [
        {
            "type": "text",
            "text": instructions
        }
    ]

    # Add image if uploaded
    if image_path:

        print("========== IMAGE DEBUG ==========")
        print("Image Path:", image_path)
        print("Exists:", os.path.exists(image_path))

        if os.path.exists(image_path):
            print(
                "Size:",
                os.path.getsize(image_path)
            )

        print("=================================")

        image_data_url = image_to_data_url(image_path)

        content.append(
            {
                "type": "image_url",
                "image_url": {
                    "url": image_data_url
                }
            }
        )

    # =====================================================
    # OPENROUTER REQUEST
    # =====================================================

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": MODEL_NAME,
        "messages": [
            {
                "role": "user",
                "content": content
            }
        ],
        "temperature": 0.1,
        "max_tokens": 200
    }

    try:

        print("====================================")
        print("Calling OpenRouter...")
        print("Using model:", MODEL_NAME)

        start = time.time()

        response = requests.post(
            OPENROUTER_URL,
            headers=headers,
            json=payload,
            timeout=120
        )

        end = time.time()

        print(
            f"OpenRouter Time: {end - start:.2f} seconds"
        )

        # Show API error clearly
        if not response.ok:

            print("========== OPENROUTER ERROR ==========")
            print("Status:", response.status_code)
            print("Response:", response.text)
            print("======================================")

            return {
                "status": "error",
                "message": (
                    f"OpenRouter error "
                    f"{response.status_code}: "
                    f"{response.text}"
                )
            }

        data = response.json()

        # =================================================
        # AI RESPONSE
        # =================================================

        text = data["choices"][0]["message"]["content"]

        print("========== AI RAW RESPONSE ==========")
        print(text)
        print("====================================")

        # Remove possible markdown fences
        text = text.strip()

        if text.startswith("```json"):
            text = text[7:]

        if text.startswith("```"):
            text = text[3:]

        if text.endswith("```"):
            text = text[:-3]

        text = text.strip()

        try:

            result = json.loads(text)

        except json.JSONDecodeError:

            return {
                "status": "error",
                "message": "AI returned invalid JSON.",
                "raw_response": text
            }

        return {
            "status": "success",
            **result
        }

    except requests.exceptions.Timeout:

        return {
            "status": "error",
            "message": "OpenRouter request timed out."
        }

    except requests.exceptions.RequestException as e:

        print("REQUEST ERROR:", str(e))

        return {
            "status": "error",
            "message": f"OpenRouter connection error: {str(e)}"
        }

    except Exception as e:

        print("ERROR:", str(e))

        return {
            "status": "error",
            "message": str(e)
        }
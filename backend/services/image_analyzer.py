import os
import time
import json
import ollama


def analyze_image(image_path=None, prompt="", language="Any"):

    # User didn't provide anything
    if not image_path and not prompt.strip():
        return {
            "status": "error",
            "message": "Please upload an image or enter a description."
        }

    # Select model based on input
    if image_path:
        model_name = "minicpm-v:8b"

        instructions = f"""
Language: {language}

User Prompt:
{prompt}

Analyze the uploaded image.

If the user also provided a prompt, combine both.

Return ONLY valid JSON in this format:

{{
  "mood":"",
  "genre":"",
  "energy":"",
  "language":"",
  "search_query":"",
  "reason":""
}}

Rules:
- Keep reason under 10 words.
- Make search_query suitable for Spotify.
- Return ONLY JSON.
"""

    else:
        model_name = "qwen2.5:1.5b"

        instructions = f"""
Language: {language}

User Prompt:
{prompt}

Recommend songs using ONLY the user's description.

Return ONLY valid JSON in this format:

{{
  "mood":"",
  "genre":"",
  "energy":"",
  "language":"",
  "search_query":"",
  "reason":""
}}

Rules:
- Keep reason under 10 words.
- Make search_query suitable for Spotify.
- Return ONLY JSON.
"""

    messages = [
        {
            "role": "user",
            "content": instructions
        }
    ]

    # Add image only if uploaded
    if image_path:
        messages[0]["images"] = [image_path]

    try:

        print("====================================")
        print("Calling Ollama...")
        print("Using model:", model_name)

        start = time.time()

        print("========== IMAGE DEBUG ==========")
        print("Image Path:", image_path)
        print(
            "Exists:",
            os.path.exists(image_path)
            if image_path
            else False
        )

        if image_path:
            print(
                "Size:",
                os.path.getsize(image_path)
            )

        print("Messages:", messages)
        print("=================================")

        response = ollama.chat(
            model=model_name,
            messages=messages,
            format="json",
            options={
                "temperature": 0.1,
                "num_predict": 150
            }
        )

        end = time.time()

        print("Ollama Finished!")
        print(
            f"Ollama Time: {end-start:.2f} seconds"
        )

        text = response["message"]["content"]

        print("========== AI RAW RESPONSE ==========")
        print(text)
        print("====================================")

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

    except Exception as e:

        print(
            "ERROR:",
            str(e)
        )

        return {
            "status": "error",
            "message": str(e)
        }
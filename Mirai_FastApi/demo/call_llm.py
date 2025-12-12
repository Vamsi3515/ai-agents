import requests

BASE = "http://127.0.0.1:8000"

if __name__ == "__main__":
    payload = {
        "provider": "openai",
        "prompt": "Say hello and tell me a fun fact.",
        "model": "gpt-4o-mini",
        "temperature": 0.5,
        "max_tokens": 128,
    }
    r = requests.post(f"{BASE}/llm/generate", json=payload, timeout=60)
    print(r.status_code)
    print(r.json())

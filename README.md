# Cloud-Based Code Execution

CloudCode is a browser editor that runs code in isolated Docker containers. The frontend talks to a Flask API. The API accepts only `language` and `code`.

## Supported languages

Every language is limited to 0.5 CPU core, and network access is disabled. Memory and time limits depend on the language:

| Language | Memory | Timeout | Image |
| --- | --- | --- | --- |
| Python | 128 MiB | 5 seconds | `code-execution-python:latest` |
| JavaScript | 128 MiB | 5 seconds | `code-execution-javascript:latest` |
| TypeScript | 256 MiB | 5 seconds | `node:24-bookworm-slim` |
| Java | 512 MiB | 20 seconds | `eclipse-temurin:21-jdk` |
| C | 256 MiB | 15 seconds | `gcc:14` |
| C++ | 512 MiB | 20 seconds | `gcc:14` |
| Go | 768 MiB | 90 seconds | `golang:1-bookworm` |
| Rust | 512 MiB | 30 seconds | `rust:1-bookworm` |

The editor shows the limits for the selected language. A language can be run only when `GET /api/languages` lists it. Java source must use `public class Main`.

STDIN is unsupported. The editor can hold a local draft, and that text is not sent.

## Docker images

Pull the sandbox images before starting the backend:

```bash
docker pull python:3.12-slim
docker tag python:3.12-slim code-execution-python:latest

docker pull node:22-slim
docker tag node:22-slim code-execution-javascript:latest

docker pull node:24-bookworm-slim
docker pull eclipse-temurin:21-jdk
docker pull gcc:14
docker pull golang:1-bookworm
docker pull rust:1-bookworm
```

Python and JavaScript are retagged to the names the backend expects. The other languages use the upstream image names above. Override an image with `PYTHON_IMAGE`, `JAVASCRIPT_IMAGE`, `TYPESCRIPT_IMAGE`, `JAVA_IMAGE`, `C_IMAGE`, `CPP_IMAGE`, `GO_IMAGE`, or `RUST_IMAGE`.

## Local setup

Backend, from `backend/`:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python src/app.py
```

The API listens on `http://127.0.0.1:5000`. Useful checks:

- `GET /api/health` returns `{ "status": "ok" }`
- `GET /api/languages` returns the executable languages
- `POST /api/execute` runs one submission

Frontend, from `frontend/`:

```bash
npm install
npm run dev
```

Open `http://localhost:5173/`. To point the editor at another host, including a future GCP deployment, set `VITE_API_BASE_URL` without a trailing slash. See `frontend/.env.example`.

## Execution examples

Python:

```bash
curl -s http://127.0.0.1:5000/api/execute \
  -H 'Content-Type: application/json' \
  -d '{"language":"python","code":"print(\"Hello, CloudCode!\")\n"}'
```

Java:

```bash
curl -s http://127.0.0.1:5000/api/execute \
  -H 'Content-Type: application/json' \
  -d '{"language":"java","code":"public class Main {\n    public static void main(String[] args) {\n        System.out.println(\"Hello, CloudCode!\");\n    }\n}\n"}'
```

A finished run returns `status`, `stdout`, `stderr`, `exitCode`, and `executionTime`. `status` is `success`, `runtime_error`, `timeout`, or `output_limit`. Compilation failures are returned as `runtime_error`, with the compiler output in `stderr`. TypeScript may print an experimental type-stripping warning to `stderr` even when the program succeeds. A successful run still has status `success`.

Other request failures use the same JSON fields with status `invalid_request`, `unavailable`, or `internal_error`.

Source is limited to 64 KB of UTF-8 text. Combined stdout and stderr are limited to 1 MB.

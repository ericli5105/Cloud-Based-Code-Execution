# Config file for the application.

import os

HOST = os.getenv("HOST", "127.0.0.1")
PORT = int(os.getenv("PORT", "5000"))
DEBUG = os.getenv("DEBUG", "false").lower() == "true"
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")


SUPPORTED_LANGUAGES = {
    "python": {
        "name": "Python",
        "image": os.getenv("PYTHON_IMAGE", "code-execution-python:latest"),
        "command": ["python", "-I", "-B", "-u", "-c"],
    },
    "javascript": {
        "name": "JavaScript",
        "image": os.getenv("JAVASCRIPT_IMAGE", "code-execution-javascript:latest"),
        "command": ["node", "--eval"],
    },
    "typescript": {
        "name": "TypeScript",
        "image": os.getenv("TYPESCRIPT_IMAGE", "node:24-bookworm-slim"),
        "command": ["/bin/sh", "-c", 'printf "%s" "$1" > /tmp/main.ts && exec node --experimental-transform-types /tmp/main.ts', "runner"],
        "memory_limit": 256 * 1024 * 1024,
    },
    "java": {
        "name": "Java",
        "image": os.getenv("JAVA_IMAGE", "eclipse-temurin:21-jdk"),
        "command": ["/bin/sh", "-c", 'printf "%s" "$1" > /tmp/Main.java && javac -J-Xmx128m /tmp/Main.java && exec java -Xmx128m -cp /tmp Main', "runner"],
        "memory_limit": 512 * 1024 * 1024,
        "timeout": 20,
        "temp_storage_size": 64 * 1024 * 1024,
    },
    "c": {
        "name": "C",
        "image": os.getenv("C_IMAGE", "gcc:14"),
        "command": ["/bin/sh", "-c", 'printf "%s" "$1" > /tmp/main.c && gcc /tmp/main.c -o /tmp/main && exec /tmp/main', "runner"],
        "memory_limit": 256 * 1024 * 1024,
        "timeout": 15,
        "temp_storage_size": 64 * 1024 * 1024,
        "executable_tmp": True,
    },
    "cpp": {
        "name": "C++",
        "image": os.getenv("CPP_IMAGE", "gcc:14"),
        "command": ["/bin/sh", "-c", 'printf "%s" "$1" > /tmp/main.cpp && g++ /tmp/main.cpp -o /tmp/main && exec /tmp/main', "runner"],
        "memory_limit": 512 * 1024 * 1024,
        "timeout": 20,
        "temp_storage_size": 128 * 1024 * 1024,
        "executable_tmp": True,
    },
    "go": {
        "name": "Go",
        "image": os.getenv("GO_IMAGE", "golang:1-bookworm"),
        "command": ["/bin/sh", "-c", 'printf "%s" "$1" > /tmp/main.go && go build -p 2 -o /tmp/main /tmp/main.go && exec /tmp/main', "runner"],
        "environment": {
            "HOME": "/tmp", "GOCACHE": "/tmp/go-cache", "GOPATH": "/tmp/go",
            "GOMODCACHE": "/tmp/go/pkg/mod", "GOENV": "off", "GOTOOLCHAIN": "local",
            "GOPROXY": "off", "GOSUMDB": "off", "CGO_ENABLED": "0", "GOMAXPROCS": "2",
        },
        "memory_limit": 768 * 1024 * 1024,
        "timeout": 90,
        "temp_storage_size": 512 * 1024 * 1024,
        "executable_tmp": True,
    },
    "rust": {
        "name": "Rust",
        "image": os.getenv("RUST_IMAGE", "rust:1-bookworm"),
        "command": ["/bin/sh", "-c", 'printf "%s" "$1" > /tmp/main.rs && rustc /tmp/main.rs -o /tmp/main && exec /tmp/main', "runner"],
        "memory_limit": 512 * 1024 * 1024,
        "timeout": 30,
        "temp_storage_size": 128 * 1024 * 1024,
        "executable_tmp": True,
    },
    
}


EXECUTION_TIMEOUT = 5  # Seconds, starting immediately before container start.
DOCKER_API_TIMEOUT = 2  # Seconds per Docker API request, including cleanup.
MEMORY_LIMIT = 128 * 1024 * 1024  # Bytes of RAM; additional swap is disabled.
CPU_LIMIT = 0.5  # CPU cores per container.
MAX_SOURCE_SIZE = 64 * 1024  # UTF-8 source bytes.
MAX_OUTPUT_SIZE = 1024 * 1024  # Combined raw stdout/stderr bytes retained.
PROCESS_LIMIT = 64  # Maximum processes/threads per container.
TEMP_STORAGE_SIZE = 16 * 1024 * 1024  # Bytes of writable, memory-backed /tmp.
SHARED_MEMORY_SIZE = 1024 * 1024  # Bytes available in /dev/shm.
MAX_CONCURRENT_EXECUTIONS = 4  # Per backend process; no waiting queue.
# Request bytes: allow JSON escaping overhead while bounding parsing memory.
MAX_CONTENT_LENGTH = MAX_SOURCE_SIZE * 6 + 4096

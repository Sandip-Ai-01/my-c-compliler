# Sandip C++ Studio

A React-based C++ editor and local compile/run application branded for **Mr Sandip Singh**.

## Features
- Editable C++ code editor (textarea-based, keyboard-friendly)
- Compile & Run with a local Express API and `g++`
- Input (stdin) panel and output/error panel
- Download current source as `.cpp`
- Reset starter code
- "About Favourite Students" button with five motivational quotes

## Requirements
- Node.js 18+
- A C++ compiler available as `g++` on your PATH (MinGW-w64 on Windows, or g++ on Linux/macOS)

## Run locally
From this folder:

```bash
npm run install:all
npm run dev
```

Open the Vite URL shown in the terminal (usually http://localhost:5173).

The API runs on http://localhost:4000.

## Windows compiler setup
Install MinGW-w64 (for example through MSYS2), then ensure the folder containing `g++.exe` is in your Windows PATH. Open a new terminal and verify:

```bash
g++ --version
```

## Important security note
This is intended for local classroom use on a trusted computer. The server executes submitted C++ code as a child process. Do not expose this server publicly without sandboxing (containers, restricted users, filesystem/network isolation, resource limits, authentication and rate limiting).

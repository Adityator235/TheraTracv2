# TheraTrac

A local-first, privacy-focused stroke rehabilitation web application that uses on-device computer vision to mathematically verify hand and facial therapy exercises in real time. Built with React, TypeScript, MediaPipe, and FastAPI. Designed for accessibility, clinical integrity, and zero biometric data transmission.

## Constitution
All architectural decisions are governed by .specify/memory/constitution.md. Read it before touching anything.

## Tech Stack
- Frontend: React, Vite, TypeScript, Tailwind CSS, Framer Motion
- Vision: MediaPipe Tasks-Vision (on-device WebGL)
- Backend: Python 3.11, FastAPI, Pydantic v2
- Deployment: Vercel (frontend), Railway (backend)

## Priority Order
1. Functional correctness of clinical tracking logic
2. Accessibility compliance for motor-impaired users
3. Visual appeal and motion design

## Branch Strategy
- main = sacred, production ready always
- Every phase gets its own branch: phase/foundation, phase/1-identity, etc.
- Never push directly to main
- Open a pull request and get one approval before merging

## Development Phases
Foundation → Phase 1 Identity → Phase 1.5 Health Settings → Phase 2 UI → Phase 3 Camera → Phase 4 Hand Tracking → Phase 5 Face Symmetry → Phase 6 Calibration → Phase 7 Session Intelligence → Phase 8 Bilateral → Phase 9 Dashboard → Phase 10 Backend → Phase 11 Polish

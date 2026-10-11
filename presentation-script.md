# TheraTrac — Congressional App Challenge 2026
## 3-Person Presentation Script (~2.5 minutes)

---

### PERSON 1 — THE PROBLEM

**(Slide 1: Title)**

**P1:** Hi, we're Aarav, Abhiram, and Aditya, and this is TheraTrac — a web app that helps stroke recovery patients regain hand motor control through real-time camera tracking.

**(Slide 2: Target Audience)**

**P1:** Around one million people in the United States have a stroke every year. Eighty percent of them lose motor control in their arms and hands. That means they can't grip, pinch, or button their own shirt. Recovery requires doing the same repetitive hand exercises over and over — but physical therapy is expensive, and most patients can't afford daily sessions.

**(Slide 3: The Problem / Inspiration)**

**P1:** Our inspiration is personal. One of our team members' grandpas had a stroke three years ago. Because of limited healthcare access in India, he never got the consistent rehabilitation he needed. The damage was permanent. TheraTrac is our answer to that — a free, accessible tool that turns any device with a camera into a personal therapy assistant.

---

### PERSON 2 — THE SOLUTION & HOW IT WORKS

**(Slide 4: How It Works)**

**P2:** TheraTrac works in six steps. You open it in any browser — no app download, no special hardware. You start a therapy session and your camera activates. Google's MediaPipe AI tracks twenty-one points on your hand in real time. The app calibrates to your specific hand size and working distance. Then it counts your reps automatically — you just open and close your hand. And every session is saved so you can see your progress over time.

**(Slide 5: App Features — Walkthrough)**

**P2:** Let me show you what it looks like. The therapy screen uses your webcam to draw a live skeleton overlay on your hand — green dots and lines tracking every finger joint. The rep counting is adaptive: the app learns your hand's range of motion during a five-second calibration, so it works for people with limited mobility. Once you complete ten reps with one hand, it switches to the other. When both hands are done, your session is saved.

And on the progress page, you can see your sessions plotted on a chart, filter by week or month, and even share your data as a CSV file with your doctor or family.

---

### PERSON 3 — THE TECH, CHALLENGES & FUTURE

**(Slide 6: Tech Stack)**

**P3:** We built TheraTrac using React and Vite for a fast, responsive web app. Google MediaPipe Vision handles the computer vision — it detects hand landmarks directly in the browser with no server needed. Tailwind CSS makes it look good on both phones and desktops. And Recharts powers the progress charts. Everything runs client-side, so there's no data collection, no accounts, no privacy concerns.

**(Slide 7: Biggest Challenge)**

**P3:** Our biggest challenge was getting MediaPipe to work reliably. Getting the hand tracker to recognize hands in different lighting conditions and at different distances wasn't straightforward. We solved it by building an adaptive calibration system — instead of using fixed thresholds, the app learns each user's hand size and working range during a five-second calibration period. That way it works for everyone, regardless of hand size or how far they sit from the camera.

The biggest thing we learned? It's one thing to build a demo that works on your machine. It's another to build something real that someone actually depends on. Planning and thinking about the end user before coding saved us from having to restart multiple times.

**(Slide 8: Version 2.0)**

**P3:** If we built TheraTrac 2.0, we'd add face tracking for additional exercise types, personalized exercise programs based on each patient's recovery stage, offline mode for areas with limited connectivity, and integration with physical therapists so doctors could monitor their patients' progress remotely.

**(Slide 9: Thank You)**

**P3:** Thank you. We're Aarav, Abhiram, and Aditya, and this is TheraTrac.

---

## Timing Guide

| Section | Speaker | Time |
|---------|---------|------|
| Problem + Inspiration | P1 | ~45 seconds |
| How It Works + Demo | P2 | ~60 seconds |
| Tech + Challenges + Future | P3 | ~60 seconds |
| **Total** | | **~2:45** |

## Tips

- Practice the handoff between speakers — keep it smooth, no pauses
- P2 should actually SHOW the app running during the demo section (switch to the live app on screen)
- Speak slowly — people tend to rush when nervous
- Each person should stand when they're speaking
- Point to the key stats on slides, don't just read them

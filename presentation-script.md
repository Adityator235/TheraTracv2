# TheraTrac — Congressional App Challenge Presentation Script
## 3-Person Demo Video (~3 minutes)

---

### PERSON 1 — THE PROBLEM (0:00 - 0:50)

**(Slide 1: Title)**

**P1:** Hi, we're Aarav, Abhiram, and Aditya. This is TheraTrac — a web app that helps stroke recovery patients regain hand motor control through real-time camera tracking.

**(Slide 2: The Problem)**

**P1:** Around one million people in the US have a stroke every year. Eighty percent of them lose motor control in their arms and hands. That means they can't grip, pinch, or button their own shirt. Recovery requires doing the same repetitive hand exercises over and over, every single day, for months. But physical therapy is expensive, and for many families, it's just not accessible.

Our inspiration is personal. One of our team members' grandpas had a stroke three years ago. Because of limited healthcare access in India, he never got the consistent rehabilitation he needed. The damage to his hands was permanent. And that's why we built TheraTrac.

---

### PERSON 2 — THE SOLUTION & DEMO (0:50 - 2:00)

**(Slide 3: Our Solution)**

**P2:** TheraTrac turns any device with a camera into a personal therapy assistant. No app download. No special hardware. No accounts or data collection. It's free, accessible, and everything runs privately in your browser.

**(Slide 4: How It Works)**

**P2:** Here's how it works. You open TheraTrac in any browser and start a therapy session. Your camera activates and Google's MediaPipe AI — that's Google's computer vision library — tracks twenty-one points on your hand in real time. The app does a five-second calibration to learn your hand size and working distance. Then you just open and close your hand. The app counts your reps automatically. And every session is saved so you can see your progress over time on a nice chart.

**(Slide 5: App Features — show the actual app running)**

**P2:** Let me show you the app. The therapy screen uses your webcam to draw a live green skeleton overlay on your hand — dots and lines tracking every finger joint. The rep counting is adaptive. The app calibrates to your specific range of motion, so it works even for people with limited mobility. Once you complete ten reps with one hand, it switches to the other. When both hands are done, your session is saved to local storage.

And on the progress page, you can see your sessions plotted on a chart, filter by week or month, and even share your data as a CSV file with your doctor or family.

---

### PERSON 3 — THE TECH, CHALLENGES & FUTURE (2:00 - 3:00)

**(Slide 6: Tech Stack)**

**P3:** We built TheraTrac using React and Vite for a fast, modern web experience. Google MediaPipe Vision handles the computer vision — it detects hand landmarks directly in the browser with zero server processing. Tailwind CSS makes it responsive on phones, tablets, and desktops. And Recharts powers the progress visualization. Everything runs client-side. No data leaves the user's device. No accounts. No privacy concerns.

**(Slide 7: Challenge & Takeaway)**

**P3:** Our biggest challenge was getting MediaPipe to work reliably across different lighting conditions and working distances. The hand tracker would sometimes lose track or misjudge distances. We solved this by building an adaptive calibration system that learns each user's unique hand size and working range. Instead of using fixed thresholds, the app adjusts to every user.

The biggest thing we learned? It's one thing to build a demo that works on your machine. It's another to build something real that someone actually depends on. Planning and thinking about the end user before jumping into code saved us from having to restart multiple times.

**(Slide 8: Version 2.0)**

**P3:** If we built TheraTrac 2.0, we'd add face tracking for additional exercise types, personalized exercise programs based on each patient's recovery stage, offline mode for areas with limited internet, and a doctor dashboard so therapists could monitor their patients' progress remotely.

**(Slide 9: Thank You)**

**P3:** Thank you. We're Aarav, Abhiram, and Aditya. This is TheraTrac.

---

## Timing Breakdown

| Section | Speaker | Time |
|---------|---------|------|
| Title + The Problem | P1 | ~0:50 |
| Solution + How It Works + Demo | P2 | ~1:10 |
| Tech + Challenge + Takeaway | P3 | ~0:50 |
| Version 2.0 + Thank You | P3 | ~0:10 |
| **Total** | | **~2:50-3:00** |

## Recording Tips

- P1 starts speaking immediately — no "um" at the beginning
- P2 should switch to showing the live app during the demo section (slide 5)
- P3 picks up right after P2 finishes the demo
- Practice the handoffs twice before recording
- If you go over 3 minutes, trim the Version 2.0 section
- If you're under 2:30, slow down your pacing
- Record in a quiet room with good lighting on your face
- The video must be set to "Public" on YouTube or Vimeo

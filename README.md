<div align="center">

# 🌊 Flow Field Lab

**A real-time interactive 2D vector field and particle simulation built from scratch with `p5.js`.**

![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![p5.js](https://img.shields.io/badge/p5.js-1.9.0-ED225D?style=for-the-badge&logo=p5.js&logoColor=white)
![Performance](https://img.shields.io/badge/Optimized-60%20FPS-10B981?style=for-the-badge)
![Computer Graphics](https://img.shields.io/badge/Course-Computer%20Graphics-2563EB?style=for-the-badge)

</div>

---

## 📖 Overview

**Flow Field Lab** is an interactive visual laboratory that divides a 2D canvas into a cellular grid of directional vectors and simulates hundreds of autonomous particles flowing through the field.

Designed for clarity, visual polish, and high frame rates, the project lets users switch between mathematical vector field generators, inspect the underlying vector grid in real time, and manipulate particles using multi-mode mouse forces.

---

## ✨ Key Features

- **🧭 Three Vector Field Modes:**
  - **Noise Mode:** Smooth, organic currents generated using 3D Perlin Noise (`noise(x, y, zOff)`).
  - **Spiral Mode:** Rotational vortex field calculated relative to the canvas center (`atan2 + π/2`).
  - **Wave Mode:** Symmetric trigonometric interference patterns (`sin` × `cos`).
- **🖱️ Triple Mouse Interaction:**
  - **Hover / Move:** Gentle radial repulsion around the cursor.
  - **Hold Left Click:** Gravitational attraction pulling particles toward the cursor.
  - **Hold Right Click:** Tangential **Swirl** force using perpendicular vectors `(-ny, nx)`.
- **🔍 Debug Vector Visualization:** Toggle the underlying grid vectors on or off at any time to inspect cell angles and directions.
- **🎛️ Live Glassmorphism Control Panel:** Adjust particle count (`150–1200`), flow speed, trail fade alpha, color palettes (`Ocean`, `Sunset`, `Purple`), pause/resume (`Space`), clear canvas (`C`), and export artwork as `PNG`.

---

## 🎮 Controls & Shortcuts

| Control / Key | Function |
| :--- | :--- |
| **Mouse Move** | Gentle particle deflection |
| **Left Click (Hold)** | Attract particles toward cursor |
| **Right Click (Hold)** | Create a swirling vortex around cursor |
| **`Space`** | Pause / Resume simulation |
| **`C`** | Clear canvas trails |
| **Save PNG Button** | Download current frame as an image |

---

## 🧮 Computer Graphics & Optimization Highlights

- **Grid-to-Array Spatial Mapping:** Maps continuous 2D particle coordinates `(x, y)` to a flat 1D vector angle array using `index = col + row * cols` in $O(1)$ lookup time.
- **Steering Force Kinematics:** Computes smooth acceleration via `steer = desiredVelocity - currentVelocity` with magnitude clamping (`maxSteer`) for natural inertia.
- **Squared Distance Optimization (`distSq`):** Avoids expensive square-root (`sqrt`) operations for particles outside the mouse interaction radius, maintaining smooth FPS even with `1,200` active particles.
- **Alpha-Blended Trails:** Uses semi-transparent frame overlays (`fill(13, 17, 23, trailAlpha)`) instead of full screen clears to produce smooth, fading motion trails.

---

## 🚀 How to Run Locally

1. Clone or download this repository:
   ```bash
   git clone https://github.com/your-username/flow-field-lab.git
   ```
2. Open the folder in **VS Code**.
3. Launch `index.html` with **Live Server** (or open `index.html` directly in your browser).

---

## 📁 Project Structure

```text
flow-field-lab/
├── index.html      # Minimal glassmorphism control panel, sliders, and styling
├── sketch.js       # Grid vector generator, Particle class, and mouse force physics
└── README.md       # Project documentation
```

---

<div align="center">
  <sub>Developed as a Computer Graphics portfolio project using p5.js.</sub>
</div>

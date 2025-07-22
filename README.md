# ✨ AirSpell: Interactive Air-Writing with React & TensorFlow.js

**AirSpell** is an interactive web application built with **React** and **TensorFlow.js**, enabling users—especially children—to practice spelling by drawing letters in the air with their fingertips. It combines physical movement with digital interaction, making learning playful, accessible, and engaging.

---

## Table of Contents

- [🎯 Overview](#-overview)  
- [✨ Key Features](#-key-features)  
- [🛠️ Tech Stack](#️-tech-stack)  
- [🚀 Installation & Setup](#-installation--setup)  
- [📁 Project Structure](#-project-structure)  
- [🎮 Usage](#-usage)  
- [🌱 Motivation & HCI Context](#-motivation--hci-context)  
- [🔮 Future Development](#-future-development)  
- [⚙️ Troubleshooting](#️-troubleshooting)  
- [🤝 Contributing](#-contributing)  
- [📜 License](#-license)  

---

## 🎯 Overview

AirSpell uses real-time AI-powered hand tracking via your webcam to recognize and visualize finger-drawn letters on an HTML5 canvas. It’s built with a modular and scalable **React** architecture, making the app maintainable and extendable—a perfect showcase project for demonstrating proficiency with modern frontend development and interactive systems.

---

## ✨ Key Features

- **Interactive Finger Tracking**: Uses your webcam and TensorFlow.js Handpose to follow your fingertip movements accurately.
- **Real-time Drawing**: Instantly reflects air-drawn letters and shapes on screen.
- **Mirrored Webcam View**: Provides intuitive visual feedback, allowing natural hand movements.
- **Undo/Redo and Canvas Controls**: Easy controls for correcting and managing drawings.
- **PNG Export**: Save drawings directly to your device.
- **Accessibility & Inclusion**: Designed with the potential to help children or users with motor control challenges practice spelling and motor skills.

---

## 🛠️ Tech Stack

- ⚛️ **React** (v18): Modular component structure for scalability and maintainability.
- 📚 **TensorFlow.js** (v2.8.5) and **Handpose model**: AI for real-time fingertip detection.
- 🖼️ **HTML5 Canvas**: Renders user drawings.
- 🎥 **MediaDevices API**: Webcam video feed integration.
- ✨ **JavaScript (ES6+) & CSS**: Modern frontend development.

---

## 🚀 Installation & Setup

Clone and set up AirSpell locally:

```bash
git clone https://github.com/your-username/airspell-react.git
cd airspell-react
npm install
```

Download Handpose model assets:

```bash
mkdir -p public/handpose_model
curl -L https://storage.googleapis.com/tfjs-models/handpose/handpose_model-0.0.4/model.json \
  -o public/handpose_model/model.json

curl -L https://storage.googleapis.com/tfjs-models/handpose/handpose_model-0.0.4/group1-shard1of1.bin \
  -o public/handpose_model/group1-shard1of1.bin
```

Run the development server:

```bash
npm start
```

Open `http://localhost:3000` to use AirSpell.

---

## 📁 Project Structure

```
airspell-react/
├── public/
│   ├── index.html
│   ├── favicon.ico
│   └── handpose_model/
│       ├── model.json
│       └── group1-shard1of1.bin
├── src/
│   ├── components/
│   │   ├── CanvasDrawer.jsx
│   │   ├── Controls.jsx
│   │   ├── Feedback.jsx
│   │   └── HandTracker.jsx
│   ├── hooks/
│   │   └── useHandpose.js
│   ├── utils/
│   │   └── smoothing.js
│   ├── App.jsx
│   ├── index.jsx
│   └── styles.css
├── .gitignore
├── package.json
└── README.md
```

---

## 🎮 Usage

- **Start Tracking**: Activate webcam tracking.
- **Toggle Draw Mode**: Start/stop drawing mode (doesn't erase existing drawings).
- **Undo / Redo**: Manage strokes and correct mistakes.
- **Clear Canvas**: Clear all drawings.
- **Export as PNG**: Save your masterpiece locally.

---

## 🌱 Motivation & HCI Context

AirSpell was developed as an interactive learning aid for children to practice spelling in a playful way, combining cognitive skills with physical interaction. By allowing air-drawn letters to be visualized digitally, it promotes kinesthetic learning—a principle well-supported in HCI research.

Moreover, AirSpell holds potential for accessibility, assisting users with motor challenges in practicing and improving motor coordination and control through engaging, playful interactions.

---

## 🔮 Future Development

Next steps involve deepening interactivity and learning potential by:

- 🚀 Integrating Machine Learning pipelines for letter and word recognition.
- 📈 Adding predictive models to interpret and evaluate the drawn content.
- 🎖️ Implementing scoring and reward systems to provide motivation and structured learning paths.
- 🎯 Introducing gamification elements, allowing users to level up and unlock achievements as they practice spelling.

---

## ⚙️ Troubleshooting

- **Model loading errors**: Verify model files exist at `public/handpose_model/`.
- **Webcam issues**: Ensure browser permissions are enabled for webcam access.
- **Shader compilation errors**: Try clearing browser cache or switching to a CPU backend in TensorFlow.js if WebGL issues persist.

---

## 🤝 Contributing

We welcome contributions to enhance AirSpell! To contribute:

1. Fork this repository
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Commit your changes: `git commit -m 'Implement my feature'`
4. Push to branch: `git push origin feat/my-feature`
5. Open a Pull Request

---

## 📜 License

Distributed under the MIT License. Feel free to use, adapt, and extend this project.

Happy Air-Writing! 🎨✨
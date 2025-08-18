# Link Vision (链路视界)

[中文 (Chinese)](README.md) | [English](README-EN.md)

## Project Overview

Link Vision is an educational visualization tool for the Data Link Layer, built on the Three.js tech stack. It uses vivid 3D animations to help users understand core concepts of the data link layer.

## Core Features

### 1. Frame Encapsulation and Transmission Visualization
- Packet generation: show a 3D model of the packet from the upper layer
- Encapsulate into a frame: animate adding frame header and trailer
- Key info highlighting: emphasize fields like MAC addresses and FCS
- Transmission simulation: animate a complete frame traveling through a virtual channel

### 2. Error Control (CRC) Interactive Simulation
- Normal flow: demonstrate a correct CRC verification process
- Interactive error injection: allow users to inject errors during transmission
- Error detection: show the handling when CRC verification fails
- Frame discard: visualize discarding erroneous frames

## Tech Stack

- Frontend: TypeScript + Vite
- 3D Library: Three.js
- Styling: CSS3 with CSS Variables
- Build Tool: Vite
- Package Manager: pnpm

## Project Structure

```
src/
├── animations/           # Animation controllers
│   └── AnimationController.ts
├── core/                 # Core components
│   ├── SceneManager.ts   # 3D scene management
│   └── LinkVisionApp.ts  # Main application
├── models/               # Data models
│   └── DataModels.ts     # Interfaces
├── ui/                   # UI layer
│   └── UIController.ts   # UI controller
├── main.ts               # App entry
└── style.css             # Styles
```

## Usage

### Basic Operations

1. Start Encapsulation: click "Start Encapsulation" to begin the frame encapsulation demo
2. Inject Error: during transmission, click "Inject Error" to simulate bit errors
3. Reset Scene: click "Reset" to restart the demo

### Demo Flow

1. Packet creation → show a packet from the network layer
2. Add frame header → animate header encapsulation
3. Add frame trailer → animate trailer encapsulation
4. Form complete frame → merge into a complete data frame
5. Transmission → frame travels through the channel
6. CRC verification → verification at the receiver
7. Result handling → accept or discard on error

## Development Guide

### Requirements

- Node.js >= 16.0.0
- pnpm >= 8.0.0
- Modern browser (WebGL support)

### Install Dependencies

```bash
pnpm install
```

### Start Dev Server

```bash
pnpm dev
```

### Build for Production

```bash
pnpm build
```

### Preview Production Build

```bash
pnpm preview
```

## Key Components

### SceneManager
Manages Three.js scene, renderer, camera, and basic 3D objects.

### AnimationController
Controls all animations and state transitions, including encapsulation, transmission, and verification.

### UIController
Handles user interface interactions, including button states, status display, and notifications.

### LinkVisionApp
The main application class that integrates all components and exposes a unified interface.

## Educational Value

This project helps learners:

1. Understand encapsulation: see how data is formed into frames
2. Master transmission mechanism: observe how frames traverse the channel
3. Learn error control: experience how CRC works
4. Recognize the protocol stack: understand the role of the data link layer

## Browser Compatibility

- Chrome 80+
- Firefox 75+
- Safari 13.1+
- Edge 80+

## License

MIT License

## Contributing

Issues and Pull Requests are welcome!

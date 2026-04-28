# ThreatLens 🔍

> Malware binary visualization and classification — upload any binary file, watch it converted to a grayscale image, and get classified against 25 malware families using a fine-tuned ResNet50 model.

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat&logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)
![Django](https://img.shields.io/badge/Django-REST-092E20?style=flat&logo=django&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat&logo=nodedotjs&logoColor=white)
![ONNX](https://img.shields.io/badge/ONNX-Runtime-005CED?style=flat)
![Model Accuracy](https://img.shields.io/badge/Model%20Accuracy-76.4%25-red?style=flat)

---

## Screenshots

| Login | Scanner | Dashboard |
|-------|---------|-----------|
| *(terminal boot screenshot)* | *(threat detected screenshot)* | *(threat dashboard screenshot)* |

---

## Overview

ThreatLens implements the **byte-to-image malware visualization technique** (Nataraj et al., 2011) in a full-stack web application. Binary files are read as raw bytes, reshaped into a 2D pixel array, and classified by a ResNet50 model trained on the Malimg dataset across 25 malware families.

The project demonstrates that malware classification is fundamentally a computer vision problem — different malware families produce visually distinct patterns when their bytes are rendered as images. ThreatLens exposes this entire pipeline through a professional security operations dashboard.

---

## How It Works

```
Binary File (.exe / .dll / .bin / .pdf / any)
         │
         ▼
  Read raw bytes as uint8 array
         │
         ▼
  Reshape into square 2D array
  (nearest square root of byte count)
         │
         ▼
  Convert to PIL Image → resize to 224×224
  Convert to 3-channel RGB
  Normalize to float32 / 255.0
         │
         ▼
  ResNet50 ONNX Inference
         │
         ▼
  Classification result + confidence scores
  across 25 malware families
```

Different malware families produce visually distinct patterns — Allaple worms look like structured noise, Lolyda trojans show repeating segment blocks, Yuner bots create striped gradient patterns.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        Browser                          │
│         React + Vite + Tailwind CSS                     │
│    Dark terminal aesthetic (localhost:5174)              │
│    Sidebar nav: [S] Scanner [H] History [D] Dashboard   │
└─────────────────────┬───────────────────────────────────┘
                      │  REST API calls (axios + JWT)
┌─────────────────────▼───────────────────────────────────┐
│               Node.js API Gateway                       │
│           Express.js (localhost:4000)                   │
│   • JWT authentication & token signing                  │
│   • Multer file upload (any file type, 10MB max)        │
│   • Request proxying to Django ML Engine                │
└─────────────────────┬───────────────────────────────────┘
                      │  HTTP (multipart/form-data)
┌─────────────────────▼───────────────────────────────────┐
│              Django ML Engine                           │
│       Django REST Framework (localhost:8001)            │
│   • User registration & login                           │
│   • Byte-to-image preprocessing pipeline                │
│   • ResNet50 ONNX inference                             │
│   • Scan storage & history via Django ORM               │
│   • Dashboard statistics endpoint                       │
│   • SQLite database                                     │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│           ResNet50 ONNX Model (~90 MB)                  │
│   Trained on Malimg — 76.4% validation accuracy         │
│   25 malware families, 9,010 training images            │
└─────────────────────────────────────────────────────────┘
```

---

## Features

- **User Authentication** — JWT-based register/login with protected routes
- **Binary File Upload** — Drag-and-drop any file type (.exe, .dll, .bin, .pdf, etc.)
- **Byte-to-Image Conversion** — Raw bytes → grayscale image → ResNet50 classification
- **25-Family Classification** — Real-time inference across all Malimg malware families
- **Threat Detection Banner** — THREAT DETECTED / CLEAN status with confidence score
- **Probability Distribution** — Top 10 family probabilities as bar chart
- **Scan Log** — Terminal-style scan history with timestamps and threat badges
- **Threat Dashboard** — Statistics: total scans, detection rate, top families, recent activity
- **System Status Panel** — AI engine status, model version, families known
- **Dark Terminal UI** — Professional security operations center aesthetic

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, Tailwind CSS, Axios, React Router v6 |
| Fonts | Orbitron (headers), Share Tech Mono (body) |
| API Gateway | Node.js, Express.js, Multer, JWT (jsonwebtoken), bcryptjs |
| ML Backend | Python 3.10+, Django 4, Django REST Framework, ONNX Runtime |
| Database | SQLite (via Django ORM) |
| AI Model | ResNet50 (ImageNet pretrained → fine-tuned), ONNX Runtime |
| Dataset | Malimg (9,010 binary images, 25 malware families) |

---

## AI Model

### Architecture

ResNet50 with a custom classification head, fine-tuned on the Malimg dataset.

### Training Approach

**Phase 1 — Head Training (frozen base)**
- Trained custom GlobalAveragePooling → Dense(256, relu) → Dropout(0.3) → Softmax(25) head
- Val accuracy: **66.1%**

**Phase 2 — Fine-tuning (top 50 layers unfrozen)**
- Learning rate: 1e-5
- Val accuracy: **76.4%** (final)

### Model Details

| Property | Value |
|----------|-------|
| Base architecture | ResNet50 (ImageNet weights) |
| Dataset | Malimg |
| Training images | 8,404 (train) + 935 (val) |
| Classes | 25 malware families |
| Input size | 224 × 224 × 3 (RGB from grayscale) |
| Export format | ONNX |
| Final val accuracy | **76.4%** |
| Runtime | ONNX Runtime (no TensorFlow at inference) |

### Malware Families (25 classes)

| Family | Family | Family | Family | Family |
|--------|--------|--------|--------|--------|
| Adialer.C | Agent.FYI | Allaple.A | Allaple.L | Alueron.gen!J |
| Autorun.K | C2LOP.P | C2LOP.gen!g | Dialplatform.B | Dontovo.A |
| Fakerean | Instantaccess | Lolyda.AA1 | Lolyda.AA2 | Lolyda.AA3 |
| Lolyda.AT | Malex.gen!J | Obfuscator.AD | Rbot!gen | Skintrim.N |
| Swizzor.gen!E | Swizzor.gen!I | VB.AT | Wintrim.BX | Yuner.A |

---

## Project Structure

```
ThreatLens/
├── client/                          # React + Vite + Tailwind
│   ├── src/
│   │   ├── api/axios.js             # Axios instance with JWT interceptor
│   │   ├── context/AuthContext.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx           # Dark header with [THREATLENS] logo
│   │   │   ├── Sidebar.jsx          # Fixed left nav: [S] [H] [D]
│   │   │   └── ProtectedRoute.jsx
│   │   └── pages/
│   │       ├── Login.jsx            # Terminal boot sequence + auth form
│   │       ├── Register.jsx
│   │       ├── Scanner.jsx          # Two-column: upload left, results right
│   │       ├── History.jsx          # Terminal-style scan log
│   │       └── Dashboard.jsx        # Stats, top families, recent activity
│   └── package.json
│
├── api-gateway/                     # Express.js API Gateway
│   ├── middleware/auth.js           # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js                  # /api/auth/register + /login
│   │   └── scanner.js               # /api/scan + /api/scans + /api/dashboard
│   ├── server.js
│   └── .env
│
└── ml-engine/                       # Django ML Engine
    ├── scanner/
    │   ├── ai/
    │   │   ├── model.py             # ONNX session loader
    │   │   ├── inference.py         # Byte-to-image + predict pipeline
    │   │   ├── threatlens_model.onnx
    │   │   └── threatlens_class_indices.json
    │   ├── models.py                # UserProfile, Scan ORM models
    │   ├── serializers.py
    │   ├── views.py                 # Register, Login, Scan, History, Dashboard
    │   └── urls.py
    ├── requirements.txt
    └── manage.py
```

---

## Setup & Installation

### Prerequisites

- Node.js 18+
- Python 3.10+
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/AdeelAsghar11/threatlens.git
cd threatlens
```

### 2. Start the Django ML Engine (Terminal 1)

```bash
cd ml-engine
python -m venv venv

# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8001
```

> **Expected:** `Starting development server at http://127.0.0.1:8001/`  
> Also look for: `ThreatLens ONNX model loaded`

> **Note:** The ONNX model file (`threatlens_model.onnx`) and `threatlens_class_indices.json` must be placed inside `ml-engine/scanner/ai/`. If you re-train the model, export it to ONNX and copy it there.

### 3. Start the Node.js API Gateway (Terminal 2)

```bash
cd api-gateway
npm install
node server.js
```

> **Expected:** `ThreatLens API Gateway running on port 4000`

### 4. Start the React Frontend (Terminal 3)

```bash
cd client
npm install
npm run dev
```

> **Expected:** `Local: http://localhost:5174/`

### 5. Open the App

Navigate to [http://localhost:5174](http://localhost:5174), register an account, and start scanning files.

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | None | Register new user |
| POST | `/api/auth/login` | None | Login, returns JWT |
| POST | `/api/scan` | Bearer JWT | Upload file, get malware classification |
| GET | `/api/scans` | Bearer JWT | Fetch user's scan history |
| GET | `/api/dashboard` | Bearer JWT | Fetch threat statistics |

---

## Database Models

### UserProfile

| Field | Type |
|-------|------|
| `user` | OneToOne → Django User |
| `created_at` | DateTimeField |

### Scan

| Field | Type |
|-------|------|
| `user` | ForeignKey → User |
| `file_name` | CharField |
| `file_size` | IntegerField (bytes) |
| `malware_class` | CharField |
| `confidence` | FloatField |
| `is_malicious` | BooleanField |
| `visualization_path` | CharField |
| `created_at` | DateTimeField (auto) |

---

## Research Background

The byte-to-image visualization technique was introduced by Nataraj et al. (2011) in *Malware Images: Visualization and Automatic Classification*. The key insight is that different malware families share structural similarities in their binary representations that become visually apparent when rendered as images — making malware classification a solvable computer vision problem.

ThreatLens implements this technique end-to-end in a deployable web application.

---

## ⚠️ Disclaimer

This application is for **educational and research purposes only**. It is not intended for use in production security environments and should not be used as a substitute for professional malware analysis tools. Never upload sensitive or unknown files to untrusted systems.
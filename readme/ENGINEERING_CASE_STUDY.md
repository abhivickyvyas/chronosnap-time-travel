# Engineering Case Study: ChronoSnap

## 1. Executive Summary

ChronoSnap is a client-side Single Page Application (SPA) designed to demonstrate the multimodal capabilities of the Gemini 2.5 Flash Image model. The core engineering challenge lies in seamlessly integrating hardware capabilities (camera) with high-latency AI services while maintaining a fluid user experience.

## 2. High-Level Design (HLD)

The system follows a lightweight **Client-Server-AI** architecture, though strictly speaking, it is a **Client-AI** architecture as it communicates directly with the Google GenAI API from the browser (serverless context).

### System Context

```mermaid
graph LR
    User[User] -- "Interacts (UI/Camera)" --> WebApp[ChronoSnap Web App]
    WebApp -- "Image + Prompt" --> GeminiAPI[Google Gemini API]
    GeminiAPI -- "Generated Image" --> WebApp
```

### Core Modules

1.  **UI Layer**: Handles routing (via state), rendering, and user input.
2.  **Hardware Layer**: Abstraction over `navigator.mediaDevices` for camera access.
3.  **Service Layer**: Singleton-like service module wrapping the `@google/genai` SDK.
4.  **State Management**: React `useState` for managing flow (Landing -> Capture -> Result).

## 3. Architecture & Data Flow

### Architecture Diagram

```mermaid
graph TD
    subgraph "Client Side (Browser)"
        UI[React Components]
        State[App State (Era, Images)]
        CameraService[Camera Component]
        GenAIService[Gemini Service]
    end

    subgraph "External Cloud"
        Gemini[Gemini 2.5 Flash Image Model]
    end

    UI --> State
    UI --> CameraService
    CameraService --> State
    State --> GenAIService
    GenAIService -- "HTTPS / REST" --> Gemini
```

### Application Flow

1.  **Initialization**: App loads, checks for API Key.
2.  **Input Acquisition**:
    *   User grants Camera permission.
    *   Video stream is rendered to a `<video>` element.
    *   On capture, the current video frame is drawn to an off-screen `<canvas>` and converted to a Base64 JPEG string.
3.  **Configuration**: User selects an `Era` object containing specific prompt modifiers.
4.  **Transformation**:
    *   The `generateTimeTravelImage` service is called with the Base64 image and the constructed prompt.
    *   The request uses the `gemini-2.5-flash-image` model.
5.  **Output**: The API returns a generated image which is rendered in the Result view.

## 4. Low-Level Design (LLD)

### Component Structure

*   `App.tsx`: The main controller. It manages the `AppStep` state machine.
*   `components/Camera.tsx`:
    *   **Responsibility**: Stream management, device switching (front/back), image capture.
    *   **Key Logic**: Uses `canvas.scale(-1, 1)` to mirror the front camera for a natural user experience, but captures the raw frame.
*   `services/gemini.ts`:
    *   **Responsibility**: API communication.
    *   **Method**: `generateTimeTravelImage(base64, prompt)`
    *   **Logic**: Strips Data URI headers before sending to the SDK. Parses the complex `GenerateContentResponse` to find the image part.

### Data Models

**Era Interface**
```typescript
interface Era {
  id: string;
  name: string;
  description: string;
  promptModifier: string; // The core "system instruction" for the style
  icon: string;
}
```

**State Machine**
```typescript
enum AppStep {
  LANDING,
  CAPTURE,
  SELECT_ERA,
  PROCESSING,
  RESULT
}
```

## 5. Sequence Diagram: Image Generation

```mermaid
sequenceDiagram
    participant U as User
    participant App as App Component
    participant Cam as Camera Component
    participant Svc as Gemini Service
    participant API as Google GenAI

    U->>App: Clicks "Start"
    App->>Cam: Mounts & Requests Stream
    Cam-->>U: Shows Video Feed
    U->>Cam: Clicks Capture
    Cam->>App: Returns Base64 Image
    U->>App: Selects "Wild West" Era
    App->>Svc: generateTimeTravelImage(img, "Transform to cowboy...")
    activate Svc
    Svc->>API: POST models/gemini-2.5-flash-image:generateContent
    activate API
    note right of API: Processes Image + Text
    API-->>Svc: Response (Generated Image Data)
    deactivate API
    Svc-->>App: Returns Data URL
    deactivate Svc
    App->>U: Displays Result
```

## 6. Technical Challenges & Solutions

### A. Prompt Engineering for Consistency
*   **Challenge**: The model might change facial features too drastically or generate a cartoon when a photo is desired.
*   **Solution**: We inject specific keywords into every prompt: *"Keep facial features recognizable"*, *"Photorealistic"*, and *"Highly detailed"*. The `Era` object structure ensures these modifiers are applied consistently.

### B. Camera Mirroring
*   **Challenge**: Users expect a "mirror" effect when using a front-facing camera, but the raw video stream is not mirrored.
*   **Solution**: CSS transform `scale-x-[-1]` is applied to the video preview. However, for the capture, we must manually transform the canvas context before drawing the image to match what the user sees.

### C. Large Payload Handling
*   **Challenge**: Sending high-resolution images as Base64 can be heavy.
*   **Solution**: The camera capture logic draws to a canvas sized to the video stream, then exports as JPEG with 0.9 quality to optimize payload size without visible quality loss for the AI model.

## 7. Future Improvements

1.  **Face Embeddings**: Use face detection to crop and center the face before sending to Gemini for better likeness preservation.
2.  **History API**: Use `localStorage` to persist the timeline of generated images.
3.  **Share Functionality**: Utilize the Web Share API to allow native sharing on mobile devices.

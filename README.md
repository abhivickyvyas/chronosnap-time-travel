# ChronoSnap: AI Time Travel Photo Booth

ChronoSnap is a React-based web application that uses Google's Gemini 2.5 Flash Image model to transport users through time. By capturing a selfie and selecting a historical era, the app generates a photorealistic transformation of the user in that specific time period.

## Features

-   **📸 Live Camera Capture**: Integrated camera interface with front/back camera support and mirroring logic.
-   **🎨 AI Image Transformation**: Uses `gemini-2.5-flash-image` to re-imagine photos in various historical styles (Roaring 20s, Vikings, Cyberpunk, etc.).
-   **🪄 Magic Edit**: Natural language interface to refine and edit generated images using the same model.
-   **⚡ Real-time Feedback**: Responsive UI with loading states and error handling.
-   **📱 Responsive Design**: Optimized for both mobile and desktop experiences using Tailwind CSS.

## Tech Stack

-   **Frontend**: React 19, TypeScript
-   **Styling**: Tailwind CSS
-   **AI Integration**: Google GenAI SDK (`@google/genai`)
-   **Icons**: Lucide React
-   **Build Tooling**: (Assumed Vite/Webpack infrastructure provided by environment)

## Setup

1.  Clone the repository.
2.  Ensure you have a valid Google Gemini API Key.
3.  The application expects the API key to be available in `process.env.API_KEY`.
4.  Install dependencies (if running locally outside the web container):
    ```bash
    npm install
    ```
5.  Run the application.

## Usage

1.  **Landing**: Click "Start Time Travel".
2.  **Capture**: Allow camera permissions and take a selfie, or upload an existing photo.
3.  **Select Destination**: Choose a preset era (e.g., Wild West, Feudal Japan) or type a custom text prompt.
4.  **Processing**: Wait for Gemini to transform your image.
5.  **Result**: View your time-traveled self. Use "Magic Edit" to make specific changes or download the result.

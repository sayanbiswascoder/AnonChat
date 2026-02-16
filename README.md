# AnonChat

A modern, real-time random chat application built with Node.js and Socket.io. Connect with strangers instantly in a sleek, glassmorphism-styled interface.

## Features

- **Real-time Messaging**: Instant text communication with low latency.
- **Random Matching**: Automatically pairs you with an available stranger.
- **Modern UI**: Dark mode design with glassmorphism elements and smooth animations.
- **Typing Indicators**: See when your partner is typing.
- **Skip / Next**: Easily disconnect and find a new partner with one click.
- **Online Count**: Live counter of currently connected users.
- **Responsive**: Works seamlessly on desktop and mobile.

## Tech Stack

- **Frontend**: HTML5, CSS3 (translucent glass effect), Vanilla JavaScript
- **Backend**: Node.js
- **Real-time Engine**: Socket.io

## Installation & Run

1.  **Clone or Download** the repository.
2.  **Install Dependencies** (if not already installed):
    ```bash
    npm install
    # or
    yarn install
    ```
3.  **Start the Server**:
    ```bash
    node server/main.js
    ```
4.  **Open the App**:
    Open `index.html` in your web browser (or `http://localhost:8000` if you serve the static files, though opening the file directly works too as the server handles cross-origin requests).

## Project Structure

- `server/main.js`: Main Node.js server handling Socket.io connections and matchmaking logic.
- `js/client.js`: Frontend logic for socket events, UI updates, and user interactions.
- `css/style.css`: All styling, including the dark theme and animations.
- `index.html`: Main entry point for the application.

## Usage

- **Start Chatting**: The app attempts to match you immediately upon load.
- **New Partner**: Click the "New Partner" button to disconnect from the current user and search for a new one.
- **Typing**: Begin typing in the input box to show the typing indicator to your partner.

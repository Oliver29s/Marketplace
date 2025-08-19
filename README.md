# Marketplace App - Production Setup

This guide explains how to set up and run the Marketplace application in a production environment without Docker.

## Prerequisites

*   **Node.js and npm:** Required for the frontend.
*   **Python 3:** Required for the backend.
*   **MySQL:** A running MySQL server instance.

## 1. Database Setup

1.  **Create a MySQL database:**
    *   Create a new database named `marketplace_db`.
    *   Create a user with privileges to access this database.

2.  **Configure the backend:**
    *   Navigate to the `backend` directory.
    *   Create a file named `.env` by copying the `.env.example` file.
    *   Edit the `.env` file with your MySQL database credentials:

    ```
    DB_HOST=your_mysql_host (e.g., localhost)
    DB_USER=your_mysql_user
    DB_PASS=your_mysql_password
    JWT_SECRET=generate_a_strong_secret_key
    # Add Cloudinary credentials if you use it
    CLOUDINARY_CLOUD_NAME=
    CLOUDINARY_API_KEY=
    CLOUDINARY_API_SECRET=
    ```

## 2. Backend Setup (Python/FastAPI)

1.  **Navigate to the backend directory:**
    ```bash
    cd backend
    ```

2.  **Create a virtual environment (recommended):**
    ```bash
    python -m venv venv
    source venv/bin/activate  # On Windows, use `venv\Scripts\activate`
    ```

3.  **Install dependencies:**
    ```bash
    pip install -r requirements.txt
    ```

4.  **Run the database schema script:**
    *   Make sure your database is running and the `.env` file is correctly configured.
    *   You will need a Python script to execute the `schema.sql` file. You can use a tool like `mysql-connector-python` to create a simple script to do this.

5.  **Start the backend server:**
    ```bash
    uvicorn app.main:app --host 0.0.0.0 --port 8000
    ```
    The backend will be running at `http://localhost:8000`.

## 3. Frontend Setup (React/Vite)

1.  **Navigate to the frontend directory:**
    ```bash
    cd frontend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Build for production:**
    ```bash
    npm run build
    ```
    This will create a `dist` folder with the optimized static files.

4.  **Serve the frontend:**
    *   You can use a simple static file server like `serve` to run the frontend.
    *   Install `serve`:
        ```bash
        npm install -g serve
        ```
    *   Serve the `dist` folder:
        ```bash
        serve -s dist
        ```
    The frontend will be running at `http://localhost:3000` (or another port if 3000 is busy).

## 4. Final Steps

*   Make sure your backend server is running before you start the frontend.
*   The frontend is configured to connect to the backend at `http://localhost:8000`. If you are running the backend on a different URL, you will need to update the `API_BASE_URL` in `frontend/src/services/api.js` and rebuild the frontend.
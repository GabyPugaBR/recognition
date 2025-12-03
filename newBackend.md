Love this. You basically want a mini version of your PRNS project, but as your own full-stack app. 💪

Given where you are **right now** (folder with `frontend/`, `backend/`, `README.md`) the next *small* but real step is:

> ✅ **Initialize the backend as a Node + Express API and get one route working.**

We can’t do supervisor-only forms + DB yet without at least a skeleton API.

---

## 1. Quick mental model for later (so we build in the right direction)

We’ll keep this in mind as we code:

* **Employees table**

  * `id`, `name`, `email`, `role` (`employee`, `supervisor`, `manager`), `team_id`
* **Teams table**

  * `id`, `name`
* **PerformanceObservations table**

  * `id`, `employee_id` (staff observed), `supervisor_id`, `team_id`, `type` (`growth_opportunity` / `growth_achievement`), `date`, `location`, `notes`

Today we’re just putting the **plumbing** in place (API), DB comes next.

---

## 2. Initialize the backend project

In your terminal:

```bash
cd /Users/gaby/recognition/backend

# Initialize Node project
npm init -y

# Install dependencies
npm install express cors dotenv
```

This creates a `package.json` and installs:

* `express` – web framework
* `cors` – to let your frontend talk to the backend
* `dotenv` – to load config like `PORT` from a `.env` file later

---

## 3. Create a simple Express server

In `backend/`, create a file called `server.js`:

```js
// backend/server.js
const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());            // allow frontend to talk to this API
app.use(express.json());    // parse JSON bodies

// Simple health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'project-recognition-backend',
    timestamp: new Date().toISOString(),
  });
});

// Temporary in-memory data (we'll replace with a real DB later)
const observations = [];

// Example route to create a performance observation (MVP stub)
app.post('/api/observations', (req, res) => {
  const { employeeId, supervisorId, teamId, type, notes } = req.body;

  // Minimal validation for now
  if (!employeeId || !supervisorId || !type) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const newObservation = {
    id: observations.length + 1,
    employeeId,
    supervisorId,
    teamId: teamId || null,
    type,          // 'growth_opportunity' | 'growth_achievement'
    notes: notes || '',
    createdAt: new Date().toISOString(),
  };

  observations.push(newObservation);

  res.status(201).json(newObservation);
});

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Project Recognition backend listening on port ${PORT}`);
});
```

> This is **not** the final logic, just a stub so we can:
>
> * Test the backend runs
> * Later plug in a real database instead of the `observations` array

---

## 4. Add an npm script to start the server

In `backend/package.json`, under `"scripts"`, add this:

```json
"scripts": {
  "start": "node server.js"
}
```

So the `scripts` section looks something like:

```json
"scripts": {
  "start": "node server.js",
  "test": "echo \"Error: no test specified\" && exit 1"
}
```

---

## 5. Run and test the backend

From inside `backend/`:

```bash
npm start
```

You should see:

```text
Project Recognition backend listening on port 4000
```

Then in your browser, go to:

```
http://localhost:4000/api/health
```

You should get JSON like:

```json
{
  "status": "ok",
  "service": "project-recognition-backend",
  "timestamp": "2025-..."
}
```

🎉 That means your backend skeleton is alive.

---

## 6. Tiny optional bonus: hook frontend to the health route

If you want a quick win, we can make your bare-bones `frontend/index.html` show “Backend is online ✅” by doing a `fetch` to `/api/health`. That’ll prove the front and back can talk, which we’ll need for the supervisor form.

If you like that, next step can be:

> “For Project Recognition, help me make the frontend call `/api/health` and display the status.”

---

## What we’ll do after this

Once the API skeleton is solid, the next small steps will be:

1. **Pick a real database** (cheap/free: probably Supabase/Postgres).
2. Define and create the tables for:

   * Employees
   * Teams
   * Observations
3. Replace the in-memory `observations` array with real DB queries.
4. Build the **supervisor questionnaire form** on the frontend to submit to `/api/observations`.

For now, run through the backend steps above.
When your `/api/health` works, tell me “health route works,” and we’ll move on to the next piece for Project Recognition. 💚


Perfect — this will be an easy and satisfying win. 🎉
We’ll update your **frontend** so it calls your backend’s `/api/health` route and displays the result on the page.

This confirms your frontend + backend are connected, which is the foundation for your performance submission form later.

---

# ✅ Step 6 — Connect frontend to backend `/api/health`

Open your **`frontend/index.html`** and add a small script that:

* Calls `http://localhost:4000/api/health`
* Shows the backend status on the page

Here is the updated **index.html** with a clean status section added at the bottom:

---

## 🔧 Updated `frontend/index.html` (minimal changes)

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Project Recognition</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      background: #0b1727;
      color: #f5f5f5;
      padding: 24px;
      text-align: center;
    }
    h1 {
      font-size: clamp(28px, 5vw, 40px);
      margin-bottom: 12px;
    }
    p {
      max-width: 480px;
      margin-bottom: 24px;
      line-height: 1.5;
      opacity: 0.9;
    }
    footer {
      position: fixed;
      bottom: 12px;
      font-size: 12px;
      opacity: 0.7;
    }
    .status {
      margin-top: 30px;
      font-size: 14px;
      padding: 10px 16px;
      border-radius: 8px;
      background: rgba(255,255,255,0.1);
    }
  </style>
</head>

<body>
  <h1>Project Recognition</h1>
  <p>Recognition made simple.</p>

  <div class="status" id="statusBox">Checking backend status...</div>

  <footer>v0.0.1 – MVP in progress</footer>

<script>
  async function checkBackend() {
    const statusBox = document.getElementById('statusBox');

    try {
      const response = await fetch('http://localhost:4000/api/health');
      const data = await response.json();

      statusBox.textContent = `Backend OK ✓ — ${data.service}`;
      statusBox.style.background = 'rgba(0, 255, 0, 0.15)';
    } catch (err) {
      statusBox.textContent = 'Backend Offline ✗';
      statusBox.style.background = 'rgba(255, 0, 0, 0.2)';
    }
  }

  checkBackend();
</script>

</body>
</html>
```

---

# 🚀 Test it

### 1️⃣ Start your backend

In a separate terminal:

```bash
cd recognition/backend
npm start
```

### 2️⃣ Open your frontend

You can double-click the HTML file or use VS Code Live Server.

### 3️⃣ You should see:

**“Backend OK ✓ — project-recognition-backend”**
or
**“Backend Offline ✗”** if the backend isn’t running.

---

# 🎉 If you see the green “Backend OK ✓”…

You now officially have a **talking frontend + backend**, which is the foundation of a real full-stack app.

Next step will be:

👉 **Set up the actual database for employees, teams, and observations**
(we’ll probably use Supabase PostgreSQL — free, perfect for this app).

Just tell me:

**“Backend health check works — what’s next?”**

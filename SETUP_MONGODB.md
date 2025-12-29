# IMPORTANT: MongoDB Atlas Setup Required

Before running the backend server, you need to configure your MongoDB Atlas connection.

## Steps to Configure MongoDB Atlas:

1. **Create a MongoDB Atlas Account** (if you don't have one)
   - Go to https://www.mongodb.com/cloud/atlas
   - Sign up for a free account

2. **Create a Cluster**
   - Click "Build a Database"
   - Choose the FREE tier
   - Select your preferred cloud provider and region
   - Click "Create Cluster"

3. **Create Database User**
   - Go to "Database Access" in the left sidebar
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Set a username and password (remember these!)
   - Grant "Read and write to any database" privileges
   - Click "Add User"

4. **Whitelist Your IP Address**
   - Go to "Network Access" in the left sidebar
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
   - Click "Confirm"

5. **Get Your Connection String**
   - Go to "Database" in the left sidebar
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - It will look like: `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`

6. **Update the .env File**
   - Open `backend/.env`
   - Replace the MONGODB_URI value with your connection string
   - Replace `<username>` with your database username
   - Replace `<password>` with your database password
   - Add `/chatapp` before the `?` to specify the database name

   Example:
   ```
   MONGODB_URI=mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/chatapp?retryWrites=true&w=majority
   ```

7. **Update JWT_SECRET**
   - Generate a random secure string (you can use any random string generator)
   - Replace the JWT_SECRET value in `.env`

   Example:
   ```
   JWT_SECRET=a8f5f167f44f4964e6c998dee827110c
   ```

## After Configuration:

Run the backend server:
```bash
cd backend
npm start
```

You should see:
```
Server running on port 5000
Environment: development
MongoDB Connected: cluster0-shard-00-00.xxxxx.mongodb.net
```

Then start the frontend in a new terminal:
```bash
cd frontend
npm run dev
```

Access the application at: http://localhost:5173

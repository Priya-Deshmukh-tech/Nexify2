# Nexify - Enhanced Freelance Marketplace

## 🎉 New Features Added

### 1. ✅ Real-Time Notifications
- **Notification Bell**: See all your notifications in real-time
- **Auto-Notifications**: Get notified when:
  - Someone bids on your project (Client)
  - Your bid is accepted (Freelancer)
  - Your bid is rejected (Freelancer)
  - Project deadlines are approaching
  - New messages arrive

### 2. 🤖 AI Chatbot Assistant
- **24/7 Help**: Always-available AI assistant
- **Smart Responses**: Helps with:
  - How to post projects
  - How to submit bids
  - Accept/reject bids
  - Payment information
  - Deadline management
  - Reviews and ratings
- **Quick Actions**: One-click shortcuts for common questions

### 3. 📊 Enhanced Bid Management (Client Dashboard)
- **Accept/Reject Buttons**: Directly from dashboard
- **Chat Button**: Message freelancers instantly
- **Bid Details**: View freelancer ratings, experience, and proposals
- **Real-time Updates**: See bid count and slots remaining

### 4. ⏰ Deadline Tracking
- **Visual Indicators**: Color-coded deadline warnings
- **Notifications**: Get alerts when deadlines are approaching
- **Status Updates**: Track project progress (Open → In Progress → Completed)

### 5. ⭐ Review System
- **Post-Completion Reviews**: Rate freelancers after project completion
- **5-Star Rating**: Leave detailed feedback
- **Public Profiles**: Reviews visible on freelancer profiles

---

## ⚡ Installation & Run Steps

### Step 1 — Import Database

```bash
mysql -u root -p < nexify-database.sql
```

Or use MySQL Workbench / VS Code Database Client extension.

### Step 2 — Backend Setup

```bash
cd nexify-backend
npm install
node reset-passwords.js    # Run ONCE to set demo passwords
npm run dev               # Keep running
```

### Step 3 — Frontend Setup

```bash
cd nexify-frontend
npm install
npm run dev
```

**Open:** http://localhost:5173

---

## 🔑 Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Client | john@example.com | password123 |
| Freelancer | alice@example.com | password123 |

---

## 🎯 How to Use New Features

### Client Workflow:

1. **Post Project** → Dashboard → Post Project button
2. **View Bids** → Dashboard → Click "View Bids" on your project
3. **Accept Bid** → Click "Accept" button next to freelancer bid
4. **Chat** → Click "Message" to negotiate
5. **Check Notifications** → Click 🔔 bell icon
6. **Use Chatbot** → Click chat bubble (bottom-right)

### Freelancer Workflow:

1. **Browse Projects** → /projects page
2. **Submit Bid** → Click project → "Submit a Bid"
3. **Get Notified** → Bell icon shows bid acceptance
4. **Track Work** → Dashboard shows all your active bids
5. **Chat with Client** → Message button on project

---

## 🆘 Troubleshooting

**MySQL not found:**
- Windows: Add `C:\Program Files\MySQL\MySQL Server 8.0\bin` to PATH
- Or use VS Code Database Client extension

**Login fails:**
- Run `node reset-passwords.js` in backend folder
- Backend must be running on port 5000

**Notifications not showing:**
- Refresh page
- Check backend is running
- Look for errors in browser console (F12)

---

## 📁 What's New in This Version

- ✨ Notifications system (database table + API + UI)
- ✨ AI Chatbot (smart helper)
- ✨ Enhanced dashboard (Accept/Reject/Chat buttons)
- ✨ Notification bell in navbar
- 🐛 All previous bugs fixed

---

**Happy Freelancing! 🚀**

# Google Classroom Integration Setup

This guide helps you set up the Google Classroom grading feature in the Do Now Wall app.

## Overview

The Classroom view allows you to:
- **Grade Do Now Submitters**: Automatically give 100% to students who submitted a Do Now (for the selected date)
- **Excuse Students by Homeroom**: Mark entire homerooms as excused in the assignment

This implementation uses **Google Identity Services** (the modern OAuth 2.0 library recommended by Google).

## Step-by-Step Setup

### 1. Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Name it something like "Do Now Wall"

### 2. Enable Google Classroom API

1. In Google Cloud Console, go to **APIs & Services** > **Library**
2. Search for "Google Classroom API"
3. Click on it and press **Enable**

### 3. Create OAuth 2.0 Client ID

1. Go to **APIs & Services** > **Credentials**
2. Click **+ Create Credentials** > **OAuth 2.0 Client IDs**
3. Choose **Web application** as the application type
4. Under **Authorized JavaScript origins**, add:
   - `http://localhost:3000` (for development)
   - Your production URL (e.g., `https://yoursite.com`)
5. Under **Authorized redirect URIs**, add the same URLs
6. Click **Create**
7. Copy the **Client ID** (you'll need this in the next step)

### 4. Update App.js with Client ID

In `src/App.js`, find the `authenticateWithGoogle()` function and replace:

```javascript
client_id: "YOUR_OAUTH_CLIENT_ID.apps.googleusercontent.com",
```

with your actual Client ID.

**Example:**
```javascript
client_id: "123456789-abcdefghijklmnopqrstuvwxyz.apps.googleusercontent.com",
```

### 5. Set Scopes (Already Configured)

The app is configured to request these scopes:
- `https://www.googleapis.com/auth/classroom.courses.readonly` - Read course information
- `https://www.googleapis.com/auth/classroom.coursework.me` - Access your coursework and student submissions
- `https://www.googleapis.com/auth/classroom.rosters.readonly` - Read class rosters

These scopes allow the app to:
- ✅ Read classroom courses you teach
- ✅ Access student submissions
- ✅ Update grades on assignments
- ✅ View class rosters

### 6. Library Notes

This app uses **Google Identity Services** (`gsi`), which is Google's modern OAuth 2.0 library. It's automatically loaded from `https://accounts.google.com/gsi/client`. This replaces the deprecated `gapi.auth2` library.

## Permissions & Access Requirements

### Required Account Permissions

To use this feature, you need:
- ✅ **Teacher account** in Google Classroom (not student)
- ✅ **Teacher role** in the course you're accessing
- ✅ Access to the specific assignment
- ✅ Permission to view student submissions

### Required OAuth Scopes

When you sign in, you'll be asked to grant these permissions:
1. **View your courses** - To access the specific course
2. **View and manage coursework** - To read student submissions
3. **View class rosters** - To see enrolled students

These are all **read-only** scopes except for grade updates.

### Checking Your Permissions

1. Go to [Google Classroom](https://classroom.google.com)
2. Click on the course
3. Click Settings ⚙️ → Teachers tab
4. Verify your account is listed

If you're not a teacher, ask the course owner to:
1. Click Settings ⚙️ → Teachers tab
2. Click "Invite teacher"
3. Add your email address

## Troubleshooting Access Issues

### 403 Forbidden Error

**Problem:** "The caller does not have permission"

**Solutions:**
1. Verify you're signed in with your **teacher account** (not student)
2. Check you have teacher access to the course
3. Make sure the assignment hasn't been deleted or archived
4. Try signing out and back in

See `CLASSROOM_403_FIX.md` for detailed troubleshooting.

### 404 Not Found Error

**Problem:** "Course or assignment not found"

**Solutions:**
1. Verify the course ID and assignment ID are numeric (not base64-encoded)
2. Check the IDs match the assignment in the URL
3. Ensure the assignment still exists

See `CLASSROOM_404_FIX.md` for detailed troubleshooting.

### 6. Test the Integration

1. Start the app: `npm start`
2. Go to the **Classroom** view in the app
3. Click **Connect Google Account**
4. Sign in with your Google account (must be a teacher with access to the classroom)
5. Once authenticated, you should see the grading buttons

## How to Use

### Grading Do Now Submitters

1. Select the date you want to grade using the date picker
2. Go to the **Classroom** view
3. Connect your Google account
4. Click **Grade Do Now Submitters (100%)**
5. All students who submitted a Do Now for that date will receive 100% on the assignment

### Excusing Students by Homeroom

1. Go to the **Classroom** view
2. Connect your Google account (if not already connected)
3. Click the button for the homeroom you want to excuse (e.g., "Excuse Raimo")
4. All students in that homeroom will be marked as excused

## Troubleshooting

### "Authentication failed" error

- Make sure your Client ID is correct
- Check that the Google Classroom API is enabled in Google Cloud Console
- Verify your redirect URIs are correctly configured

### Students not being graded

- Make sure the student names in CLASS_LIST match the names in Google Classroom
- The app matches by first name, so at least the first name must match
- Check the browser console for error messages

### CORS errors

- Make sure your app URL is added to **Authorized JavaScript origins** in Google Cloud Console

## Assignment Details

- **Course ID**: `ODAyNzAwNTQ4ODUz`
- **Assignment ID**: `ODIzNzU2OTQwNzYy`
- **Assignment Name**: Daily Grade 11/10

## Security Notes

- Your OAuth token is stored only in the browser's memory (not persisted)
- You'll need to authenticate each time you open the app
- The app only reads classroom submissions and updates grades - it doesn't modify student accounts or other data

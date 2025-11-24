# Troubleshooting: 403 Forbidden Error

## Problem

Getting a 403 Forbidden error when connecting to Google Classroom:
```
Error: API error 403: The caller does not have permission
```

## Root Causes

### 1. Not a Teacher in the Course ❌
- Your Google account is not a teacher/admin in the specified course
- You might be a student or have no access

**Solution:**
- Sign in with your **teacher account** (the one that created or manages the course)
- Ask the course owner to add your account as a teacher

### 2. Incorrect Course ID ❌
- The course ID is wrong or belongs to a different course
- The course may have been deleted

**Solution:**
- Get the correct course ID from the Google Classroom URL
- Verify the course exists and you have access

### 3. Incorrect Assignment ID ❌
- The assignment ID is wrong or the assignment has been deleted
- The assignment may not exist in that course

**Solution:**
- Double-check the assignment ID from the URL
- Verify the assignment still exists in the course

### 4. Base64 Encoding Not Decoded ❌
- The IDs are still base64-encoded instead of numeric

**Solution:**
- Decode both IDs using base64 decoding
- Replace the encoded IDs in `src/App.js`

## Step-by-Step Debugging

### Step 1: Check Browser Console

Open browser Developer Tools (F12) and look for messages like:
```
Fetching from: https://classroom.googleapis.com/v1/courses/[courseId]/courseWork/[assignmentId]/studentSubmissions
Course ID (decoded): 123456789...
Assignment ID (decoded): 987654321...
```

### Step 2: Verify Your Account Access

1. Go to [Google Classroom](https://classroom.google.com)
2. Find the course you're trying to access
3. Confirm you're logged in as a **teacher** (not student)
4. Click on the assignment you're trying to grade
5. Verify there are submissions to grade

### Step 3: Check the IDs

From your Classroom URL, extract and decode:

**URL Format:**
```
https://classroom.google.com/c/[COURSE_ID]/a/[ASSIGNMENT_ID]/submissions/...
```

**Decode using JavaScript console:**
```javascript
// Paste your encoded IDs here
atob("ODAyNzAwNTQ4ODUz")  // Should output a numeric course ID
atob("ODIzNzU2OTQwNzYy")  // Should output a numeric assignment ID
```

**Result should be numeric (like: `123456789012345678901`), not base64**

### Step 4: Test with Correct Account

1. Clear browser cookies for accounts.google.com
2. Refresh the app
3. Click "Connect Google Account"
4. **Sign in with your TEACHER account** (may need to sign out first)
5. Accept all permissions

### Step 5: Check Course/Assignment Permissions

If still getting 403, the issue is **permission-related**:

1. Go to [Google Classroom](https://classroom.google.com)
2. Click the course
3. Click Settings ⚙️
4. Go to "Teachers" tab
5. Verify your account is listed as a teacher
6. Go to "Assignments" and verify the assignment exists and isn't archived

## Testing Access to Course (Advanced)

If you want to test if the app can at least see the course (before trying to fetch assignments):

1. Open browser console
2. Paste and run:
```javascript
const courseId = "YOUR_NUMERIC_COURSE_ID";
const token = "YOUR_ACCESS_TOKEN"; // From app state

fetch(`https://classroom.googleapis.com/v1/courses/${courseId}`, {
  headers: { Authorization: `Bearer ${token}` }
})
.then(r => r.json())
.then(d => console.log(d))
.catch(e => console.error(e));
```

If this returns course info → You have course access
If this returns 403 → You don't have permission to this course

## Common Solutions

| Problem | Solution |
|---------|----------|
| 403 Error | Sign in with teacher account, not student |
| 404 Error | Verify course/assignment IDs are numeric, not base64 |
| No submissions showing | Check if assignment has student submissions |
| "Authenticating..." hangs | Browser may be blocking popups; allow popups for localhost:3000 |

## Still Not Working?

1. **Check the console logs** - Look for "Fetching from:" URL
2. **Note the exact error message** - Share it in troubleshooting
3. **Verify IDs are numeric** - Not base64-encoded strings
4. **Confirm teacher status** - Check Classroom course settings
5. **Try a different browser** - Might be browser-specific auth issues

## Contact Support

If you're still stuck:
1. Share the decoded course ID and assignment ID (numbers only)
2. Confirm you're a teacher in the course
3. Check if the assignment has any submissions
4. Look at browser console for full error details

See `CLASSROOM_SETUP.md` for full setup instructions.

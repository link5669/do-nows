# Troubleshooting: 404 Error on Classroom API

## Problem

Getting a 404 error when trying to fetch classroom submissions:
```
GET https://classroom.googleapis.com/v1/courses/ODAyNzAwNTQ4ODUz/courseWork/ODIzNzU2OTQwNzYy/studentSubmissions → 404
```

## Root Cause

The course ID and assignment ID extracted from the Google Classroom URL are **base64-encoded**. The Classroom API requires the **numeric IDs**, not the encoded versions.

## Solution

### Step 1: Identify Your IDs

From your Classroom URL:
```
https://classroom.google.com/c/[COURSE_ID]/a/[ASSIGNMENT_ID]/submissions/...
```

Example:
```
https://classroom.google.com/c/ODAyNzAwNTQ4ODUz/a/ODIzNzU2OTQwNzYy/submissions/...
```

### Step 2: Decode the IDs

The IDs are base64-encoded. Decode them using any of these methods:

#### Option A: Online Decoder
1. Go to [base64decode.org](https://www.base64decode.org/)
2. Paste `ODAyNzAwNTQ4ODUz` → Get the numeric course ID
3. Paste `ODIzNzU2OTQwNzYy` → Get the numeric assignment ID

#### Option B: JavaScript Console
```javascript
atob("ODAyNzAwNTQ4ODUz")  // Course ID
atob("ODIzNzU2OTQwNzYy")  // Assignment ID
```

#### Option C: Terminal
```bash
echo "ODAyNzAwNTQ4ODUz" | base64 -d
echo "ODIzNzU2OTQwNzYy" | base64 -d
```

### Step 3: Update App.js

Replace the encoded IDs with the **decoded numeric IDs** in `src/App.js`:

```javascript
// Change from:
const CLASSROOM_COURSE_ID = "ODAyNzAwNTQ4ODUz";
const CLASSROOM_ASSIGNMENT_ID = "ODIzNzU2OTQwNzYy";

// To (example with decoded IDs):
const CLASSROOM_COURSE_ID = "123456789012345678901";
const CLASSROOM_ASSIGNMENT_ID = "987654321098765432109";
```

### Step 4: Test Again

1. Clear browser cache
2. Refresh the app
3. Try "Connect Google Account" again

## Automatic Decoding

The app now has automatic base64 decoding built-in. If you see a 404 error in the console, check the "Fetching from:" URL to see what the app is actually using.

## Verify API Access

Make sure you have access to:
- The course (you should be a teacher)
- The assignment
- The assignment has student submissions

If you still get 404 after decoding:
1. Double-check the numeric IDs
2. Verify you're logged in with the correct teacher account
3. Check that the assignment exists and has submissions

## More Help

See full setup guide in `CLASSROOM_SETUP.md`

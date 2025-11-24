# Quick Start: Classroom Grading

## What's New

Your Do Now Wall app now includes a **Classroom** view mode that lets you:

✅ **Grade All Do Now Submitters** - Give 100% to everyone who submitted a Do Now  
✅ **Excuse Students by Homeroom** - Mark entire homerooms as excused  
✅ **One-Click Bulk Actions** - Grade or excuse multiple students instantly  

Uses **Google Identity Services** - the modern OAuth 2.0 library recommended by Google ✨

## Setup (5 minutes)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable **Google Classroom API**
4. Create **OAuth 2.0 Client ID** (Web application)
5. Copy your **Client ID**
6. In `src/App.js`, replace `YOUR_OAUTH_CLIENT_ID` with your actual Client ID
7. Add your app URLs to authorized origins and redirects

**Full details**: See `CLASSROOM_SETUP.md`

## Using the Feature

1. Start your app: `npm start`
2. Select a date using the date picker
3. Go to **Classroom** view
4. Click **Connect Google Account**
5. Choose **Grade Do Now Submitters** or **Excuse [Homeroom]**

## Key Details

- **Assignment**: Daily Grade 11/10
- **Course ID**: ODAyNzAwNTQ4ODUz
- **Assignment ID**: ODIzNzU2OTQwNzYy
- **Matched By**: Student first name + classroom names
- **Grade Value**: 100 points

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Authentication failed" | Check Client ID & API enablement |
| Students not grading | Verify first names match between ClassList & Classroom |
| CORS errors | Add app URL to authorized origins in Google Cloud |

## Code Changes

### New Files
- `CLASSROOM_SETUP.md` - Full OAuth setup guide
- `CLASSROOM_QUICK_START.md` - This file

### Modified `src/App.js`
- Added `CLASSROOM_COURSE_ID` & `CLASSROOM_ASSIGNMENT_ID` constants
- Added state: `authToken`, `isLoadingClassroom`, `classroomStatus`, `classroomSubmissions`
- Added functions: `getClassroomSubmissions()`, `updateStudentGrade()`, `authenticateWithGoogle()`
- Added "Classroom" option to View Mode dropdown
- Added full Classroom UI with auth, grading, and excuse buttons

## Security

- OAuth token stored in browser memory only (not persisted)
- App only reads submissions and updates grades
- Re-authenticate each time you visit the page

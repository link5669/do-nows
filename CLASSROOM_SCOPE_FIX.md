# Troubleshooting: Insufficient Authentication Scopes Error

## Problem

Getting an error like:
```
Error verifying classroom access: Error: Cannot access course: Request had insufficient authentication scopes.
```

Or:
```
Request had insufficient authentication scopes. [403] Learn more about this error
```

## Root Cause

The OAuth token doesn't have the required permissions (scopes) to access course information or student submissions.

## Solution

### Clear Authorization and Re-authenticate

The app has been updated with the correct scopes. You need to clear your old token and get a new one with the new scopes:

1. **Clear Browser Cache & Cookies**
   - Open Developer Tools (F12)
   - Go to Application/Storage
   - Clear all cookies for `localhost:3000` and `accounts.google.com`
   - Or use incognito/private mode

2. **Refresh the App**
   - Refresh `http://localhost:3000`

3. **Sign Out from Google**
   - Go to [myaccount.google.com/device-activity](https://myaccount.google.com/device-activity)
   - Click "Manage all Google accounts"
   - Sign out from all accounts

4. **Click "Connect Google Account" Again**
   - The app will request new permissions with the updated scopes

5. **Grant All Requested Permissions**
   - Read your courses
   - View and manage coursework
   - View class rosters
   - Click "Allow" for all

## Required Scopes

The app now requests these scopes:

| Scope | Purpose | Permission Level |
|-------|---------|------------------|
| `classroom.courses.readonly` | View courses you teach | Read-only |
| `classroom.coursework.me` | Access coursework and submissions | Read/Write |
| `classroom.rosters.readonly` | View class rosters | Read-only |

These scopes allow the app to:
- ✅ See your courses
- ✅ Read student submissions
- ✅ Update grades
- ✅ View student names and info

## Why Multiple Scopes?

Google Classroom API requires different scopes for different operations:
- **Courses** - Must see the course to access it
- **Coursework** - Must read/write coursework and submissions
- **Rosters** - Helpful for matching student names with submissions

## If You Still Get Scope Errors

### Option 1: Force Token Refresh

1. In the app, if still showing an error, try clicking "Connect Google Account" again
2. If prompted, grant all permissions

### Option 2: Check Your Account Permissions

In Google Classroom:
1. Go to [classroom.google.com](https://classroom.google.com)
2. Find your course
3. Click Settings ⚙️
4. Check "Teachers" tab - your account should be listed
5. Check "Students" tab - make sure students have submitted work

### Option 3: Try Different Google Account

Some accounts may have permission restrictions:
1. Try signing in with a different teacher account
2. Or ask the course owner to verify your teacher access

## Advanced: Debug Token Scopes

To see what scopes your current token has:

1. Open browser Developer Tools (F12)
2. Go to Console
3. Paste this code:
```javascript
const token = "YOUR_ACCESS_TOKEN"; // From the app's state
fetch("https://www.googleapis.com/oauth2/v1/tokeninfo?access_token=" + token)
  .then(r => r.json())
  .then(d => console.log("Token scopes:", d.scope))
  .catch(e => console.error(e));
```

The output should show scopes like:
```
https://www.googleapis.com/auth/classroom.courses.readonly https://www.googleapis.com/auth/classroom.coursework.me https://www.googleapis.com/auth/classroom.rosters.readonly
```

If you see fewer scopes, you need to re-authenticate with the new scopes.

## Common Solutions

| Issue | Solution |
|-------|----------|
| Scope error appears | Clear cookies and re-authenticate |
| Permission denied on specific API | Ensure all 3 scopes are granted |
| Still getting error after re-auth | Try incognito/private mode |
| Different account has access | Sign in with that account instead |

## Still Need Help?

1. Clear all cookies and try again
2. Use incognito/private mode to force re-auth
3. Verify you're a teacher in the course
4. Check the console for exact scope names being requested
5. Try a different browser or device

See `CLASSROOM_SETUP.md` for full setup instructions.

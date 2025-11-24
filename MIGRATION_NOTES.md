# Migration to Google Identity Services (GSI)

## What Changed

The app has been updated from the **deprecated `gapi.auth2` library** to the **modern Google Identity Services library** as recommended by Google.

### Library Changes

| Aspect | Old | New |
|--------|-----|-----|
| Library | `gapi.auth2` (Google API Client Library) | `Google Identity Services` (gsi) |
| Script URL | `https://apis.google.com/js/api.js` | `https://accounts.google.com/gsi/client` |
| Deprecation Status | ❌ Deprecated | ✅ Current Standard |
| Support | Limited | Full support & new features |

### Code Changes in `src/App.js`

**Old Authentication Flow:**
```javascript
window.gapi.load("auth2", () => {
  window.gapi.auth2.init({...}).then(() => {
    const auth = window.gapi.auth2.getAuthInstance();
    auth.signIn().then(...);
  });
});
```

**New Authentication Flow:**
```javascript
// Initialize OAuth2 client
const tokenClient = window.google.accounts.oauth2.initTokenClient({
  client_id: "YOUR_CLIENT_ID",
  scope: "scope1 scope2",
  callback: (response) => {
    const accessToken = response.access_token;
    // Use token...
  },
});

// Request token
tokenClient.requestAccessToken({ prompt: "consent" });
```

### Changes to `public/index.html`

**Before:**
```html
<script src="https://apis.google.com/js/api.js"></script>
```

**After:**
```html
<script src="https://accounts.google.com/gsi/client" async defer></script>
```

## Benefits of Migration

✅ **Modern Standard** - Uses current OAuth 2.0 best practices  
✅ **No Deprecation Warnings** - Compliant with Google's current requirements  
✅ **Better Performance** - Optimized script loading and initialization  
✅ **Improved Security** - Modern security patterns built-in  
✅ **Future-Proof** - Access to new Google features and improvements  

## Backward Compatibility

- OAuth Client ID remains the same
- Required scopes are unchanged (`classroom.coursework.me`)
- API endpoints for Classroom API are unchanged
- User experience is the same

## Testing Checklist

- [ ] App loads without console errors
- [ ] "Connect Google Account" button appears in Classroom view
- [ ] Clicking button triggers authentication flow
- [ ] Successfully obtains access token
- [ ] Can fetch classroom submissions
- [ ] Can grade students successfully
- [ ] Can excuse students by homeroom

## References

- [Google Identity Services Migration Guide](https://developers.google.com/identity/gsi/web/guides/gis-migration)
- [Google Identity Services Documentation](https://developers.google.com/identity/gsi/web)
- [OAuth 2.0 for Web Servers](https://developers.google.com/identity/protocols/oauth2/web-server)

## Support

If you encounter issues:

1. Check browser console for error messages
2. Verify OAuth Client ID is correct
3. Ensure Google Classroom API is enabled
4. Make sure redirect URIs are configured correctly in Google Cloud Console
5. Try clearing browser cache and retrying

---

**Migration completed**: November 12, 2025

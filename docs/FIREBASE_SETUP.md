# Firebase setup (Google sign-in, cloud progress, admin)

You only do this once. Use the Google account you want to own the project. The free **Spark** plan is enough for 500 to 1,000 students.

## 1. Create the project

1. Open <https://console.firebase.google.com> and click **Create a project** (Add project).
2. Name it (for example `let-reviewer`). You can turn Google Analytics **off**.

## 2. Register the web app and copy the config

1. On the project home page click the **`</>`** (Web) icon.
2. Give the app a nickname. Do **not** tick Firebase Hosting. Click **Register app**.
3. Copy the values `apiKey`, `authDomain`, `projectId` and `appId`.
4. Paste them into the `firebase:` block in **SECTION 1** at the top of the script in `index.html`:

```js
firebase: {
  apiKey: 'AIza...',
  authDomain: 'let-reviewer.firebaseapp.com',
  projectId: 'let-reviewer',
  appId: '1:1234567890:web:abcdef',
  sdkVersion: '10.12.2'
}
```

These values identify your project; they are not passwords. Security comes from the rules in step 5.

## 3. Turn on Google sign-in

1. In the left menu open **Build → Authentication → Get started**.
2. **Sign-in method → Google → Enable**. Choose a support email and **Save**.
3. Open **Authentication → Settings → Authorized domains → Add domain** and add `your-username.github.io`.

## 4. Create the database

1. **Build → Firestore Database → Create database**.
2. Choose a location close to your students (for the Philippines, `asia-southeast1` Singapore is a good choice).
3. Start in **production mode**.

## 5. Add the security rules

1. In Firestore open the **Rules** tab.
2. Replace everything with the contents of `firebase/firestore.rules` from this repository.
3. Click **Publish**.

What the rules do: each student can read and write only their own progress; only admins can read student summaries and change app settings.

## 6. Make yourself an admin

1. Open your published app and **sign in with Google** (account button in the header).
2. In Firebase go to **Authentication → Users** and copy your **User UID**.
3. In **Firestore Database → Start collection**, name it `admins`.
4. Set **Document ID** to your UID (paste it). Add a field `role` (string) with the value `admin`. Save.
5. Reload the app. Your account menu now shows **Admin**.

Repeat step 6 for any co-admin.

## 7. Recommended: restrict the API key

In the Google Cloud console open **APIs & Services → Credentials**, select the browser key, and under *Application restrictions* choose **Websites**. Add `https://your-username.github.io/*`.

## How much does it use?

Each sync reads 1 document and writes 2 (the student's progress, plus a small summary for the admin dashboard). The app syncs about 45 seconds after the last change and when the student leaves the page. With 1,000 students each syncing about 5 times a day, that is roughly 5,000 reads and 10,000 writes per day, inside the free daily quota (check Firebase's current Spark limits). Opening the admin student list reads one small document per student, so use **Refresh** only when needed.

## Troubleshooting

| Problem | Fix |
|---|---|
| "Cloud sync is not set up yet" | The `firebase:` block in `index.html` is missing `apiKey`, `projectId` or `appId`. |
| `auth/unauthorized-domain` | Add `your-username.github.io` under Authentication → Settings → Authorized domains. |
| Pop-up blocked | Allow pop-ups for the site. The app falls back to a redirect sign-in automatically. |
| `permission-denied` | Rules not published, or you are not listed in `admins` (for admin features). |
| No Admin link after setup | The `admins` document ID must equal your UID exactly. Sign out and in again. |
| Changes not showing on phones | Raise `VERSION` in `sw.js` (see README) or clear site data. |

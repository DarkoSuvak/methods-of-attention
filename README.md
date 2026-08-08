# Methods of Attention

A repository-ready GitHub Pages site containing a curated public methodology for disciplined collaboration with AI.

The public website reads `Methods_of_Attention.md` directly. You can edit that one file in GitHub, commit the change, and the website republishes automatically.

You can also double-click `index.html` before uploading. It contains an embedded preview snapshot so the complete collection loads locally without a web server. The published website still treats `Methods_of_Attention.md` as the current source.

## Publish this site

1. On GitHub, create a new **public** repository named exactly `methods-of-attention`. The site's sharing card and canonical address are already configured for that name.
2. Open the new repository and choose **Add file → Upload files**.
3. Unzip the package on your Mac first. In Finder, press **Command + Shift + .** once so the hidden `.github` and `.nojekyll` items are visible.
4. Upload **everything inside the folder**, including `.github`, `assets`, `.nojekyll`, `index.html`, `styles.css`, `script.js`, and `Methods_of_Attention.md`.
5. Commit the files to the `main` branch.
6. Open **Settings → Pages**.
7. Under **Build and deployment**, set **Source** to **GitHub Actions**.
8. Open the **Actions** tab. The workflow named **Publish Methods of Attention** should finish with a green check.
9. Return to **Settings → Pages**. GitHub will show the public URL.

If the repository is named `methods-of-attention`, the expected address is:

`https://darkosuvak.github.io/methods-of-attention/`

If you choose a different repository name, replace the three `darkosuvak.github.io/methods-of-attention` addresses near the top of `index.html` before publishing.

## Edit the collection later

1. Open `Methods_of_Attention.md` in GitHub.
2. Click the pencil icon.
3. Edit the text inside an existing prompt, or duplicate an entry beginning with `###`.
4. Keep the metadata labels directly below the title:

`````markdown
### Entry title

**Type:** Prompt

**Use when:** A short practical description.

**Authorship:** A clear origin and adaptation note.

````text
Your prompt goes here.
````
`````

5. Choose **Commit changes**. The GitHub workflow republishes the site automatically.

## Important editorial rule

Do not place private project material, client names, confidential treatments, personal details, credentials, or unreleased production prompts in this public repository. Git history can preserve deleted material. Draft sensitive entries somewhere private, then paste only the approved public version here.

## Files

- `Methods_of_Attention.md`: the only content file you normally edit.
- `index.html`: the page structure and public framing.
- `styles.css`: the visual system.
- `script.js`: loads the Markdown and provides search, filters, copy buttons, and theme switching.
- `.github/workflows/pages.yml`: publishes automatically through GitHub Pages.
- `LICENSE.md`: separates the licenses for original content, adapted methods, and site code.

## If publishing fails

- Confirm the default branch is named `main`.
- Confirm **Settings → Pages → Source** is set to **GitHub Actions**.
- Confirm the `.github/workflows/pages.yml` file was uploaded.
- Open **Actions → Publish Methods of Attention** to see which step failed.
- Confirm `Methods_of_Attention.md` is in the repository root, beside `index.html`.

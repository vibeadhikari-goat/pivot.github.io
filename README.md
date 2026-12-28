# PIVOT

A responsive daily planner with flexible Working tasks and fixed Pillars.

## Open locally

Serve this folder using a local web server. For example, with Python installed, open a terminal in this folder and run:

```sh
python -m http.server 8000
```

Then visit http://localhost:8000. The app uses JavaScript modules, so opening index.html directly from the filesystem may not work.

## Publish the website

GitHub Pages can publish these static files.

1. Create a GitHub repository and upload the **contents** of this folder so that index.html is at the repository root.
2. In the repository, open Settings → Pages.
3. Select the branch publishing option, choose your branch and root folder, then save.
4. GitHub will show the published address in the Pages settings once deployment finishes.

See [GitHub's publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site).

## Saving and transferring plans

Plans are saved in the current browser on the current device. Each calendar day starts with an example plan until you make changes. Use Backup → Download backup to export today's plan as JSON. On another device, use Backup → Restore backup to replace today's plan with the exported plan. Undo can restore the previous plan.

This version has no account login, password gate, or automatic cloud sync. A GitHub Pages address makes the application available online but does not share browser storage between devices. Do not treat the site as password-protected.

## Scheduling

The slider previews a shift. Working tasks are placed in order around fixed Pillars. The scheduler prefers the original duration and allows compression to approximately 80%, with a 10-minute floor unless the original task is shorter. If a task cannot fit before midnight, the preview reports the problem and prevents applying the shift. Pillar times remain unchanged.

## Files

- index.html — interface and dialogs
- style.css — responsive design
- app.js — interactions and browser persistence
- scheduler.js — scheduling and timeline lane calculations
- scheduler.test.js — scheduling tests

With Node.js installed, run `npm test` in this folder to run the scheduling tests. No package installation is required.

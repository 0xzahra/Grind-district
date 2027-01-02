# Atelier upgrade preview branch

This branch, `atelier-upgrade`, is the test site for the Grind District Atelier work:

1. Finish the avatar library (mentor in the green hijab and white hoodie first, then the blonde, the brunette and the man in the suit).
2. Build the opening sequence with the mentor, using Zahra's own recorded voice clips (not Kokoro).
3. Upgrade the whole game world to the library's soft, polished 3D style, campus first, then district by district.

The Solana removal (Base only) is handled separately on main.

Nothing on this branch is live. Production (https://www.grinddistrict.app) only changes when this branch is merged into `main`, and that happens only after Zahra approves.

## Why this branch builds a preview

`scripts/vercel-ignore.sh` skips every branch except `main` (and `studio-redesign`). This branch adds one line so pushes to `atelier-upgrade` build a preview. Behaviour for `main` and every other branch is unchanged.

## Plan

- Opening sequence spec: https://github.com/0xzahra/Grind-Atelier-Avatar-Library/blob/main/docs/opening-sequence.md
- Avatar library and references: https://github.com/0xzahra/Grind-Atelier-Avatar-Library

## For Dot: how to continue and ship

1. Get the branch:
   ```
   git clone https://github.com/0xzahra/Grind-district.git
   cd Grind-district
   git checkout atelier-upgrade
   git pull origin atelier-upgrade
   ```
2. Make changes on `atelier-upgrade` only, commit, and push to `atelier-upgrade`. Never push this work straight to `main`.
3. After each push, wait for the Vercel preview of `atelier-upgrade` to show Ready, then open the branch preview:
   https://grind-district-git-atelier-upgrade-zahra-projects.vercel.app
   Check it on a phone-sized screen and on desktop.
4. When Zahra approves going live:
   ```
   git checkout main
   git pull origin main
   git merge atelier-upgrade
   git push origin main
   ```
   If the merge has conflicts, stop and resolve them carefully; do not force-push.
5. Wait for the production deployment of `main` to show Ready on Vercel, then open https://www.grinddistrict.app on a phone and on desktop and confirm the change is there.

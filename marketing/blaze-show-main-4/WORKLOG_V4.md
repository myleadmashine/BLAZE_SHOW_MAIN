# BLAZE SHOW MAIN 4 — WORKLOG

Updated: 2026-12-13

## Current state

- Repository: `myleadmashine/BLAZE_SHOW_MAIN`
- Working branch: `blaze-main-4`
- Branch base: `origin/main` at `f72cc83cc8d7c01cbc99f47e363aa938f95b23c8`
- Reference branch: `blaze-main-3` at `cd98512f3c0fc9d01953353faf0748d21177a1a3`
- v4 page code: **not yet created**.
- Published `main` and the existing v3 directory have not been modified.

## Completed

1. Checked repository metadata and branch list.
2. Confirmed the repository default branch is `main`.
3. Created `blaze-main-4` directly from the current `main` commit.
4. Inspected the first/main landing page. It contains the requested composition:
   - copy and CTA block on the left;
   - video carousel on the right (`#hero-carousel`);
   - separate batyr video carousel on the left and copy on the right (`#batyr-carousel`).
5. Inspected v3 structure and campaign scripts. v3 currently starts with a full-screen image hero, followed by offer/video sections; it does not reproduce the preferred first-page hero layout.
6. Read the existing source manifest at `site-src/assets/media/blaze-main-3/media-manifest.json`.
7. Created `media-inventory-v4.csv` with all 107 manifest records, original Drive filenames and IDs, source dimensions/orientation, existing WebP copy path (where present), and explicit pending fields for visual review, SHA-256 and perceptual hash.

## Source-media audit findings

Manifest metadata:

- 107 entries total.
- 98 Drive files, 78 marked included in the v3 manifest, 20 marked excluded in v3.
- 6 local approved files and 3 page extras are noted by the manifest.
- 35 manifest entries have an existing `webpCopy` path.
- 19 entries are in `04-batyrs`.
- 13 entries are in `02-flash-table`.
- The archive also contains category records for `05-povara`, `x-rukh` and `x-barocco`. The v4 brief explicitly requests these categories, including the five Barocco photos and Rukh after Kazakh dance; this newer v4 instruction must take precedence over the old v3 exclusion notes, subject to visual duplicate and approval checks.

Known horizontal restaurant video:

- Original name: `БЛЭЙЗ Видео Звёзды Болливуда ресторан Сят.mp4`
- Drive file ID: `1icfYY_yil5xXlDEQp5OZ8QBkO2TU3Gue`
- Manifest metadata: 600 × 338, orientation `wide`.
- This is a metadata-level match only. Actual playback, dimensions, quality, poster match and exact placement remain to be verified from the original media.

## Access blocker — do not fake completion

The supplied Google Drive folder is not readable in this environment. Google Drive connector discovery returned `DISABLED_BY_ADMIN`, and direct Drive folder/file links were inaccessible. Therefore:

- original photo/video bytes have not been inspected;
- SHA-256 and perceptual hashes have not been calculated;
- contact sheets have not been generated;
- duplicate/near-duplicate status is not claimed;
- the horizontal room-scale hero video requested in the brief has not been positively identified;
- the full original-name photo library has not yet been copied into `site-src/assets/media/blaze-main-4/`.

Do not silently substitute random images, old selected WebP files or guessed video posters for unavailable originals. The exact media set must be available before marking the inventory complete.

## v4 layout decisions captured from the owner's latest directions

1. Reuse the preferred first-page composition: hero text and CTA on the left; main video player on the right; selectable video fragments directly below it in the same player.
2. Insert the large 16:9 hall-scale video block after the hero and before the batyr section, using the confirmed v4 media once available.
3. Keep the batyr section with a video selector on the left and the "Батыры — встреча гостей" text on the right.
4. Keep the existing successful first-page CTA/button treatment.
5. No discounts, discount percentages, urgency, or artificial scarcity anywhere in v4.
6. Keep the "подбор программы" quiz and then the "Blaze Show в движении" section with switchable YouTube videos.
7. Preserve the rest of the uploaded BLAZE_SHOW_MAIN_4 requirements: gallery categories and full-screen controls, verified India and corporate proof, reviews-only-in-reviews, six quiz steps, independent v4 analytics/storage/canonical identifiers, and the specified package prices.

## Next operation

Obtain a complete export of the supplied Drive folder (original photos and videos, preserving filenames), or restore an authorized Drive-reading route. Then:

1. inspect originals visually and record SHA-256/perceptual hashes;
2. generate category contact sheets;
3. resolve duplicates and confirm the complete approved media set;
4. populate `site-src/assets/media/blaze-main-4/` with v4 media;
5. implement the independent page/config/scripts under `site-src/campaigns/blaze-show-main-4/`;
6. run build, verify and tests on the branch; perform real browser click tests and responsive checks;
7. compare the branch against the original `main` and verify that v3 is unchanged;
8. request visual approval before merging/publishing to `main`.

No publication has been attempted.

# PR 283 source preservation audit

Snapshot before recovery: `c0d07601620c22511457b894b20bac0b1ca56901` against `bb42a8eabcd95ddb06663dfe861a53c91a75e074`.

This archive contains the complete GitHub unified diffs for all 17 files with deletions: exactly 745 removed lines. It is a non-executable reference, not a migration or source file. Git history also retains the full original files at the base commit. Do not apply the archive wholesale: it includes obsolete UI, old authentication behavior and a vulnerable dependency version. Use selective recovery, review and regression testing.

| File | Original deleted lines |
| --- | ---: |
| `docs/auth/password-recovery.md` | 2 |
| `package-lock.json` | 3 |
| `public/manifest.json` | 11 |
| `public/manifest.webmanifest` | 10 |
| `src/app/api/auth/forgot-password/route.ts` | 3 |
| `src/app/auth/callback/route.ts` | 8 |
| `src/app/auth/login/page.tsx` | 11 |
| `src/app/auth/register/page.tsx` | 129 |
| `src/app/layout.tsx` | 147 |
| `src/app/loading.tsx` | 185 |
| `src/app/manifest.ts` | 130 |
| `src/components/SplashController.tsx` | 55 |
| `src/components/auth/AuthPkceBridge.tsx` | 1 |
| `src/components/booking/BookingWizard.tsx` | 2 |
| `src/lib/api-client.ts` | 2 |
| `supabase/templates/recovery.html` | 38 |
| `tests/order-health-finance-splash.unit.mjs` | 8 |
| Total | 745 |

## Runtime review

- Native launch: previous in-document overlay was effectively disabled for standalone and web sessions; keep one native splash, no extra hydration gate. The old source is preserved in the archive. The ten existing iOS device dimensions are retained in launch-assets.ts.
- Route loading: preserve skeleton/progress UI, avoid reintroducing the commented second implementation.
- Manifest: keep existing installed-app IDs, shortcuts, descriptions and new native artwork; old comments remain available in archive.
- Professional registration: previous fields and validation are reorganized into three steps; no wholesale revert of old form.
- Recovery email: restore the old visible copy/paste fallback, preheader, color-scheme metadata and security warning with the new branded one-time-token interstitial URL. No old direct or localhost redirect is restored.
- Dependency: retain the patched cross-spawn version and its lockfile integrity, not the old version.
- Auth and booking: retain current safeguards and guest-booking handoff; do not undo security checks to reduce deletion statistics.

No source is reactivated merely to increase line count. Archive is not included in runtime or build imports. CI and live authenticated regression verification remain required.

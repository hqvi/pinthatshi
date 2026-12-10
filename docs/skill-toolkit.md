# Portable skill toolkit

Skills preserve working habits and project knowledge. They cannot clone a model, hidden instructions, memory, tools or accounts.

## Included and ready to use

- [geogame-development](../.agents/skills/geogame-development/SKILL.md): project rules and six guides covering UI, motion, sprites, maps, records and releases.
- [geogame-working-style](../.agents/skills/geogame-working-style/SKILL.md): original portable guidance for concise replies, small complete fixes, planning and honest QA.

Open the repository in the target agent and verify discovery. If discovery fails, explicitly ask it to read both files. No extra package installation is required for these repository skills. Slash commands and persistent activation differ by host.

## Optional original skills

These are verified source pointers, not bundled copies. Check current upstream instructions, license and dependencies before installing; retain notices when copying. Current upstream versions may differ from our earlier local versions.

| Skill | Role | Official source |
| --- | --- | --- |
| Caveman | Concise technical replies while preserving meaning | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) |
| Ponytail | Smallest complete coding solution | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) |
| Impeccable | Optional visual critique and frontend polish | [Official installation site](https://impeccable.style/) |

For Caveman and Ponytail, follow the upstream README's current instructions for your host. Prefer skill-only installation when you only need communication/coding guidance. Proxies, hooks and plugins are separate optional software, not prerequisites for this project. For a manual install, copy the required skill resources and license notices into the host-supported skill location, then verify discovery. Do not copy only SKILL.md if references would be missing. Avoid duplicate skill names in project and global folders.

Give the next agent this request:

```text
Read docs/skill-toolkit.md. Check whether Caveman and Ponytail are installed.
If missing, inspect their official repositories and explain the smallest
compatible skill-only installation for this host. Preserve license notices.
Do not enable proxies, hooks or unrelated plugins without my request.
Use concise replies and Ponytail normal/full behavior. My current request
and GeoGame's established design take precedence over generic skill advice.
```

## Other development capabilities

Planning/interviewing, animation, UI review, pixel work, browser QA, skill authoring and deployment inspection are useful on demand. Installed availability does not mean every skill was used on every change. The relevant project decisions are captured in geogame-development's references.

Local names animate, better-ui, Pixel Art Creator and the bundled plan, skill-creator, browser and Vercel skills are not copied here: provenance, supporting resources and host APIs differ. Use compatible equivalents when needed. Optional Impeccable guidance must respect the established design rather than trigger a redesign.

Terminal/file access, browser automation, GitHub/Vercel authentication and real-device access need separate setup. Installing skills does not supply those capabilities. Load only relevant skills to avoid contradictory advice and unnecessary context.

Upstream links checked 10 December 2026. Installation and automatic discovery have not been tested inside Antigravity or OpenCode here.

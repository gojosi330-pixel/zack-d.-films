# Sources

Vendored third-party skills. Each pack keeps its upstream licence files.

| Pack | Repository | Commit | Skills | Invocation |
|---|---|---|---|---|
| superpowers | https://github.com/obra/superpowers | `522986dabe61` | 15 | automatic |
| mattpocock | https://github.com/mattpocock/skills | `688f28b1fffc` | 27 | automatic |
| ecc | https://github.com/affaan-m/ECC | `88e768f59660` | 329 | manual |
| karpathy | https://github.com/multica-ai/andrej-karpathy-skills | `2c606141936f` | 1 | automatic |
| ponytail | https://github.com/DietrichGebert/ponytail | `c01848810e99` | 7 | automatic |
| agent-skills | https://github.com/addyosmani/agent-skills | `702dac3bb228` | 26 | automatic |
| graphify | https://github.com/Graphify-Labs/graphify | `93060102f482` | 1 | automatic |
| agent-reach | https://github.com/Panniantong/Agent-Reach | `af15a76c4a1d` | 1 | automatic |
| understand-anything | https://github.com/Egonex-AI/Understand-Anything | `865ea118445a` | 10 | automatic |
| last30days | https://github.com/mvanhorn/last30days-skill | `d95277f2d684` | 1 | automatic |
| career-ops | https://github.com/career-ops-hq/career-ops | `9f657a7a14e9` | 1 | automatic |
| rea | https://github.com/morluto/rea | `fa2c7c4ea01d` | 1 | automatic |
| gstack | https://github.com/garrytan/gstack | `5e799b65190b` | 65 | manual |
| caveman | https://github.com/JuliusBrussee/caveman | `95227c7c981a` | 22 | automatic |
| claude-mem | https://github.com/thedotmack/claude-mem | `fc8bce38de0d` | 36 | manual |
| headroom | https://github.com/headroomlabs-ai/headroom | `43cfe556b371` | 1 | automatic |
| gsd | https://github.com/gsd-build/get-shit-done | `bdcaab2c752d` | 67 | manual |
| bmad | https://github.com/bmad-code-org/BMAD-METHOD | `2047f07bc848` | 30 | automatic |
| ui-ux-pro-max | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | `ec6f956a4c4a` | 7 | automatic |
| taste | https://github.com/Leonxlnx/taste-skill | `bada7b70eb0c` | 2 | automatic |
| archify | https://github.com/tt-a1i/archify | `f12ba73ab145` | 1 | automatic |
| impeccable | https://github.com/pbakaus/impeccable | `baf94cc174f0` | 1 | automatic |
| ppt-master | https://github.com/hugohe3/ppt-master | `bd7643d51b0c` | 1 | automatic |
| diagram-design | https://github.com/cathrynlavery/diagram-design | `aadb0331b392` | 1 | automatic |
| anthropic | https://github.com/anthropics/skills | `719bc4d77075` | 19 | automatic |
| openmontage | https://github.com/OpenMontageInc/OpenMontage | `cdf36a075870` | 92 | automatic |
| hyperframes | https://github.com/heygen-com/hyperframes | `a85f1e62aee4` | 10 | automatic |
| humanizer | https://github.com/blader/humanizer | `772ddef05eac` | 1 | automatic |
| i-have-adhd | https://github.com/ayghri/i-have-adhd | `658a9d0ff51e` | 1 | automatic |
| marketing | https://github.com/coreyhaines31/marketingskills | `52e78c716af7` | 53 | automatic |

## Differences from upstream

- Plugin-level hooks and MCP servers are not included.
- `disable-model-invocation: true` was added to the packs marked manual, to save context.
- gstack: load-time commands were replaced, because its runtime is not installed; skills run in their degraded mode. Paths point to this copy.
- gsd: paths point to this copy.
- taste: the `Stop` hook and the `assets/photos` library were removed.
- Demo media (openmontage, last30days) and test folders (ppt-master, archify) were removed.
- rea, archify: only the user-facing skill is included.

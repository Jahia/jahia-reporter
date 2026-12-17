---
# Allowed version bumps: patch, minor, major
jahia-reporter: patch
---

Fixed `github:incident` so a run of one service no longer closes the incident issue of another service.

A failing run also no longer skips its own issue while the issue of another service is open. Both happened when a comment on the issue of the other service cited the name of the service of the run.

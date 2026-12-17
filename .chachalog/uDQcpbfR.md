---
# Allowed version bumps: patch, minor, major
jahia-reporter: patch
---

Fixed `github:incident` so a run of one service no longer closes or reopens the incident issue of another service.

This happened when a comment on the issue of the other service cited the name of the service of the run.

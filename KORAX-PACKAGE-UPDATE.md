# KORAX package update

- Retained the uploaded Arabic-first app interface and dark/green styling.
- Updated the Android application label to KORAX and package version to 1.1.1.
- Fixed cross-route fixture duplication: the same match returned by live and date endpoints is merged by normalized home/away teams and kickoff hour, preserving scores, crests, competition identifiers and detail availability.
- Added a regression test for duplicate fixtures returned with different provider IDs.
- The full Node test suite and Android build run before the package is published.
- Background push delivery remains unavailable until Firebase Cloud Messaging credentials and native setup are supplied; no fake notifications are enabled.

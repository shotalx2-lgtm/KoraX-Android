# KORAX package update

- Retained the uploaded Arabic-first app interface and dark/green styling.
- Updated the Android application label to KORAX and package version to 1.1.1.
- Fixed cross-route fixture duplication: the same match returned by live and date endpoints is now merged by normalized home/away teams and kickoff hour, while preserving scores, crests, competition identifiers and detail availability.
- Added a regression test that exercises different provider IDs for the same fixture.
- The package workflow executes the full Node test suite and syntax checks before Android compilation.
- Push delivery remains unavailable until Firebase Cloud Messaging credentials and native setup are supplied; no fake background notifications are enabled.

# StudyTrack - Sprint 3 Retrospective

## Achievements

- Extended the existing Lab 2 architecture.
- Implemented Firebase local backend.
- Created two demonstration accounts.
- Implemented server-managed task statuses.
- Demonstrated duplicate rejection.
- Demonstrated account isolation.
- Passed 21 Kotlin unit tests.
- Passed 11 Firestore security tests.
- Completed successful GitHub Actions CI.

## Verified CI Result

- Workflow run: 3
- Commit: 938dff7
- Date: 8 December 2026
- Duration: 3 minutes 31 seconds
- Result: Success

## Challenges and Solutions

### npm Certificate Error

Resolved using Windows system certificates.

### Blank Android Interface

Resolved by renaming the Application class
to avoid a Compose function naming conflict.

### Firebase Network Error

Resolved using ADB reverse port forwarding.

### Security Emulator Port Conflict

Resolved by assigning separate testing ports.

### GitHub Actions SDK Installation

Resolved by using platforms;android-37.0.

## Lessons Learned

- Test infrastructure independently of application code.
- Preserve working functionality during development.
- Use automated tests to validate access control.
- Maintain reproducible installation instructions.
- Record genuine evidence of implementation results.

## Future Improvements

- Persistent validation history.
- Stronger business-rule boundary testing.
- Additional usability-driven improvements.

## Outstanding Verification

Daily-limit tests, concurrent submissions,
edit revalidation and independent usability testing.
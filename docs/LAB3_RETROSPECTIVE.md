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

Daily-limit tests and concurrent submissions passed.
Edit revalidation passed. Usability results were recorded.

## Final Sprint Results - 8 December 2026

| Evaluation | Result |
|---|---|
| Kotlin unit tests | 21/21 passed |
| Firestore security tests | 11/11 passed |
| Business logic integration tests | 7/7 passed |
| Total automated tests | 39/39 passed |
| Extended CI | Successful |
| Recorded usability participants | 2 |
| Unassisted task success | 87.5% |
| Average satisfaction | 4.5/5 |

## Usability Findings

The recorded evaluation indicates positive satisfaction
and generally successful task completion.

One observed difficulty involved logging out without
assistance.

Recommended improvement:
Make the logout action more prominent and accessible.

This improvement is proposed, not yet implemented
or independently retested.

## Limitations

- Small usability evaluation sample.
- Production Firebase deployment was not tested.
- Deleting confirmed tasks can free daily quota.
- Participant requirement compliance must be verified.

## Conclusion

The core StudyTrack implementation is functional
in the tested local emulator environment.

The project includes reproducible backend setup,
automated validation, access control tests,
continuous integration and technical documentation.

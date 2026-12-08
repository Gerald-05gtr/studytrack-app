# StudyTrack - Software Architecture

## Architecture Diagram

```mermaid
flowchart TD
    A[Android Compose UI] --> B[ViewModels]
    B --> C[Repository Layer]
    C --> D[Firebase Authentication]
    C --> E[Cloud Firestore]
    E --> F[Cloud Function]
    F --> G[Business Validation]
    G --> E
    E --> C
```

## Task Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Confirmed: Valid task
    Pending --> Rejected: Invalid task
    Rejected --> Pending: Edit
    Confirmed --> Pending: Edit
```

## Business Rules

- Duplicate titles are checked case-insensitively.
- Duplicate detection uses a 24-hour creation window.
- Maximum 10 confirmed records per UTC day.
- Server-side transactions coordinate task validation.
- Rejection reasons are displayed in the Android UI.

## Security

- Firebase Authentication identifies users.
- Users can access their own tasks.
- Ownership fields cannot be reassigned.
- Clients cannot directly confirm or reject tasks.
- Reference categories are protected from client writes.

## Known Limitations

Deleting confirmed tasks frees daily capacity.
Duplicate detection depends on retained records.
Concurrency and daily-limit integration tests passed successfully.
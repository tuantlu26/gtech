# Ticket Status Flow Chart

## Visual Representation

```mermaid
flowchart TD
    A[Order Created] --> B[Ticket Created with ACTIVE Status]
    B --> C{Status Check}

    C -->|Customer Cancels| D[Update to CANCELLED]
    C -->|Customer Uses Ticket| E[Update to USED]
    C -->|System Check| F{Departure Time}

    F -->|Before Departure| G[Remains ACTIVE]
    F -->|After Departure| H[Auto Update to USED]

    D --> I[End State: CANCELLED]
    E --> J[End State: USED]
    G --> K[Can Still Be Cancelled or Used]
    H --> J

    style A fill:#e1f5fe
    style B fill:#f3e5f5
    style D fill:#ffebee
    style E fill:#e8f5e8
    style I fill:#ffcdd2
    style J fill:#c8e6c9
```

## Status Transition Matrix

| Current Status | Can Transition To | Conditions |
|----------------|-------------------|------------|
| ACTIVE | CANCELLED | Before departure time |
| ACTIVE | USED | Valid ticket, before/during departure |
| CANCELLED | None | Final state |
| USED | None | Final state |

## Key Business Rules

1. **ACTIVE** tickets can be cancelled or used
2. **CANCELLED** tickets cannot be reactivated
3. **USED** tickets represent completed journeys
4. System automatically marks ACTIVE tickets as USED after departure
5. Only ACTIVE tickets count towards seat availability

## Color Legend

- 🔵 **Blue**: Initial creation
- 🟣 **Purple**: Active state
- 🔴 **Red**: Cancelled state
- 🟢 **Green**: Used state
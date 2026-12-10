# Checklists and project records

## One-page brief

```text
Project / user:
Problem and intended outcome:
First complete user journey:
First-release scope:
Explicitly postponed:
Target devices and accessibility needs:
References and the properties to follow:
Constraints / data or asset ownership:
Success criteria:
Open decisions:
```

## Task card

```text
Type: Bug / Design adjustment / Feature
Goal:
Current behavior:
Expected behavior:
Environment / reproduction steps:
Must remain unchanged:
Acceptance checks:
Authorized actions: edit / commit / push target / deploy target
```

## Before accepting a milestone

- Does the complete user flow work, including failure and empty states?
- Is existing data preserved? Are destructive actions explicit?
- Are the changes limited to agreed scope?
- What tests passed, and what behavior do they cover?
- Did affected phone/desktop layouts get inspected?
- Which claims still need a real device or external service?
- Can I explain the change and see it in the diff?

## Before publishing

- Review diff and exclude secrets/private captures/unrelated files.
- Run the required checks; inspect the preview.
- Update relevant instructions, credits and context.
- Confirm target branch and deployment authorization.
- Verify remote commit, CI and deployed behavior; identify rollback path.

## Short context file

```text
Last updated:
Current branch / baseline commit / version:
What is shipped:
How to run / test / build:
Key source entry points:
Decisions and constraints:
Known bugs and unverified behavior:
Next requested milestone:
Later backlog:
```

## Decision log entry

```text
Date / decision:
Reason and tradeoff:
Affected behavior/data:
Revisit when:
```

Keep these short and current. Remove superseded claims or label them historical.

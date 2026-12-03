# Spec Delta

## ADDED Requirements

### Requirement: Catalog size warning
`node tools/catalog.js --check` SHALL print a warning, without failing, when CATALOG.md is estimated at more than 3,500 tokens (characters divided by four), naming the estimate and the budget.

#### Scenario: Catalog grown too long
- **WHEN** CATALOG.md has 20,000 characters
- **THEN** `--check` warns that it is about 5,000 tokens against a budget of about 3,000, and still exits 0 if the generated part is current

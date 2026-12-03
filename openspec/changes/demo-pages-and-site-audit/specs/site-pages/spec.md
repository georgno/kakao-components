# Spec Delta

## ADDED Requirements

### Requirement: Component audit lists every component
The styleguide's component audit (`<section id="audit">`) SHALL have one row per component in custom-elements.json, and a test SHALL fail when a component has no row.

#### Scenario: New component without a row
- **WHEN** a component is added and the styleguide's audit has no row for it
- **THEN** `node --test` fails and names the component

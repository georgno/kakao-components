# Spec Delta

## ADDED Requirements

### Requirement: Long pages skip off-screen sections
The style guide's sections, the changelog's releases and the demo pages' example cards SHALL use `content-visibility: auto` with a `contain-intrinsic-size: auto <estimate>` per kind of element, and SHALL be drawn as usual while pointed at, focused or holding an expanded control. Content at the top of a page and the site bar SHALL NOT be skipped. A page SHALL only get it where it shows the page sooner on throttled mobile without changing its behaviour. The rule SHALL stay in the site's page CSS, never in a component or in the CSS consumers load.

#### Scenario: Scrolling a long page
- **WHEN** the reader scrolls through the style guide, the changelog or a demo page
- **THEN** each section draws before it enters the viewport, components inside lay out as without skipping, and nothing visible shifts

#### Scenario: Jumping to a section
- **WHEN** the page opens with a `#fragment`, or the reader follows a toc or in-page link to a section far down
- **THEN** the page lands at the target as it did before

#### Scenario: Finding, printing, assistive technology
- **WHEN** the reader searches the page, prints it, or a screen reader lists its headings
- **THEN** skipped sections are found, printed and listed like the rest

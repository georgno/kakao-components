# Spec Delta

## ADDED Requirements

### Requirement: Direction
`direction` SHALL be `down`, `up`, `start` or `end` and set the side the cards behind peek out of the front card: below, above, towards the inline start or towards the inline end (following the writing direction), overriding the peek side given under Placement. Without it, or with another value, the direction SHALL follow `position` as before: `down` inline and in top corners, `up` in bottom corners.

#### Scenario: Existing stacks unchanged
- **WHEN** a page uses `position="bottom-right"` without `direction`
- **THEN** the cards peek out above the front card, as before

#### Scenario: Upward inline pile
- **WHEN** an inline stack has `direction="up"`
- **THEN** the cards behind peek out above the front card and the stack reserves the front card plus the peeks in the page flow

#### Scenario: Right to left
- **WHEN** a stack with `direction="end"` is inside `dir="rtl"`
- **THEN** the cards behind peek out to the left of the front card

### Requirement: Sideways pile
With `direction="start"` or `"end"` the cards behind SHALL be offset sideways by the peek per position, smaller by the scale step, tilted back around the vertical axis by the tilt and paler by the fade step, and SHALL show only their peeking strip. The stack SHALL be as tall as its front card and as wide as the front card plus the peeks; a card's width SHALL be the stack's width setting or the card's own width when it sets one.

#### Scenario: Three photos
- **WHEN** an inline stack with `direction="end"` and `--kakao-stack-width: 8rem` holds three `kakao-image` children with `ratio="1"`
- **THEN** the newest photo is in front at 8rem wide, two strips of the older photos peek out on its end side, and the stack is 8rem tall

### Requirement: Sideways expanding
Expanded with a sideways direction, the cards SHALL spread into a row in the peek direction with the gap between them, at full size. When that row would be wider than the stack's container, the cards SHALL overlap evenly just enough that the row fits; the stack SHALL never be wider than its container.

#### Scenario: Room enough
- **WHEN** the pointer moves onto a sideways pile of three 8rem photos in a 30rem wide container
- **THEN** the three photos stand side by side with the gap

#### Scenario: Narrow container
- **WHEN** the same pile is fanned out in a 14rem wide container
- **THEN** the photos overlap evenly, the last one ends at the container's edge, and nothing scrolls sideways

### Requirement: Image cards
A slotted `kakao-image` SHALL take the stack's card radius for its frame, skeleton and error state, so every photo in the pile has the same corners as the card shape the stack clips and shadows.

#### Scenario: Radius from outside
- **WHEN** `--kakao-stack-radius` is set to 10px on a pile of `kakao-image` children
- **THEN** every photo, also while loading, has 10px corners matching its shadow

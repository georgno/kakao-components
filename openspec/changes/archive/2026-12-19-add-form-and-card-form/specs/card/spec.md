## ADDED Requirements

### Requirement: Auto-wrapping a card in a form
`<kakao-card>` SHALL accept a boolean **`form`** attribute along with form attributes (`action`, `method`, `enctype`, `target`, `name`, `novalidate`, `autocomplete`, `no-summary`). When `form` is set on a connected `<kakao-card>` that is not already inside a `<form>` or `<kakao-form>`, the card SHALL wrap itself in a light-DOM `<kakao-form>` (when `kakao-form` is defined in `customElements`) or a plain `<form>` otherwise, forwarding those form attributes onto the wrapper. Reparenting the card into its wrapper SHALL be guarded so it does not double-initialize or trigger height-change animations.

#### Scenario: Card with form attribute and footer submit
- **WHEN** `<kakao-card form action="/save" method="post">` contains `<h3 slot="header">`, `<kakao-text-input name="title" required>`, and `<kakao-button slot="footer" type="submit" label="Save">`
- **THEN** the card is wrapped in a `<kakao-form>` (or `<form>`), `card.form` returns the `<form>`, every field and submit button belongs to that `<form>`, and the card's header, body, footer, glow, and corner-fit continue to work unchanged

#### Scenario: Already inside a form
- **WHEN** `<kakao-card form>` is placed inside an existing `<form>`
- **THEN** no nested `<form>` is created and `card.form` returns the enclosing `<form>`

#### Scenario: Removing the form attribute
- **WHEN** the `form` attribute is removed from a card that created its own wrapper
- **THEN** the card unwraps itself back to its original parent position and removes the generated wrapper

### Requirement: Optional enhancement dependency
`components/card/card.js` SHALL list `form` under `enhanced` (not `requires`) in its header `FILES` section so `card.js` continues to work standalone without loading `form.js`, while the loader (`shared/kakao.js`) brings in `form.js` automatically when resolving `kakao-card`.

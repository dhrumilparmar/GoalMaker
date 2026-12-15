# global-ui-feedback-and-security Specification

## Purpose

Defines global user feedback mechanisms (toast notifications and custom confirmation dialogs), consistent modal dismissal behavior, and HTML output sanitization against XSS.

## Requirements

### Requirement: Auto-dismissing toast notification banner
The application SHALL provide a fixed bottom-right toast banner (`#toast-banner`) with a green indicator dot that displays a message when triggered and automatically hides after `2600ms` (resetting the timer on consecutive triggers).

#### Scenario: Showing and auto-hiding a toast message
- **WHEN** an action triggers a toast notification with a message
- **THEN** `#toast-banner` becomes visible with the message text and hides automatically after `2600ms`

#### Scenario: Rapid consecutive toast notifications
- **WHEN** a second toast is triggered before the `2600ms` timer expires
- **THEN** the message updates immediately and the `2600ms` hide timer restarts

### Requirement: Custom confirmation modal replacing native confirm()
Destructive or confirmation-gated actions SHALL use `#modal-confirm` (displaying title, message, `Cancel` button, and danger-styled `Confirm` button `#confirm-yes-btn`) instead of browser-native `window.confirm()`.

#### Scenario: Confirming a gated action
- **WHEN** `#modal-confirm` is opened with a title, message, and confirmation callback and the user clicks `#confirm-yes-btn`
- **THEN** the modal closes and the confirmation callback executes

#### Scenario: Cancelling a gated action
- **WHEN** the user clicks `Cancel` in `#modal-confirm`
- **THEN** the modal closes without executing the confirmation callback

### Requirement: Unified modal dismissal across all four modals
All four application modals (`modal-create-goal`, `modal-create-ticket`, `modal-ticket-detail`, and `modal-confirm`) SHALL close when the user clicks the `✕` close button, clicks directly on the modal backdrop outside `.modal-dialog`, or presses the `Escape` key.

#### Scenario: Closing a modal via Escape key
- **WHEN** any of the four modals is open and the user presses `Escape`
- **THEN** all open modals close

#### Scenario: Closing a modal via backdrop click
- **WHEN** a modal is open and the user clicks on its `.modal-backdrop` element outside `.modal-dialog`
- **THEN** that modal closes, whereas clicking inside `.modal-dialog` leaves it open

### Requirement: HTML escaping for XSS sanitization
All user-supplied and portfolio-data strings interpolated into HTML templates SHALL pass through HTML escaping that converts `&`, `<`, `>`, and `"` into their corresponding HTML entities (`&amp;`, `&lt;`, `&gt;`, `&quot;`).

#### Scenario: Rendering a goal or ticket containing HTML special characters
- **WHEN** a user enters `<script>alert("xss")</script>` or `A & B` in a goal or ticket field and it is rendered into the DOM
- **THEN** the characters are escaped as HTML entities so no script executes and literal text is displayed safely

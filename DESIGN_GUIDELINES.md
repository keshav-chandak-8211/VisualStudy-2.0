# VisualStudy 2.0 — Design Guidelines

**Document type:** UI/UX and Visual Design Specification  
**Project:** VisualStudy 2.0  
**Status:** Initial design direction  
**Design approach:** Completely new visual identity

---

# 1. Design Vision

VisualStudy 2.0 must have a distinctive, polished and recognizable visual identity.

The application should feel like a thoughtfully designed educational product, not a generic AI dashboard or an ordinary administrative interface.

Its interface should make learning material the centre of attention.

The design must balance:
- Visual memorability.
- Readability.
- Ease of navigation.
- Professional appearance.
- Performance.
- Accessibility.

The design should support extended study sessions without becoming visually exhausting.

# 2. Complete Visual Redesign

VisualStudy 2.0 must be designed from scratch.

Do not copy or recreate the VisualStudy 1.0 interface.

This includes:
- Dashboard.
- Navigation.
- Workspace layout.
- PDF viewer.
- Chapter navigation.
- Diagram workspace.
- Diagram editor.
- Coverage checker.
- Recall interface.
- Settings.
- Color system.
- Typography.
- Component styling.

Previous product knowledge should be preserved, but previous visual implementation decisions are not binding.

# 3. Design Principles

## 3.1 Content First

Educational material must receive the most screen space.

Avoid excessive:
- Decorative cards.
- Empty dashboard widgets.
- Large headers.
- Unnecessary statistics.
- Repeated labels.
- Decorative gradients.

The interface should prioritize what the student is currently learning.

## 3.2 Visual Hierarchy

Important information should be immediately distinguishable.

Use:
- Typography.
- Spacing.
- Grouping.
- Contrast.
- Color.
- Shape.
- Position.

Do not rely exclusively on color to communicate meaning.

## 3.3 Consistency

Establish reusable design patterns for:
- Buttons.
- Inputs.
- Navigation.
- Dialogs.
- Cards.
- Toolbars.
- Panels.
- Notifications.
- Loading states.
- Error states.

Components should behave consistently across the application.

## 3.4 Purposeful Animation

Animations should communicate meaningful changes.

Examples:
- Opening a workspace.
- Switching between study sections.
- Generating learning material.
- Saving changes.
- Expanding a diagram panel.

Avoid unnecessary animations, excessive transitions and effects that reduce responsiveness.

Respect reduced-motion preferences.

# 4. Visual Identity

The exact visual identity is intentionally undecided.

Antigravity should explore distinctive directions rather than immediately selecting a generic SaaS template.

Potential design characteristics:
- Modern.
- Intelligent.
- Approachable.
- Academic without feeling outdated.
- Minimal without feeling empty.
- Visually expressive without becoming distracting.

The final identity should be coherent across all application modules.

Do not use excessive gradients, glassmorphism, glowing borders or decorative effects simply because they are fashionable.

# 5. Color System

Develop a complete semantic color system.

It should define:
- Primary colors.
- Secondary colors.
- Backgrounds.
- Surface colors.
- Text colors.
- Borders.
- Interactive states.
- Success states.
- Warning states.
- Error states.
- Information states.

Colors used inside learning diagrams may have a separate semantic system.

Diagram colors should communicate educational relationships and classifications consistently.

Do not rely on color alone to communicate diagram meaning.

The final palette must work in both light and dark modes.

# 6. Dark and Light Themes

Both themes are first-class product requirements.

## Dark mode

Priorities:
- Comfortable contrast.
- Clearly distinguishable surfaces.
- Readable text.
- Consistent component styling.
- No unexpected white backgrounds.
- No invisible borders or controls.
- Minimal unnecessary brightness.

## Light mode

Priorities:
- Clear visual hierarchy.
- Comfortable backgrounds.
- Readable typography.
- Appropriate contrast.
- Consistent component styling.

## Theme consistency

Every major interface component must be tested in both themes.

Avoid hardcoded colors inside individual components.

Use centralized design tokens or semantic theme variables.

Theme switching should not cause unnecessary component remounting or performance problems.

# 7. Typography

Typography should prioritize readability.

Requirements:
- Clear distinction between headings and body text.
- Comfortable paragraph spacing.
- Readable diagram labels.
- Consistent font weights.
- Appropriate line heights.
- Scalable text sizes.

Avoid excessively small text, especially inside generated diagrams.

Long educational explanations should remain readable without requiring unnecessary scrolling.

# 8. Application Layout

The exact layout is open for design exploration.

However, the following interface areas must be considered.

## 8.1 Dashboard

The dashboard should provide:
- Access to workspaces.
- Recent learning activity.
- Document access.
- Clear entry points for starting or continuing study.

Avoid turning the dashboard into an analytics-heavy control panel.

## 8.2 Workspace

The workspace should organize:
- Uploaded documents.
- Chapters.
- Topics.
- Generated learning material.
- Coverage information.
- Recall activities.

Navigation should remain predictable.

## 8.3 Learning Interface

The learning interface must prioritize educational content.

It should provide sufficient room for:
- Generated diagrams.
- Explanatory text.
- Source references.
- Related concepts.
- Navigation between topics.

Avoid squeezing diagrams into small cards when they need a larger canvas.

## 8.4 Diagram Editor

The editor should provide:
- A large working canvas.
- Clear selection states.
- Accessible editing controls.
- Context-sensitive tools.
- Undo and redo.
- Save status.
- Appropriate zoom and navigation controls.

The canvas should receive priority over secondary toolbars and panels.

## 8.5 Coverage Interface

Coverage results should be easy to understand.

Use clear distinctions between:
- Covered.
- Partially covered.
- Missing.

Provide direct access to the relevant source and learning material.

Do not communicate coverage through color alone.

## 8.6 Recall Interface

The recall experience should minimize distractions.

Questions, answer areas and feedback should receive the primary visual focus.

Avoid unnecessary dashboard-like elements during recall activities.

# 9. Diagram Visual Design

Generated educational diagrams require their own visual standards.

Requirements:
- Strong spatial organization.
- Clear labels.
- Meaningful relationships.
- Consistent visual grouping.
- Readable typography.
- Balanced spacing.
- Purposeful use of color.
- Minimal overlap.
- Appropriate visual density.

Different diagram types should have different visual treatments where necessary.

Do not force timelines, scientific structures, classifications and concept maps into identical layouts.

The visual engine should be capable of producing distinctive, memorable educational representations.

# 10. Responsive Design

Desktop is the primary development target.

However, the application should remain usable on smaller screens.

Requirements:
- Responsive navigation.
- Adaptable layouts.
- No accidental horizontal overflow.
- Readable content.
- Accessible controls.
- Appropriate diagram scaling.

The diagram editor may use a simplified mobile experience if a full editing experience is impractical.

Do not sacrifice desktop quality merely to force identical layouts across every screen size.

# 11. Interaction Design

Every interactive component should provide appropriate feedback.

Examples:
- Hover states.
- Focus states.
- Active states.
- Disabled states.
- Loading states.
- Success feedback.
- Error feedback.

Controls must have clear purposes.

Avoid:
- Ambiguous icons.
- Hidden essential functionality.
- Excessive nested menus.
- Unnecessary confirmation dialogs.
- Interactions that require excessive clicks.

Important actions should be easy to discover.

# 12. Loading, Empty and Error States

Design all application states, not just the ideal completed interface.

Examples:
- No workspaces.
- No uploaded PDFs.
- PDF processing.
- AI generation.
- Empty chapter.
- No generated visuals.
- No coverage results.
- Failed upload.
- Failed generation.
- Network interruption.
- Saving changes.

Loading states should communicate progress where possible.

Avoid indefinite spinners without useful information.

Empty states should guide students toward the next meaningful action.

Error messages should explain what happened and what can be done next.

# 13. Accessibility

The interface should support:
- Keyboard navigation.
- Visible focus indicators.
- Sufficient color contrast.
- Clear labels.
- Appropriate semantic structure.
- Screen-reader-friendly controls where practical.
- Reduced-motion preferences.

Do not use color as the only way to convey important information.

# 14. Performance and Visual Quality

Visual quality must not come at the cost of responsiveness.

Pay particular attention to:
- Large diagrams.
- Canvas rendering.
- Theme switching.
- Complex layouts.
- Repeated component rendering.
- Animations.
- Large PDF documents.

Use appropriate rendering and state-management strategies.

Avoid unnecessary dependencies and heavyweight visual effects.

# 15. Design System

Establish a reusable design system containing:
- Color tokens.
- Typography tokens.
- Spacing scale.
- Border and radius conventions.
- Shadows.
- Component variants.
- Interactive states.
- Theme variables.

Use shared components where appropriate.

Avoid creating many slightly different versions of the same component.

The design system should remain easy to maintain and extend.

# 16. Design Approval Process

Before committing to a final visual direction:

1. Explore a small number of genuinely distinct design directions.
2. Explain the reasoning behind each direction.
3. Create a representative visual prototype or mockup.
4. Demonstrate the proposed direction in both light and dark themes.
5. Allow the user to review and request adjustments.
6. Obtain approval before applying the visual system throughout the application.

Do not generate the entire application UI before its visual direction is approved.

# 17. Non-Negotiable Design Principles

1. VisualStudy 2.0 must have a completely new interface.
2. Educational content takes priority over decoration.
3. Diagrams must receive sufficient screen space.
4. Dark and light themes must both work properly.
5. Performance is part of design quality.
6. Components must behave consistently.
7. Accessibility must be considered from the beginning.
8. The interface must not resemble a generic AI dashboard.
9. Visual design must support the learning experience.
10. The user approves the final visual direction.

---

# 18. Instructions to the Design and Development Agent

Use this document together with `PROJECT_CONTEXT.md`, `PRODUCT_REQUIREMENTS.md` and `FEATURE_SPECIFICATIONS.md`.

Do not assume the previous application's appearance should be preserved.

Explore the visual identity from scratch.

Prioritize the actual educational experience over decorative interface elements.

The most important design question is:

**Does this interface make learning easier, clearer and more engaging without distracting from the educational material?**

If not, reconsider the design.
---
name: IEPilot Design System
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#474555'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#787587'
  outline-variant: '#c8c4d8'
  surface-tint: '#5543e0'
  primary: '#5442df'
  on-primary: '#ffffff'
  primary-container: '#6d5ef9'
  on-primary-container: '#ffffff'
  inverse-primary: '#c5c0ff'
  secondary: '#006c47'
  on-secondary: '#ffffff'
  secondary-container: '#99f2c2'
  on-secondary-container: '#08714b'
  tertiary: '#815400'
  on-tertiary: '#ffffff'
  tertiary-container: '#a26b00'
  on-tertiary-container: '#ffffff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e4dfff'
  primary-fixed-dim: '#c5c0ff'
  on-primary-fixed: '#140067'
  on-primary-fixed-variant: '#3c21c8'
  secondary-fixed: '#9cf5c5'
  secondary-fixed-dim: '#80d8aa'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005235'
  tertiary-fixed: '#ffddb3'
  tertiary-fixed-dim: '#ffb951'
  on-tertiary-fixed: '#291800'
  on-tertiary-fixed-variant: '#633f00'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display:
    fontFamily: Quicksand
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Quicksand
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Quicksand
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  headline-lg-mobile:
    fontFamily: Quicksand
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 20px
  lg: 32px
  xl: 48px
  margin-mobile: 16px
  margin-desktop: 40px
  gutter: 16px
---

## Brand & Style
The brand personality is that of a "supportive co-navigator"—intelligent and efficient, yet deeply empathetic and approachable. Designed specifically for Special Education teachers, the UI must alleviate cognitive load rather than add to it. 

The aesthetic identity is **Modern Soft-Minimalism**. It draws the friendly, gamified warmth of Duolingo, the clinical yet human clarity of Apple Health, and the structured utility of Notion. The interface prioritizes high legibility and large touch targets to accommodate busy, mobile-first environments. Visuals should feel buoyant and optimistic, utilizing "squishy" geometry and gentle transitions to reduce the perceived stress of administrative tasks.

## Colors
The palette is rooted in a calming "IEPilot Purple" that signals intelligence and modern capability. This is balanced by "Growth Green" (Secondary) for progress-related elements and "Insight Orange" (Accent) for highlights and AI-driven suggestions.

- **Primary (#6D5EF9):** Use for main actions, active states, and brand iconography.
- **Surface Strategy:** Use absolute White (#FFFFFF) for cards against the Off-White (#F8F9FC) background to create a clear "layering" effect without needing heavy borders.
- **Functional Tinting:** Success, Warning, and Error states use soft, pastel backgrounds with high-contrast text to maintain an accessible, non-threatening tone even when alerts are necessary.

## Typography
The typography system uses a dual-font approach to balance personality with readability. 

**Quicksand** is reserved for headlines and large display text; its rounded terminals reinforce the friendly, accessible brand voice. 

**Inter** is used for all body copy, inputs, and labels. While Inter is naturally more systematic, it should be implemented with a slightly higher line-height (1.5x) to ensure legibility when teachers are reviewing dense IEP (Individualized Education Program) documentation on mobile devices. All weights above 600 in Inter should utilize a slight corner rounding if the rendering engine permits, to match the Quicksand aesthetic.

## Layout & Spacing
The layout follows a **Fluid Mobile-First** model. On mobile devices, the system uses a 16px side margin. On larger screens, content is centered within a maximum width container (800px for focused tasks, 1200px for dashboards).

A strict 8px grid governs all spacing. Elements are grouped using generous "breathing room" (20px - 32px) to prevent the interface from feeling cluttered. Touch targets (buttons, links, toggles) must never be smaller than 48x48px to accommodate rapid, on-the-go interaction in a classroom setting.

## Elevation & Depth
Depth is created through **Ambient Shadows** rather than lines. This system avoids borders whenever possible to keep the interface feeling "open."

- **Level 0 (Background):** #F8F9FC.
- **Level 1 (Cards/Sheets):** White surface with a very soft, diffused shadow: `0px 4px 20px rgba(109, 94, 249, 0.08)`. The shadow is slightly tinted with the primary purple to maintain vibrance.
- **Level 2 (Floating/Modals):** A more pronounced shadow to indicate interactivity: `0px 12px 32px rgba(0, 0, 0, 0.12)`.
- **Active State:** When a card is tapped, it should physically "sink" (scale 0.98x) rather than just change color.

## Shapes
The shape language is "Full-Rounded." There are no sharp corners in the design system. 

Standard components (Cards, Inputs) use a **16px (1rem)** radius. Large containers or secondary buttons use a **24px (1.5rem)** radius. Primary action buttons and the Floating Action Button (FAB) use **Pill-shaped** (fully rounded) geometry to signify their primary importance and high-touch nature.

## Components

### Buttons
- **Primary:** Pill-shaped, Primary Purple background, White text. High-contrast and bold.
- **Secondary:** Pill-shaped, light tint of Primary (#6D5EF9 at 10% opacity) with Primary colored text.
- **AI Action:** A special gradient button (Primary to Secondary) with a "Spark" icon to indicate AI generation features.

### Memory-style Cards
Modeled after Apple Health, these cards contain "bitesized" student data. They feature a 16px border radius, no border, and a subtle Level 1 shadow. Header text within cards should be Quicksand SemiBold.

### Progress Rings
Used for tracking IEP goal completion. Use the Secondary Green for completed segments and a light gray for the track. Center the percentage or a "check" icon in the middle.

### Input Fields
Inputs should have a light-gray fill (#F1F5F9) and no border in their default state. On focus, they transition to a White background with a 2px Primary Purple border.

### Floating AI Assistant (The Pilot)
A persistent circular button in the bottom right corner. It features the "Abstract Bird/Spark" logo. On tap, it expands using a "Spring" animation into a chat interface or a list of suggested "Quick Actions."

### Chips/Tags
Small, highly rounded (Pill) containers used for student categories (e.g., "Speech," "Behavioral"). Use low-saturation background tints to avoid visual noise.
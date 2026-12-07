# QR Adventure Studio 1.0
## Editor, Validator and Authoring Tool Specification

Version: 1.0

Status: Design Specification

Related Specification:
QR Adventure Engine Specification 1.0

---

# 1. Purpose

## 1.1 Objective

QR Adventure Studio is a desktop application used to create, edit, validate, test and export Adventures compatible with the QR Adventure Engine Specification.

The Studio allows non-technical users to create Adventures without understanding:

- YAML
- Runtime internals
- Validation internals
- State management
- Engine implementation details

The Studio generates valid Adventure Packages automatically.

---

## 1.2 Target Audience

The Studio is designed for:

- Teachers
- Museum Curators
- Tour Organizers
- LARP Organizers
- Story Authors
- Game Designers
- Educational Content Creators

The Studio is not intended primarily for software developers.

---

# 2. Design Philosophy

## 2.1 Core Principle

```text
Authors create stories.

The Studio creates data.
```

Authors interact with:

- Locations
- Story Elements
- Gameplay Logic
- QR Mappings

Authors never directly edit:

```yaml
event_id:
required_condition:
actions:
conditions:
flags:
```

The Studio generates these structures automatically.

---

## 2.2 User Experience Principles

The Studio must be:

```text
Visual
Discoverable
Safe
Beginner Friendly
Deterministic
```

The Studio must minimize:

```text
Technical Terminology
Manual Configuration
Validation Complexity
```

---

# 3. Product Architecture

## 3.1 Functional Architecture

```text
Author
     ↓
Studio UI
     ↓
Project Model
     ↓
Validation Engine
     ↓
Runtime Simulator
     ↓
Adventure Package Generator
     ↓
YAML Export
```

---

## 3.2 Editing Model

The Adventure Package YAML is not the editing format.

The Studio uses:

```text
Internal Project Model
```

for authoring.

The YAML representation is generated during export.

---

# 4. Project System

## 4.1 Project File

The Studio stores Adventures as:

```text
.adventure
```

files.

Project files contain editor-oriented structures.

---

## 4.2 Project Metadata

Projects contain:

```text
Adventure Name
Description
Version
Author
Created Date
Last Modified Date
```

---

# 5. Application Layout

## 5.1 Main Window

```text
┌─────────────────────────────────────────────┐
│ Toolbar                                     │
├──────────────┬──────────────────────────────┤
│ Navigation   │ Workspace                    │
│ Panel        │                              │
├──────────────┴──────────────────────────────┤
│ Validation Status Bar                       │
└─────────────────────────────────────────────┘
```

---

## 5.2 Layout Regions

### Toolbar

Contains:

```text
New
Open
Save
Undo
Redo
Validate
Playtest
Export
```

### Navigation Panel

Contains:

```text
Adventure
Locations
Objects
Items
Monsters
Events
Conditions
Timers
QR Codes
Validation
Playtest
Export
```

### Workspace

Displays the active module editor.

### Status Bar

Displays:

```text
Errors
Warnings
Project Status
```

---

# 6. Adventure Dashboard

## Purpose

Provides project overview.

---

## Displays

```text
Adventure Name

Version

Content Statistics

Validation Status

Recent Issues
```

---

## Content Statistics

Displays counts for:

```text
Locations
Objects
Items
Monsters
Events
Conditions
Timers
QR Codes
```

---

## Primary Actions

```text
Validate Adventure

Start Playtest

Export Package
```

---

# 7. Location Designer

## Purpose

Create and edit Rooms.

---

## Location List

Displays:

```text
Location Name

Availability Status

QR Assignment Status
```

---

## Location Editor

Editable fields:

```text
Name

Description

Image

Availability
```

---

## Availability Modes

```text
Always Available

Condition Required
```

Condition selection uses a dropdown interface.

The Studio generates internal references automatically.

---

# 8. Object Designer

## Purpose

Create interactive Objects.

---

## Editable Fields

```text
Name

Description

Location

Associated Event

Image
```

---

## UX Requirement

Authors select Events from lists.

Internal event identifiers are hidden.

---

# 9. Item Designer

## Purpose

Create collectible Items.

---

## Editable Fields

```text
Name

Description

Image
```

---

## Item Effects

Supported modifiers:

```text
HP Modifier

Damage Modifier
```

The Studio automatically creates Item Modifier definitions.

---

# 10. Monster Designer

## Purpose

Create Combat encounters.

---

## Editable Fields

```text
Name

Description

Image

HP

Damage

Rewards
```

---

## Rewards

Supported rewards:

```text
Score
Items
Flags
```

---

# 11. Event Designer

## Purpose

Create Event workflows.

---

## Event Structure

Events contain ordered Actions.

---

## Visual Representation

```text
Event

 ├─ Action
 ├─ Action
 └─ Action
```

---

## Supported Actions

```text
Add Item
Remove Item
Set Flag
Clear Flag
Modify HP
Modify Damage
Modify Score
Start Timer
Stop Timer
Move To Room
```

---

## Interaction Model

Actions support:

```text
Create
Delete
Reorder
Copy
Paste
```

---

# 12. Condition Designer

## Purpose

Create gameplay conditions.

---

## Condition Builder

Conditions use a visual builder.

Users never edit logical expressions manually.

---

## Supported Condition Nodes

```text
Has Item

Flag Is True

Flag Is False

AND

OR

NOT
```

---

## Example

```text
Has Item (Bronze Key)

AND

Flag Is True (Gate Open)
```

---

# 13. Timer Designer

## Purpose

Create Timer Definitions.

---

## Editable Fields

```text
Name

Duration

Triggered Event
```

---

## Timer Model

Authors select Events through UI controls.

Internal references are generated automatically.

---

# 14. QR Manager

## Purpose

Manage QR code assignments.

---

## Displays

```text
QR Identifier

Target Entity

Preview
```

---

## Actions

```text
Generate QR

Print QR

Export PDF

Bulk Generate
```

---

# 15. Flow Graph View

## Purpose

Visualize Adventure logic.

---

## Node Types

```text
Locations

Objects

Events

Conditions

Monsters

Timers
```

---

## Relationships

```text
Triggers

Unlocks

Requires

Creates
```

---

## Use Cases

```text
Adventure Review

Debugging

Design Planning
```

---

# 16. Validation Center

## Purpose

Display beginner-friendly validation results.

---

## Rule

Validation errors must be translated into plain language.

---

## Example

Instead of:

```text
MISSING_ROOM
```

Display:

```text
The location "Ancient Crypt"
references a room that does not exist.
```

---

## Validation Categories

```text
Structure

References

Conditions

Events

Navigation

Combat

QR Codes
```

---

## Validation Actions

```text
Fix Automatically

Navigate To Problem

Show Explanation
```

---

# 17. Playtest Mode

## Purpose

Execute Adventures using actual Runtime logic.

---

## Runtime Simulator

The simulator uses the same rules as the Engine Runtime.

---

## Displays

```text
Current Location

Inventory

Flags

Timers

Score

HP

Damage
```

---

## Supported Operations

```text
QR Simulation

Location Navigation

Object Interaction

Combat

Timer Execution

Event Execution
```

---

# 18. Export Center

## Export Requirement

Export is allowed only if:

```text
Validation Passed
```

---

## Export Formats

```text
Adventure Package YAML

Adventure ZIP

QR Set PDF
```

---

## Export Workflow

```text
Validate
      ↓
Generate Package
      ↓
Generate QR Assets
      ↓
Export
```

---

# 19. AI Authoring Assistant

## Purpose

Assist users with content creation.

---

## Example Prompt

```text
Create a fantasy dungeon adventure
with 10 locations,
5 monsters,
and 3 endings.
```

---

## Generated Content

The AI may generate:

```text
Locations

Objects

Items

Events

Conditions

Monsters

Timers

QR Mappings
```

---

## Constraints

Generated content must pass Validation.

Generated content must conform to the Adventure Engine Specification.

---

# 20. Accessibility

The Studio must support:

```text
Light Theme

Dark Theme

Keyboard Navigation

High Contrast Mode

Screen Reader Support

Scalable Fonts
```

---

# 21. Technology Requirements

## Preferred Stack

Frontend:

```text
Flutter Desktop
```

Backend:

```text
.NET
```

Project Storage:

```text
JSON
```

Export Format:

```text
YAML
```

---

## Supported Platforms

```text
Windows

macOS

Linux
```

---

# 22. Non-Goals

The Studio is not:

```text
A YAML Editor

A Code Editor

A Scripting Environment

A Runtime Replacement
```

Users should never be required to understand Adventure Package internals.

---

# 23. Studio Design Principle

```text
Authors create adventures.

The Studio creates data.
```

The Studio exists to transform stories into valid Adventure Packages while hiding implementation complexity from the author.

---

End of QR Adventure Studio 1.0 Specification
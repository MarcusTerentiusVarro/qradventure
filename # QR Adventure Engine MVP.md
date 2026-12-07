# QR Adventure Engine MVP
## Technical Specification v1.0

Status: Draft  
Audience: Software Developers, AI Coding Agents, System Architects

---

# 1. Overview

## 1.1 Purpose

The QR Adventure Engine is a location-based adventure game platform that combines physical exploration with digital storytelling.

Players interact with the game world primarily by scanning QR codes placed at real-world locations.

The MVP focuses on simplicity, maintainability, offline operation, and adventure design flexibility.

The goal is not to provide a generic RPG framework, but a reusable platform for creating narrative adventures that can be played during events, camps, exhibitions, museums, educational programs, or similar activities.

---

## 1.2 Design Goals

The MVP is designed around the following principles.

### Physical World First

The game world exists primarily in physical space.

The system does not attempt to simulate movement, coordinates, navigation, or geography.

A QR code scan is considered proof that the player has physically reached a location or object.

QR scanning is the only location validation mechanism used by the MVP.

### Offline First

After downloading an adventure package, gameplay should require no internet connection.

Adventure content, assets, game rules, and player progress are stored locally on the device.

Internet access may be used for adventure distribution, but never required for gameplay.

Future versions may introduce optional synchronization features.

### Single-Player State

The MVP is designed around independent single-player adventures.

Multiple players may participate in the same event and play the same adventure, but each maintains a completely isolated game state.

Player actions never affect another player's world state in the MVP.

### Minimal World Model

The world state should remain as simple as possible.

Adventure progression should primarily be represented through:

- Inventory
- Flags
- Timers

All narrative progression mechanisms should ultimately map to these structures.

### Story-Centric Design

The platform is intended for narrative adventures.

Combat, scoring, progression, and item systems exist to support storytelling rather than replace it.

The player should experience a story, not a collection of mechanics.

### Author Simplicity

Adventure authors should be able to create content without writing application code.

Adventures should be defined using declarative content files.

A future visual editor may generate those files automatically.

---

## 1.3 Non-Goals

The MVP intentionally does not support:

- GPS tracking
- Shared world state
- Real-time multiplayer
- Character classes
- Complex RPG statistics
- Skill trees
- Dialogue trees
- Dynamic NPC AI
- Open-world simulation
- Permanent player-to-player interaction

These features may be explored in future versions.

---

## 1.4 Core User Flow

```text
Download Adventure
        ↓
Scan QR Code
        ↓
Resolve Entity
        ↓
Evaluate Conditions
        ↓
Apply Events
        ↓
Render Narrative
        ↓
Update Player State
        ↓
Persist Save
```

---

## 1.5 MVP Feature Set

The MVP supports:

- Adventures
- Rooms
- Objects
- Items
- Inventory management
- Flags
- Timers
- Events
- Conditions
- Gates
- Monsters
- Combat
- Hospital system
- Scoring
- Random encounters
- Save/Resume
- Offline gameplay

---

## 1.6 Terminology

| Term | Meaning |
|--------|--------|
| Adventure | Independent game package |
| Room | Playable location |
| Object | Interactive world element |
| Item | Inventory object |
| Event | State-changing action |
| Flag | Boolean state marker |
| Timer | Time-based state marker |
| Gate | Progression restriction |
| Encounter | Dynamic event or combat |
| Monster | Combat entity |
| Hospital | Recovery location after player death |

---

## 1.7 State Philosophy

The engine should maintain as little mutable state as possible.

Adventure progression should primarily be represented using:

```yaml
world_state:
  inventory: []
  flags: {}
  timers: {}
```

Additional player-specific state may include:

```yaml
player_state:
  hp: 10
  score: 15
  recovery_status: active
```

Room descriptions, available actions, combat outcomes, and story progression should be derived from these structures.

---

## 1.8 Persistence Philosophy

Player progress must survive:

- application restart
- device reboot
- temporary offline usage

Adventure content is immutable.

Player progress is mutable.

Adventure data and player save data should remain physically separated.

---

## 1.9 Adventure Package Philosophy

An adventure is a self-contained package.

An adventure package contains:

- narrative content
- rooms
- objects
- items
- monsters
- event definitions
- game rules
- media assets
- QR mappings

The package should be installable, playable, completed, archived, and replayed independently.

The MVP assumes adventures are independent units.

Future versions may support campaign structures composed of multiple adventures.

---

## 1.10 Reference Adventure

The reference adventure used throughout this specification is:

```text
The Black Tower
```

It provides examples for:

- rooms
- item acquisition
- progression gates
- combat
- timers
- scoring
- ending conditions

and serves as the canonical MVP implementation example.

---

## 1.11 Success Criteria

A compliant MVP implementation should allow an author to:

1. Define an adventure using declarative content files.
2. Distribute the adventure through a QR-based entry point.
3. Allow players to play entirely offline.
4. Manage inventory, flags, timers, HP, hospital recovery, and score.
5. Create and maintain adventures without modifying application code.
6. Complete a full narrative adventure using only the provided engine features.

---

End of Chapter 1.

# 2. Architecture

## 2.1 Architectural Principles

The QR Adventure Engine MVP is designed around a small number of loosely coupled components.

The architecture prioritizes:

- offline gameplay
- simple deployment
- data-driven adventure design
- deterministic game logic
- minimal runtime dependencies

The engine executes adventures without requiring custom programming for individual stories.

Adventure authors create content.

The runtime executes content.

---

## 2.2 Platform Decision

The MVP shall be implemented as a Progressive Web Application (PWA).

The platform must provide a single codebase that operates on:

- Android devices
- iOS devices
- desktop browsers (optional for testing and administration)

The application shall support installation from the browser and provide an app-like user experience.

### Rationale

A PWA architecture provides:

- cross-platform compatibility
- offline operation
- QR-based onboarding
- minimal deployment overhead
- simplified maintenance

The project does not require platform-specific capabilities that justify native mobile applications.

### Offline Requirements

The PWA must remain fully functional after adventure installation.

Gameplay must not require:

- internet connectivity
- mobile network access
- venue Wi-Fi

The following capabilities must be available offline:

- adventure content
- game rules
- save data
- images and other assets
- QR-driven gameplay

### Storage Requirements

The implementation should use browser-provided persistent storage.

Recommended technologies:

- IndexedDB for save data
- Service Workers for offline caching

Specific implementation details may vary provided functional requirements are met.

### Native Applications

Native Android and iOS applications are explicitly out of scope for the MVP.

Future versions may introduce native wrappers if advanced device integration becomes necessary.

---

## 2.3 High-Level Architecture

```text
┌─────────────────────┐
│ Adventure Package   │
│ (YAML + Assets)     │
└──────────┬──────────┘
           │
           ▼

┌─────────────────────┐
│ QR Resolver         │
└──────────┬──────────┘
           │
           ▼

┌─────────────────────┐
│ Game Runtime        │
└──────────┬──────────┘
           │
  ┌────────┼────────┐
  ▼        ▼        ▼

Conditions Events Renderer

  │        │
  ▼        ▼

State Store

  │
  ▼

Save System
```

The Adventure Package contains all game content.

The QR Resolver translates scanned QR codes into game entities.

The Runtime evaluates rules and applies state changes.

The Renderer transforms game state into player-visible content.

The Save System persists player progress.

---

## 2.4 Runtime Platform Components

The PWA runtime consists of the following platform-level components.

```text
PWA Client
│
├── Camera Interface
├── QR Decoder
├── QR Resolver
├── Game Runtime
├── State Store
├── Save Store
└── Renderer
```

### Camera Interface

Provides access to the device camera.

Responsibilities:

- request user permission
- capture video stream
- provide frames for QR decoding

### QR Decoder

Transforms camera images into QR payloads.

Responsibilities:

- decode QR content
- forward decoded result to QR Resolver

### State Store

The State Store is the single authoritative source of runtime state.

All gameplay systems must read from and write to the State Store.

No component may maintain independent gameplay state.

---

## 2.5 Adventure Package Structure

An adventure is distributed as a self-contained package.

The exact file layout is implementation-specific, but a logical structure similar to the following is expected.

```text
black_tower/

├── adventure.yaml
├── rooms/
├── objects/
├── items/
├── monsters/
├── assets/
│   ├── images/
│   └── audio/
└── qr/
```

Adventure packages contain:

- metadata
- content definitions
- gameplay rules
- media assets
- QR mappings

The package must be fully playable without access to remote resources.

---

## 2.6 QR Identifier Model

QR codes identify entities within an installed adventure.

The MVP does not require network-based QR resolution.

Recommended format:

```text
engine://room/crypt
engine://room/library
engine://object/ancient_book
engine://object/stone_statue
```

The resolver converts QR identifiers into internal entity references.

QR codes contain identifiers only.

Narrative content and game logic remain inside the adventure package.

---

## 2.7 Adventure Installation Flow

The player acquires an adventure through a dedicated installation QR code.

Installation flow:

```text
Scan Install QR
        ↓
Download Package
        ↓
Validate Package
        ↓
Store Locally
        ↓
Create Save Slot
        ↓
Ready To Play
```

After installation the package is available completely offline.

---

## 2.8 Major Components

### Adventure Package

Represents a complete playable adventure.

Contains:

- rooms
- objects
- items
- monsters
- timers
- events
- assets
- metadata

The package is immutable during gameplay.

### QR Resolver

Responsible for translating scanned QR codes into game entities.

Example:

```text
engine://room/crypt
```

or

```text
engine://object/ancient_book
```

The resolver itself contains no game logic.

Its only responsibility is entity identification.

### Game Runtime

The runtime is the central engine component.

Responsibilities:

- load entities
- evaluate conditions
- determine available actions
- execute events
- update state
- trigger encounters

All gameplay passes through the runtime.

### Condition Engine

Evaluates whether something is available.

Examples:

```text
Does player own Bronze Key?
```

```text
Has guard already been defeated?
```

Conditions never modify state.

They are read-only.

### Event Engine

Responsible for state modification.

Examples:

```text
Add Item
Remove Item
Set Flag
Start Timer
Modify HP
Modify Score
```

Events are the primary mechanism by which adventures affect player progression.

### Renderer

Transforms game data into player-visible output.

Examples:

- room description
- object description
- combat result
- victory message
- failure message

The renderer should not contain game rules.

It only presents information.

### Save System

Persists player progress.

Responsibilities:

- loading saves
- saving progress
- crash recovery
- adventure resume

Saving should occur automatically after state modifications.

---

## 2.9 Runtime Data Flow

### Room Scan Example

```text
Player scans QR
        ↓
QR Resolver
        ↓
Room Found
        ↓
Evaluate Conditions
        ↓
Execute Entry Events
        ↓
Render Room
        ↓
Update Save
```

Each stage must complete before the next begins.

---

## 2.10 Separation of Responsibilities

The architecture deliberately separates content from engine behavior.

### Content

Defined by adventure authors.

Examples:

```yaml
rooms
items
events
descriptions
```

### Engine

Implemented by developers.

Examples:

```text
combat resolution
timer processing
save handling
condition evaluation
```

Authors should never modify engine code.

Engine developers should never need to modify adventure content.

---

## 2.11 Event Execution Model

The MVP uses a deterministic event model.

All events execute synchronously.

Example:

```text
Scan Room
        ↓
Grant Key
        ↓
Set Flag
        ↓
Update Score
        ↓
Save State
```

Event execution order must be predictable and reproducible.

The engine must not rely on asynchronous gameplay events.

This simplifies debugging, testing, and content authoring.

---

## 2.12 Asset Handling

Assets are optional resources attached to adventure content.

Examples:

- images
- illustrations
- sound files
- maps

Assets must be bundled inside the adventure package.

Runtime access to external resources should not be required.

---

## 2.13 Offline Execution Model

The MVP must execute entirely on-device.

Gameplay must remain functional when:

- internet is unavailable
- venue Wi-Fi is unavailable
- mobile network is unavailable

The only required external interaction is the initial adventure acquisition.

After installation:

```text
Adventure Package
+
Local Save
=
Complete Playability
```

---

## 2.14 Security Model

The MVP is not intended to be cheat-resistant.

Players physically possess their devices and control the client.

The engine assumes cooperative gameplay.

Examples of unsupported guarantees:

- preventing QR sharing
- preventing save modification
- preventing package inspection

The purpose of the engine is storytelling, not competitive integrity.

Future versions may introduce optional validation mechanisms.

---

## 2.15 Adventure Lifecycle

```text
Adventure Installed
        ↓
Adventure Started
        ↓
Player Progress
        ↓
Adventure Completed
        ↓
Adventure Archived
        ↓
Adventure Restarted (optional)
```

Each stage should be supported by the runtime.

---

## 2.16 Adventure Versioning

Installed adventure packages are immutable.

An installed package must not change during gameplay.

If content is updated, the update is treated as a new adventure version.

Example:

```text
Black Tower v1.0
Black Tower v1.1
```

Migration between versions is outside the scope of the MVP.

---

## 2.17 Future Extension Points

The architecture should allow future support for:

- puzzle systems
- map systems
- campaign structures
- team play
- synchronized multiplayer
- dialogue systems
- NPC systems

These features must remain optional and must not complicate the MVP runtime.

---

## 2.18 Architectural Constraint

The most important architectural requirement is:

```text
Adventure content must remain data.

Game behavior must remain code.
```

A valid implementation should be able to load a newly authored adventure package without recompilation, deployment changes, or engine modifications.

---

End of Chapter 2.

# 3. Domain Model

## 3.1 Purpose

This chapter defines the canonical domain entities of the QR Adventure Engine MVP.

The domain model describes the structure of adventure content and the relationships between gameplay entities.

Runtime state, persistence, save-game structures, and execution behavior are intentionally excluded from this chapter and are defined later in the specification.

The goal of the domain model is to establish a stable conceptual foundation for both adventure authors and engine developers.

---

## 3.2 Domain Overview

The MVP intentionally uses a small set of domain entities.

```text
Adventure
│
├── Rooms
├── Objects
├── Items
├── Monsters
├── Events
├── Timers
├── QR Mappings
└── Assets

Conditions
      ↓

Gates
      ↓

Progression
```

All gameplay content is ultimately built from these entities.

---

## 3.3 Entity Identity

All entities must have a unique identifier within an Adventure.

Examples:

```yaml
room:
  id: crypt
```

```yaml
object:
  id: ancient_book
```

Identifiers are used as cross-references throughout the adventure package.

Identifiers should remain stable across adventure versions whenever possible.

---

## 3.4 Adventure

### Definition

An Adventure is the highest-level content unit of the system.

It represents a complete playable experience.

### Responsibilities

An Adventure contains:

- locations
- interactive objects
- progression logic
- events
- monsters
- timers
- QR mappings
- media assets
- metadata

### Metadata

Adventure metadata may contain:

- title
- author
- version
- description
- language

### Characteristics

An Adventure is:

- installable
- playable
- completable
- replayable

### Example

```yaml
adventure:
  id: black_tower
  title: The Black Tower
```

---

## 3.5 Room

### Definition

A Room represents a playable location.

A Room is the primary exploration entity of the engine.

The term "Room" is conceptual and does not imply an actual room.

### Examples

- corridor
- courtyard
- crypt
- tower
- forest clearing
- cave

### Responsibilities

A Room may:

- display narrative
- trigger events
- start encounters
- provide navigation options
- reference interactive objects

### Characteristics

A Room:

- has a unique identifier
- has at least one narrative description
- may change based on world state

### Example

```yaml
room:
  id: crypt
  title: Ancient Crypt
```

---

## 3.6 Object

### Definition

An Object is an interactive world element.

Objects are represented by their own QR identifiers and may be inspected independently from Rooms.

### Examples

- statue
- chest
- altar
- bookshelf
- switch

### Responsibilities

Objects may:

- reveal information
- grant items
- start encounters
- trigger events

### Characteristics

Objects never enter inventory.

Objects remain part of the world.

Objects may be associated with one or more Rooms.

### Example

```yaml
object:
  id: ancient_book
```

---

## 3.7 Item

### Definition

An Item is a collectible object that may be acquired during gameplay.

### Examples

- key
- crystal
- sword
- torch
- scroll

### Responsibilities

Items may:

- unlock progression
- satisfy conditions
- influence encounters
- provide narrative context

### Characteristics

Items are portable.

Items may be:

- permanent
- consumable

### Example

```yaml
item:
  id: bronze_key
```

---

## 3.8 Event

### Definition

An Event is a gameplay action capable of modifying runtime state.

Events are the primary mechanism of progression.

### Responsibilities

Events drive changes to the player's adventure state.

Typical examples include:

- obtaining an item
- changing a flag
- starting a timer
- modifying player status

### Characteristics

Events are deterministic.

Events execute synchronously.

### Example

```yaml
event:
  id: obtain_key
```

---

## 3.9 Flag

### Definition

A Flag is a persistent boolean state marker.

Flags represent historical facts about a player's adventure.

### Examples

```yaml
guard_dead: true
```

```yaml
gate_open: false
```

```yaml
crystal_found: true
```

### Responsibilities

Flags enable:

- branching descriptions
- conditional events
- progression tracking
- encounter control

---

## 3.10 Timer

### Definition

A Timer represents a time-based state transition.

Timers allow adventures to react to real-world elapsed time.

### Examples

- patrol timer
- ritual countdown
- delayed events
- recovery periods

### Lifecycle

```text
Not Started
     ↓
   Active
     ↓
  Expired
```

### Example

```yaml
timer:
  id: guard_patrol
```

---

## 3.11 Condition

### Definition

A Condition is a read-only rule evaluated by the runtime.

Conditions determine availability.

### Responsibilities

Conditions may inspect:

- inventory
- flags
- timers
- player state

### Characteristics

Conditions never modify state.

Conditions always evaluate to a boolean result.

### Examples

```text
Has Bronze Key?
```

```text
Guard Dead?
```

```text
Timer Expired?
```

---

## 3.12 Gate

### Definition

A Gate restricts progression.

The player must satisfy one or more Conditions before proceeding.

### Examples

- locked door
- guarded tunnel
- sealed crypt
- hidden passage

### Characteristics

A Gate contains no state.

A Gate is simply a condition evaluation mechanism.

---

## 3.13 QR Mapping

### Definition

A QR Mapping associates a physical QR code with a game entity.

QR Mappings connect the physical environment to the digital adventure.

### Responsibilities

A QR Mapping may target:

- Adventure Installation
- Room
- Object

### Characteristics

QR Mappings contain no gameplay logic.

Their sole responsibility is entity resolution.

Monsters, Events, Conditions, Gates, and Timers are never addressed directly through QR codes.

### Example

```yaml
qr:
  id: crypt_qr

  target:
    type: room
    id: crypt
```

---

## 3.14 Monster

### Definition

A Monster is a combat-capable entity.

Monsters introduce danger and conflict into an adventure.

### Examples

- orc
- troll
- spider
- warg

### Responsibilities

Monsters may:

- initiate combat
- block progression
- guard locations
- trigger events

### Characteristics

Monsters may possess:

- HP
- damage values
- rewards

A Monster is a potential participant in an Encounter.

Not every Encounter contains a Monster.

Not every Monster immediately initiates Combat.

Monsters may be overcome through alternative mechanics if permitted by the adventure.

### Example

```yaml
monster:
  id: orc_guard
```

---

## 3.15 Encounter

### Definition

An Encounter is a gameplay situation presented to the player.

### Encounter Types

- Combat Encounter
- Narrative Encounter
- Random Encounter
- Puzzle Encounter

### Characteristics

An Encounter may:

- contain Monsters
- trigger Events
- present choices
- modify state

Encounters represent situations.

Monsters represent actors that may participate in those situations.

Puzzle Encounters are implemented using existing entities such as Rooms, Objects, Conditions, and Events.

The MVP does not define a separate Puzzle entity.

---

## 3.16 Hospital Room

### Definition

A Hospital is a Room with special recovery semantics.

The Hospital is not a unique domain entity.

It is a standard Room that the runtime treats as a recovery location.

### Responsibilities

The Hospital Room:

- restores player status
- handles post-defeat recovery
- allows continuation of gameplay

### Characteristics

The designation of a Hospital Room is defined by adventure metadata.

Only recovery-related state is modified.

Adventure progression is preserved.

---

## 3.17 Player

### Definition

A Player represents a single playthrough of an Adventure.

### Characteristics

A Player maintains an isolated progression context.

The runtime associates mutable state with the Player.

The structure of that state is defined in Chapter 4.

Players never affect each other's adventures in the MVP.

---

## 3.18 Asset

### Definition

An Asset is a media resource used by an Adventure.

### Examples

- image
- illustration
- map
- sound

### Characteristics

Assets are optional.

Gameplay must remain functional without non-essential assets.

---

## 3.19 Entity Relationships

```text
Physical QR
      │
      ▼

 QR Mapping
      │
      ▼

 Room / Object
      │
      ▼

 Event
      │
      ▼

 State Change
      │
      ▼

 Conditions
      │
      ▼

 Available Content
```

This flow represents the primary progression mechanism of the MVP.

---

## 3.20 Domain Model Constraints

The MVP intentionally keeps the domain model small.

The engine must not require:

- character classes
- factions
- attributes
- skills
- talent trees
- dialogue trees
- quest systems

Puzzle systems are not represented as standalone entities.

Puzzles are implemented using combinations of:

- Rooms
- Objects
- Conditions
- Events

Future versions may introduce additional abstractions, but the core domain model should remain stable.

---

End of Chapter 3.

# 4. State Model

## 4.1 Purpose

This chapter defines the runtime state managed by the QR Adventure Engine.

Unlike the Domain Model, which describes adventure content, the State Model defines mutable player-specific data that changes during gameplay.

A valid implementation must be capable of reconstructing the complete gameplay situation from stored state and the installed Adventure Package.

---

## 4.2 Design Principles

The State Model is intentionally minimal.

The engine should persist only information required for gameplay continuity.

State must be:

- deterministic
- serializable
- versionable
- platform-independent

Adventure content remains immutable.

Player progress is mutable.

The engine should derive information whenever possible rather than storing redundant data.

---

## 4.3 State Overview

Runtime state consists of two conceptual groups.

```text
World State
│
├── Inventory
├── Flags
└── Timers

Player State
│
├── Current Room
├── HP
└── Score
```

World State represents changes made to the adventure.

Player State represents gameplay information associated with the current player.

Inventory is conceptually owned by the player.

For architectural simplicity the MVP treats Inventory as part of World State because item ownership directly affects adventure progression and content availability.

---

## 4.4 State Store

The State Store is the single authoritative runtime state container.

All gameplay systems must read from and write to the State Store.

No subsystem may maintain independent gameplay state.

```yaml
state:
  world_state: {}
  player_state: {}
```

The State Store is persisted through the Save System.

The State Store contains gameplay state only.

Save Metadata exists separately from the State Store and is managed by the Save System.

---

## 4.5 World State

### Definition

World State contains all progression-related information.

World State determines:

- available content
- completed actions
- unlocked areas
- narrative branches

### Structure

```yaml
world_state:

  inventory: []

  flags: {}

  timers: {}
```

---

## 4.6 Inventory

### Definition

Inventory represents all items currently possessed by the player.

### Characteristics

Inventory contains references to Item identifiers.

Inventory never contains item definitions.

Item definitions remain inside the Adventure Package.

### Example

```yaml
inventory:

  - bronze_key

  - torch

  - crystal_shard
```

### Operations

Supported operations:

```text
Add Item
Remove Item
Check Item Presence
```

Inventory ordering has no gameplay meaning.

Inventory behaves as a collection of owned Items.

---

## 4.7 Flags

### Definition

Flags store historical facts about the player's journey.

### Characteristics

Flags are boolean values.

Each Flag is identified by a unique key.

### Example

```yaml
flags:

  guard_dead: true

  gate_open: false

  crystal_found: true
```

### Operations

Supported operations:

```text
Set Flag
Clear Flag
Read Flag
```

Flags persist until explicitly modified.

---

## 4.8 Timers

### Definition

Timers represent active or completed time-based gameplay elements.

### Timer States

```text
Absent
   ↓
Active
   ↓
Expired
```

A timer does not exist until it is started by gameplay.

Once started it becomes Active.

When its expiration condition is met it becomes Expired.

### Representation

```yaml
timers:

  guard_patrol:

    state: active

    expires_at: 2026-10-03T12:30:00Z
```

### Characteristics

Timers are evaluated against real-world time.

Timers persist across application restarts.

### Event Interaction

Timers do not directly execute Events.

Instead, runtime systems evaluate timer state and may trigger Events when timer conditions become satisfied.

This keeps timer behavior deterministic and replayable.

---

## 4.9 Player State

### Definition

Player State contains user-specific gameplay data.

### Representation

```yaml
player_state:

  current_room: crypt

  hp: 10

  score: 15
```

Player State intentionally remains minimal.

Additional player-related state may be introduced in future versions if justified by gameplay requirements.

---

## 4.10 Current Room

### Definition

Current Room represents the player's last known location.

### Purpose

Current Room enables:

- save and resume
- application restart recovery
- session continuity

### Example

```yaml
player_state:

  current_room: crypt
```

### Characteristics

Current Room always references a valid Room identifier.

The runtime updates Current Room when the player enters a Room.

Objects do not become Current Room values.

Interacting with an Object keeps the player in the current Room.

---

## 4.11 Health Points (HP)

### Definition

HP represents the player's current survivability.

### Characteristics

HP is a bounded numeric value.

The valid range is defined by game rules.

### Operations

Supported operations:

```text
Increase HP
Decrease HP
Restore HP
Check HP
```

### Constraint

HP is bounded between:

```text
0
```

and

```text
MAX_HP
```

When HP reaches zero, the runtime must initiate the death recovery flow.

---

## 4.12 Death State

### Definition

Death occurs when HP reaches zero.

### Consequences

Death:

- interrupts current activity
- applies score penalties
- initiates hospital recovery

### Preservation Rules

Death never removes:

- inventory
- flags
- timers
- progression

Death is intended to be a setback rather than a restart mechanism.

### Persistence

Death is not persisted as an independent state.

The runtime derives death from the player's HP value and current gameplay situation.

---

## 4.13 Score

### Definition

Score is a numerical feedback metric.

### Characteristics

Score measures achievement.

Examples:

- discovering locations
- solving puzzles
- defeating monsters
- completing objectives

### Constraints

Score never affects progression.

The following must never depend on Score:

- conditions
- gates
- endings
- item acquisition

Score exists exclusively for player feedback.

### Example

```yaml
player_state:

  score: 42
```

---

## 4.14 Initial State

A newly created save should begin with the following logical state.

```yaml
world_state:

  inventory: []

  flags: {}

  timers: {}

player_state:

  current_room: START_ROOM

  hp: MAX_HP

  score: 0
```

The exact values of START_ROOM and MAX_HP are determined by adventure content and game rules.

At adventure start:

- no items are owned
- no flags are set
- no timers are active

unless explicitly specified by adventure content.

---

## 4.15 Save Metadata

### Definition

Save Metadata stores information about the save itself rather than gameplay state.

### Example

```yaml
metadata:

  adventure_id: black_tower

  adventure_version: 1.0

  created_at: 2026-10-01T08:00:00Z

  last_played_at: 2026-10-02T16:45:00Z
```

### Purpose

Metadata enables:

- save management
- version validation
- archive functionality

---

## 4.16 Save Slot

### Definition

A Save Slot combines gameplay state and metadata into a single persisted unit.

### Structure

```yaml
save_slot:

  state: {}

  metadata: {}
```

### Characteristics

A Save Slot represents one playthrough of one Adventure.

The MVP supports exactly one active Save Slot per installed Adventure.

Starting a new playthrough replaces the existing save unless explicitly archived by the implementation.

---

## 4.17 Complete State Example

```yaml
save_slot:

  state:

    world_state:

      inventory:

        - bronze_key

        - torch

      flags:

        guard_dead: true

        gate_open: true

      timers:

        guard_patrol:

          state: expired

          expires_at: 2026-10-03T12:30:00Z

    player_state:

      current_room: crypt

      hp: 8

      score: 15

  metadata:

    adventure_id: black_tower

    adventure_version: 1.0
```

---

## 4.18 State Mutation Rules

All gameplay state mutations must occur through Event execution.

Systems such as:

- combat
- encounters
- timers
- recovery

modify state by generating and executing Events.

The following components are read-only:

- Conditions
- Gates
- Renderer
- QR Resolver

This ensures predictable and deterministic behavior.

---

## 4.19 State Persistence Rules

The following information must be persisted:

- inventory
- flags
- timers
- current room
- HP
- score
- save metadata

The following information must never require persistence:

- rendered descriptions
- available choices
- evaluated conditions
- current UI state

Such information should always be derived from stored state.

---

## 4.20 State Reconstruction Principle

A valid implementation must be capable of reconstructing the complete gameplay situation from:

```text
Adventure Package
        +
Stored State
```

No additional gameplay information should be required.

The runtime may use Current Time when evaluating active timers.

Timer state itself remains part of Stored State.

This principle is fundamental to:

- offline functionality
- save reliability
- deterministic gameplay
- adventure portability

---

End of Chapter 4.

# 5. Adventure Package Format

## 5.1 Purpose

This chapter defines the canonical structure of an Adventure Package.

An Adventure Package is the unit of distribution, installation, and execution within the QR Adventure Engine.

The package contains all authored content required to play an adventure offline.

The exact physical file structure may vary between implementations, but the logical content structure defined in this chapter is normative.

Adventure Packages contain definitions of Domain Entities.

The entities themselves are defined in Chapter 3.

Runtime state, save data, inventory contents, flags, timers, HP, score, current location, and progression tracking are defined separately by the State Model and must never be stored inside Adventure Packages.

---

## 5.2 Design Principles

Adventure Packages must be:

- self-contained
- offline-capable
- human-readable
- versionable
- machine-parseable

Adventure authors should be able to create and maintain adventures without modifying application code.

The package format should prioritize clarity over compactness.

Adventure Packages describe content.

Runtime systems determine behavior.

---

## 5.3 Package Structure Overview

An Adventure Package consists of:

```text
Adventure
├── Metadata
├── Rooms
├── Objects
├── Items
├── Monsters
├── Timers
├── Events
├── Conditions
├── QR Mappings
└── Assets
```

All content belongs to a single Adventure.

Cross-adventure references are not allowed.

Assets are package resources and are not represented as standalone root entities within the YAML structure.

---

## 5.4 Root Document

An Adventure Package is described by a root YAML document.

Example:

```yaml
adventure:
  id: black_tower
  title: The Black Tower
  author: MTT
  version: 1.0

rooms: []

objects: []

items: []

monsters: []

timers: []

events: []

conditions: []

qr_mappings: []
```

The root document acts as the package entry point.

---

## 5.5 Adventure Metadata

### Required Fields

```yaml
adventure:

  id: black_tower

  title: The Black Tower

  version: 1.0
```

### Optional Fields

```yaml
adventure:

  author: Example Author

  description: Example Adventure

  language: en
```

### Constraints

- id must be unique within the package
- version identifies package revisions
- title should be player-facing

---

## 5.6 Room Definitions

Rooms are the primary exploration entities.

### Minimum Definition

```yaml
rooms:

  - id: crypt

    title: Ancient Crypt

    description: >
      The air is cold and damp.
```

### Extended Example

```yaml
rooms:

  - id: crypt

    title: Ancient Crypt

    description: >
      The air is cold and damp.

    image: crypt.jpg

    objects:
      - ancient_book

    entry_events:
      - room_entry
```

### Constraints

- Room identifiers must be unique
- Every Adventure must contain at least one Room

---

## 5.7 Object Definitions

Objects represent interactive world elements.

### Minimum Definition

```yaml
objects:

  - id: ancient_book

    title: Ancient Book

    description: >
      The pages are fragile.
```

### Example

```yaml
objects:

  - id: ancient_book

    title: Ancient Book

    description: >
      The pages are fragile.

    interaction_events:
      - read_book

    image: book.jpg
```

### Characteristics

Objects are addressed through dedicated QR codes.

Objects remain part of the world and never become inventory items.

---

## 5.8 Item Definitions

Items are collectible entities.

### Example

```yaml
items:

  - id: bronze_key

    title: Bronze Key

    description: >
      A small bronze key.
```

### Optional Fields

```yaml
items:

  - id: bronze_key

    consumable: false
```

Items are referenced by Inventory state.

---

## 5.9 Monster Definitions

Monsters represent combat-capable entities.

### Example

```yaml
monsters:

  - id: orc_guard

    title: Orc Guard

    hp: 5

    damage: 2

    rewards:

      score: 5
```

### Characteristics

Monster definitions contain data only.

Combat interpretation belongs to the Combat System.

---

## 5.10 Timer Definitions

Timers define reusable timer templates.

### Example

```yaml
timers:

  - id: guard_patrol

    duration_minutes: 15
```

### Characteristics

Timer definitions describe potential timer behavior.

They are not runtime timers.

Runtime timer instances are created through Events and persisted in World State.

---

## 5.11 Event Definitions

Events define state mutations.

### Example

```yaml
events:

  - id: obtain_key

    actions:

      - add_item: bronze_key

      - set_flag: key_found
```

### Supported Action Categories

Events may:

- add items
- remove items
- set flags
- clear flags
- start timers
- modify HP
- modify score

### Characteristics

Events must remain declarative.

Events describe actions.

The Event Engine implements behavior.

---

## 5.12 Condition Definitions

Conditions define availability rules.

### Example

```yaml
conditions:

  - id: has_key

    inventory_contains:
      - bronze_key
```

### Condition Sources

Conditions may evaluate information from:

#### World State

- inventory ownership
- flag state
- timer state

#### Player State

- HP
- score
- current location

### Characteristics

Conditions never modify state.

Conditions always evaluate to:

```text
true
```

or

```text
false
```

---

## 5.13 Entity References

References are always performed by identifier.

Example:

```yaml
objects:

  - id: ancient_book

rooms:

  - id: library

    objects:
      - ancient_book
```

All references must resolve to existing entities.

References must remain local to the Adventure Package.

Cross-adventure references are prohibited.

---

## 5.14 QR Mapping Definitions

QR Mappings connect physical QR codes to adventure entities.

### Example

```yaml
qr_mappings:

  - id: crypt_qr

    target:

      type: room

      id: crypt
```

### Supported Targets

```text
Adventure Installation
Room
Object
```

Direct access to Events, Monsters, Conditions, Gates, and Timers is not supported.

---

## 5.15 Asset References

Assets are referenced, not embedded.

### Example

```yaml
image: crypt.jpg
```

### Supported Assets

```text
Images
Audio
Maps
```

The exact asset formats are implementation-specific.

Assets reside inside the Adventure Package but outside the YAML content definitions.

---

## 5.16 Reference Integrity

All references must resolve to valid entities.

Example:

```yaml
rooms:

  - id: library

    objects:
      - ancient_book
```

requires:

```yaml
objects:

  - id: ancient_book
```

to exist.

Packages containing invalid references must fail validation.

---

## 5.17 Package Validation

Before installation a package must be validated.

Validation includes:

- identifier uniqueness
- reference integrity
- required field presence
- schema compliance
- duplicate QR mappings
- unknown entity references
- unsupported target types

Invalid packages must not be installed.

---

## 5.18 Package Versioning

Every package must contain version information.

Example:

```yaml
version: 1.0
```

Package updates create new package versions.

Installed saves are not automatically migrated between package versions.

---

## 5.19 Package Immutability

Installed Adventure Packages are immutable.

Gameplay modifies only runtime state stored in the State Store.

Adventure content never changes during play.

This guarantees deterministic behavior and reproducible save files.

---

## 5.20 Minimal Example Package

```yaml
adventure:

  id: black_tower

  title: The Black Tower

  version: 1.0

rooms:

  - id: start

    title: Entrance Hall

    description: >
      You stand before the Black Tower.

objects:

  - id: statue

    title: Stone Statue

    description: >
      The statue watches silently.

items:

  - id: key

    title: Copper Key

events: []

conditions: []

qr_mappings:

  - id: start_qr

    target:

      type: room

      id: start
```

This package represents the minimum structure required for a valid Adventure.

---

## 5.21 Design Constraint

The most important package design rule is:

```text
Content is Data.

Behavior is Engine Logic.
```

Adventure Packages describe what exists.

The runtime determines how those entities behave.

No custom executable code may be embedded inside an Adventure Package.

---

End of Chapter 5.

 
# 6. Runtime Flow

## 6.1 Purpose

This chapter defines the runtime execution model of the QR Adventure Engine.

The Runtime Flow describes how the engine processes player actions and transforms Adventure Package content into gameplay.

The Runtime Flow is responsible for:

- entity resolution
- condition evaluation
- event execution
- content rendering
- save persistence

All gameplay interactions follow the execution principles defined in this chapter.

---

## 6.2 Design Principles

The runtime must be:

- deterministic
- data-driven
- replayable
- offline-capable
- state-based

All gameplay outcomes must be reproducible from:

```text
Adventure Package
+
State Store
```

The runtime must never depend on hidden state.

---

## 6.3 High-Level Flow

All gameplay interactions follow the same general pattern.

```text
Player Action
        ↓
Entity Resolution
        ↓
Condition Evaluation
        ↓
Event Execution
        ↓
Content Rendering
        ↓
Save Persistence
```

This flow applies regardless of whether the player interacts with a Room, Object, Monster, or other gameplay element.

All gameplay state mutations occur as part of Event Execution.

State Mutation is not a separate runtime stage.

---

## 6.4 Runtime Components

The execution pipeline consists of the following logical stages.

```text
QR Resolver
      ↓

Entity Loader
      ↓

Condition Engine
      ↓

Event Engine
      ↓

State Store
      ↓

Renderer
      ↓

Save System
```

Each stage has a clearly defined responsibility.

---

## 6.5 Player Actions

Runtime execution begins when the player performs an action.

Supported actions include:

- scanning a QR code
- interacting with an Object
- entering a Room
- selecting an option
- initiating combat

Player actions never modify state directly.

All state changes occur through Events.

---

## 6.6 Entity Resolution

The first runtime step is entity resolution.

Example:

```text
engine://room/crypt
```

↓

```text
Room: crypt
```

or

```text
engine://object/ancient_book
```

↓

```text
Object: ancient_book
```

The resolver identifies the corresponding Domain Entity.

No gameplay logic is executed during this stage.

---

## 6.7 Entity Loading

After resolution the runtime loads the referenced entity definition.

Example:

```text
Room
```

↓

```yaml
id: crypt
title: Ancient Crypt
```

The loaded definition is treated as immutable content.

The runtime never modifies Adventure Package data.

Loaded entities are never copied into the State Store.

The State Store contains only runtime state defined in Chapter 4.

---

## 6.8 Condition Evaluation

Before gameplay actions become available, Conditions are evaluated.

Conditions may inspect:

```text
World State
Player State
```

including:

- Inventory
- Flags
- Timers
- Current Room
- HP
- Score

Condition evaluation is read-only.

Conditions never modify state.

Condition evaluation determines the currently available content and interactions.

Available gameplay content is derived from Adventure Package definitions filtered through Condition evaluation.

This may include:

- accessible Rooms
- interactive Objects
- available Encounters
- narrative variations
- progression options

---

## 6.9 Gate Evaluation

When progression is restricted, Gates are evaluated.

Example:

```text
Door requires Bronze Key
```

↓

```text
Condition: Has Bronze Key?
```

↓

```text
true
```

↓

```text
Door may be opened
```

Gates are implemented through Condition evaluation.

Gates themselves maintain no state.

---

## 6.10 Event Execution

Events are the only mechanism capable of modifying gameplay state.

Example:

```text
Read Ancient Book
```

↓

```text
Execute Event
```

↓

```text
Set Flag
Grant Item
Increase Score
```

The runtime executes Events synchronously.

---

## 6.11 Event Ordering

Event execution order must be deterministic.

Example:

```text
Grant Item
      ↓
Set Flag
      ↓
Start Timer
      ↓
Event Sequence Complete
      ↓
Persist Save
```

The engine must always execute Events in the order defined by adventure content.

The same input state must always produce the same output state.

Save persistence occurs after successful completion of the Event sequence.

---

## 6.12 State Mutation

Events generate modifications to the State Store.

Possible mutations include:

```text
Inventory Changes
Flag Changes
Timer Changes
HP Changes
Score Changes
Current Room Changes
```

No other runtime subsystem may directly mutate gameplay state.

---

## 6.13 Rendering

After Event Execution has completed, the runtime renders content for the player.

Rendering may include:

- narrative descriptions
- object descriptions
- combat results
- recovered items
- available interactions

Rendering never modifies state.

Rendering is a pure presentation step.

---

## 6.14 Save Persistence

After all state mutations complete successfully, the Save System persists the updated state.

```text
State Store
      ↓
Save Slot
```

Persistence must occur after every successful state mutation sequence.

The runtime should never require manual saving.

---

## 6.15 Room Entry Flow

Example execution flow:

```text
Scan Room QR
      ↓
Resolve Room
      ↓
Load Room
      ↓
Evaluate Conditions
      ↓
Evaluate Gates
      ↓
Execute Entry Events
      ↓
Render Room
      ↓
Persist Save
```

This is the most common runtime flow.

Rendering always uses the post-event state.

Any content modifications caused by Entry Events must be visible during the same rendering cycle.

If Room access is restricted by a Gate, Gate evaluation occurs before Entry Events are executed.

---

## 6.16 Object Interaction Flow

Example execution flow:

```text
Scan Object QR
      ↓
Resolve Object
      ↓
Load Object
      ↓
Evaluate Conditions
      ↓
Execute Interaction Events
      ↓
Render Object Result
      ↓
Persist Save
```

Object interactions never change the current Room unless explicitly instructed through Events.

---

## 6.17 Timer Processing Flow

Timers are evaluated periodically by the runtime.

Example:

```text
Load Save
      ↓
Evaluate Active Timers
      ↓
Expiration Reached
      ↓
Execute Timer Expiration Event
      ↓
Timer State Becomes Expired
      ↓
Apply Event Effects
      ↓
Persist State
```

Timer evaluation may occur:

- on application startup
- on adventure resume
- after gameplay actions

The exact scheduling mechanism is implementation-specific.

All timer-related state mutations must occur through Event execution.

The Timer Expiration Event is responsible for transitioning the Timer to the Expired state.

---

## 6.18 Death Recovery Flow

When player HP reaches zero:

```text
HP = 0
      ↓
Death Detected
      ↓
Execute Death Event
      ↓
Move Player To Hospital Room
      ↓
Restore HP
      ↓
Apply Score Penalty
      ↓
Persist State
      ↓
Render Recovery Screen
```

All state mutations must occur through Event execution.

Death never resets adventure progression.

Inventory, Flags, and Timers remain unchanged.

---

## 6.19 Runtime Error Handling

The runtime must handle invalid situations safely.

Examples:

- missing entity
- unknown identifier
- invalid reference
- malformed content

In such cases:

- state must remain unchanged
- the adventure package must not be modified
- the runtime should report an error

The runtime must never silently corrupt state.

---

## 6.20 Runtime Determinism

The runtime must produce identical results when given:

```text
Adventure Package
+
State Store
+
Runtime Trigger
```

Runtime Triggers include:

- player actions
- timer expiration

This requirement guarantees:

- testability
- reproducibility
- save reliability
- offline consistency

Runtime Triggers are the only legal initiators of gameplay execution.

No hidden state or external inputs may influence gameplay outcomes.

Non-deterministic gameplay behavior should be avoided unless explicitly defined by future systems.

---

## 6.21 Runtime Constraints

The runtime must not:

- modify Adventure Packages
- bypass Condition evaluation
- mutate state outside Event execution
- require internet connectivity
- execute arbitrary code from Adventure Packages

All gameplay behavior must emerge from:

```text
Adventure Package
+
Runtime Systems
+
State Store
```

Available gameplay content must always be derived from:

- Adventure Package definitions
- State Store contents
- Condition evaluation

The runtime must never maintain hidden progression state outside the State Store.

---

End of Chapter 6.

# 7. Event System

## 7.1 Purpose

This chapter defines the Event System used by the QR Adventure Engine.

Events are the exclusive mechanism through which gameplay state changes occur.

The Event System connects Adventure Package content to State Store mutations.

All progression, rewards, penalties, recovery flows, and gameplay consequences must be expressed through Events.

---

## 7.2 Design Principles

The Event System must be:

- deterministic
- data-driven
- declarative
- synchronous
- replayable

Events define intended outcomes.

The Event Engine implements execution.

Adventure authors describe what should happen.

Runtime systems determine how it happens.

---

## 7.3 Event Philosophy

Events are the only legal source of gameplay state mutation.

The following systems must never modify state directly:

- Conditions
- Gates
- QR Resolver
- Renderer
- Adventure Package content

All changes to the State Store must ultimately occur through Event execution.

---

## 7.4 Event Lifecycle

Every Event follows the same lifecycle.

```text
Event Trigger
      ↓
Load Event Definition
      ↓
Validate Event
      ↓
Execute Actions
      ↓
Persist Save
```

State mutations occur during Action execution.

State mutation is not a separate Event phase.

Event execution is atomic.

An Event either completes successfully or produces no state changes.

---

## 7.5 Event Categories

All runtime event categories share the same Event structure and execution model.

The only difference between categories is the trigger source.

Examples:

### Entry Event

```text
Room Entered
      ↓
Entry Event
```

### Interaction Event

```text
Object Activated
      ↓
Interaction Event
```

### Combat Event

```text
Monster Defeated
      ↓
Combat Event
```

### Timer Event

```text
Timer Expired
      ↓
Timer Event
```

### Recovery Event

```text
Death Detected
      ↓
Recovery Event
```

---

## 7.6 Event Triggers

Events may be triggered by:

- Room Entry
- Object Interaction
- Combat Outcomes
- Timer Expiration
- Recovery Flows
- Future Runtime Systems

All triggers ultimately result in normal Event execution.

---

## 7.7 Action Schema

All Actions must use the following canonical structure.

```yaml
- type: action_name

  parameters:
    ...
```

Additional parameters are represented using named fields inside a Parameters object.

Example:

```yaml
- type: add_item

  parameters:

    item: bronze_key
```

This structure applies to all Actions without exception.

---

## 7.8 Event Structure

Example:

```yaml
events:

  - id: obtain_key

    actions:

      - type: add_item

        parameters:

          item: bronze_key

      - type: set_flag

        parameters:

          flag: key_found

      - type: modify_score

        parameters:

          amount: 5
```

### Required Fields

```yaml
id
actions
```

### Constraints

- Event identifiers must be unique within an Adventure
- An Event must contain at least one Action

---

## 7.9 Actions

Actions are the executable units contained within an Event.

An Event consists of one or more Actions executed sequentially.

Example:

```text
Event
     │
     ├── Action 1
     ├── Action 2
     └── Action 3
```

The order of Actions is significant.

State produced by earlier Actions is visible to later Actions in the same Event.

---

## 7.10 Inventory Actions

### Add Item

```yaml
- type: add_item

  parameters:

    item: bronze_key
```

Adds an Item reference to Inventory.

### Remove Item

```yaml
- type: remove_item

  parameters:

    item: bronze_key
```

Removes an Item reference from Inventory.

### Constraints

Removing an Item that is not currently owned is treated as a no-op.

The Event remains valid and execution continues.

---

## 7.11 Flag Actions

### Set Flag

```yaml
- type: set_flag

  parameters:

    flag: gate_open
```

Sets the specified Flag to:

```yaml
true
```

### Clear Flag

```yaml
- type: clear_flag

  parameters:

    flag: gate_open
```

Sets the specified Flag to:

```yaml
false
```

---

## 7.12 Timer Actions

### Start Timer

```yaml
- type: start_timer

  parameters:

    timer: guard_patrol
```

Creates a runtime timer instance from a Timer Definition.

### Expire Timer

```yaml
- type: expire_timer

  parameters:

    timer: guard_patrol
```

Transitions a timer instance into the Expired state.

### Characteristics

`start_timer` references a Timer Definition by identifier.

`expire_timer` is typically executed by Timer Expiration Events.

### Constraints

Expire Timer may only target Active timers.

---

## 7.13 HP Actions

### Modify HP

```yaml
- type: modify_hp

  parameters:

    amount: 2
```

or

```yaml
- type: modify_hp

  parameters:

    amount: -2
```

### Restore HP

```yaml
- type: restore_hp

  parameters: {}
```

Restores HP to MAX_HP.

### Constraints

HP must remain within:

```text
0 ≤ HP ≤ MAX_HP
```

The Event Engine is responsible for enforcing limits.

---

## 7.14 Score Actions

### Modify Score

```yaml
- type: modify_score

  parameters:

    amount: 5
```

or

```yaml
- type: modify_score

  parameters:

    amount: -3
```

Score modifications are cumulative.

Score never affects progression logic.

---

## 7.15 Location Actions

### Move To Room

```yaml
- type: move_to_room

  parameters:

    room: hospital
```

Updates:

```yaml
player_state:
  current_room: hospital
```

### Characteristics

Location changes are always performed through Events.

Direct State Store modification is prohibited.

---

## 7.16 Composite Events

Events may contain multiple Actions.

Example:

```yaml
events:

  - id: defeat_orc

    actions:

      - type: modify_score

        parameters:

          amount: 5

      - type: set_flag

        parameters:

          flag: orc_defeated

      - type: add_item

        parameters:

          item: bronze_key
```

Actions execute sequentially.

State produced by earlier Actions is visible to later Actions in the same Event.

---

## 7.17 Event Ordering

The Event Engine executes Actions in declared order.

Example:

```yaml
actions:

  - type: add_item

    parameters:

      item: bronze_key

  - type: set_flag

    parameters:

      flag: key_found
```

must not execute as:

```yaml
actions:

  - type: set_flag

    parameters:

      flag: key_found

  - type: add_item

    parameters:

      item: bronze_key
```

Order is part of Event semantics.

---

## 7.18 Event Failure Rules

Events must fail safely.

Examples:

- unknown Item identifier
- unknown Flag
- missing Timer definition
- invalid Room reference

### Requirements

When validation fails:

- state must remain unchanged
- partial execution is prohibited
- the runtime should report an error

Events must never leave the State Store in an inconsistent state.

Actions that explicitly define no-op behavior are not considered failures.

---

## 7.19 Event Atomicity

Event execution is atomic.

Example:

```text
Add Item
Set Flag
Modify Score
```

If any Action fails:

```text
Rollback Event
```

No Action results may remain partially applied.

State persistence occurs only after successful completion of the entire Event.

Failed Events must never be persisted.

---

## 7.20 Event Validation

Before execution the Event Engine validates:

- referenced Items
- referenced Rooms
- referenced Timers
- referenced Flags
- action structure

Invalid Events must not execute.

---

## 7.21 Timer Expiration Event

Timer expiration is implemented as a normal Event.

Example:

```text
Timer Expired
      ↓
Execute Event
      ↓
Expire Timer
      ↓
Apply Event Effects
```

Timer processing must not bypass the Event System.

This guarantees consistency with the State Model.

---

## 7.22 Death Recovery Event

Death recovery is implemented as a normal Event.

Example:

```yaml
events:

  - id: player_death

    actions:

      - type: move_to_room

        parameters:

          room: hospital

      - type: restore_hp

        parameters: {}

      - type: modify_score

        parameters:

          amount: -3
```

The exact values are implementation-specific.

Recovery behavior remains fully data-driven.

---

## 7.23 Event Constraints

Events must not:

- execute arbitrary code
- access external resources
- require internet connectivity
- modify Adventure Package content
- bypass State Store rules

All Event effects must be expressible through Actions.

---

## 7.24 Action Schema Consistency

All Actions use the following structure:

```yaml
type
parameters
```

No Action may define custom top-level fields outside this schema.

This structure applies to all Action types without exception.

The schema exists to ensure:

- deterministic parsing
- schema validation
- tooling interoperability
- AI-assisted content generation

---

## 7.25 Event System Principle

The central Event System rule is:

```text
Events define change.

State Store records change.

Runtime systems react to change.
```

Every gameplay consequence must ultimately be modeled as Event execution.

---

End of Chapter 7.
 # 8. Condition System

## 8.1 Purpose

This chapter defines the Condition System used by the QR Adventure Engine.

Conditions determine whether gameplay content is currently available.

Conditions are the primary mechanism used to implement:

- progression requirements
- branching content
- access restrictions
- encounter availability
- narrative variations

Conditions never modify gameplay state.

They only evaluate existing state.

---

## 8.2 Design Principles

The Condition System must be:

- deterministic
- data-driven
- read-only
- declarative
- composable

Conditions evaluate information.

Events modify information.

This separation is fundamental to the engine architecture.

---

## 8.3 Condition Philosophy

Conditions answer questions.

Examples:

```text
Does the player own the Bronze Key?
```

```text
Has the gate been opened?
```

```text
Has the patrol timer expired?
```

```text
Is the player currently inside the Crypt?
```

Conditions never produce side effects.

Conditions never execute Events.

Conditions never modify the State Store.

---

## 8.4 Condition Evaluation Model

Every Condition evaluates to one of two possible results.

```text
true
```

or

```text
false
```

No additional states are permitted.

Condition evaluation must always be deterministic.

The same input state must always produce the same result.

---

## 8.5 Evaluation Sources

Conditions may inspect data from:

### World State

- Inventory
- Flags
- Timers

### Player State

- Current Room
- HP
- Score

Conditions must never inspect information outside the State Store.

---

## 8.6 Condition Structure

Example:

```yaml
conditions:

  - id: has_key

    type: inventory_contains

    parameters:

      item: bronze_key
```

### Required Fields

```yaml
id
type
```

### Constraints

- Condition identifiers must be unique within an Adventure
- Every Condition must declare a valid Condition Type

---

## 8.7 Condition Categories

The MVP supports the following condition categories:

```text
Inventory Conditions
Flag Conditions
Timer Conditions
Location Conditions
HP Conditions
Score Conditions
Composite Conditions
```

Future versions may introduce additional categories.

---

## 8.8 Inventory Conditions

### Inventory Contains

```yaml
type: inventory_contains

parameters:

  item: bronze_key
```

Returns:

```text
true
```

if the player possesses the specified Item.

---

## 8.9 Flag Conditions

### Flag Equals

```yaml
type: flag_equals

parameters:

  flag: gate_open

  value: true
```

Returns:

```text
true
```

when the specified Flag matches the expected value.

---

## 8.10 Timer Conditions

### Timer Active

```yaml
type: timer_active

parameters:

  timer: guard_patrol
```

Returns:

```text
true
```

when the specified timer is currently Active.

### Timer Expired

```yaml
type: timer_expired

parameters:

  timer: guard_patrol
```

Returns:

```text
true
```

when the specified timer is currently Expired.

---

## 8.11 Location Conditions

### Current Room

```yaml
type: current_room

parameters:

  room: crypt
```

Returns:

```text
true
```

when the player is currently located in the specified Room.

---

## 8.12 HP Conditions

### HP Comparison

```yaml
type: hp_at_least

parameters:

  value: 5
```

Returns:

```text
true
```

when HP is greater than or equal to the specified value.

Additional comparisons may include:

```text
hp_at_most
hp_equals
```

---

## 8.13 Score Conditions

### Score Comparison

```yaml
type: score_at_least

parameters:

  value: 20
```

Additional comparisons may include:

```text
score_at_most
score_equals
```

### Constraint

Conditions may inspect Score, but Score-based Conditions should be limited to optional content and achievements.

Mandatory progression should never depend on Score.

This preserves the principle that Score primarily serves as a feedback mechanism.

---

## 8.14 Composite Conditions

Multiple Conditions may be combined.

### AND

```yaml
type: and

parameters:

  operands:

    - has_key

    - gate_open
```

Returns:

```text
true
```

only if all referenced Conditions are true.

### OR

```yaml
type: or

parameters:

  operands:

    - has_key

    - master_key
```

Returns:

```text
true
```

if at least one referenced Condition is true.

### Composite Condition Constraints

```text
NOT requires exactly one operand.

AND requires one or more operands.

OR requires one or more operands.
```

---

## 8.15 Negation

Conditions may be inverted.

Example:

```yaml
type: not

parameters:

  operands:

    - guard_dead
```

Returns:

```text
true
```

when the referenced Condition evaluates to false.

---

## 8.16 Condition References

Composite Conditions reference other Conditions by identifier.

Example:

```yaml
conditions:

  - id: has_key

    type: inventory_contains

    parameters:

      item: bronze_key

  - id: may_enter

    type: and

    parameters:

      operands:

        - has_key

        - gate_open
```

Referenced Conditions must exist.

Invalid references must fail validation.

---

## 8.17 Gate Integration

Gates are implemented using Conditions.

Example:

```yaml
required_condition: has_key
```

Evaluation Flow:

```text
Gate
      ↓
Condition
      ↓
true/false
      ↓
Access Granted / Denied
```

Gates contain no independent state.

---

## 8.18 Available Content

Available content is determined through Condition evaluation.

Example:

```text
Room
     ↓
Evaluate Conditions
     ↓
Available
```

or

```text
Object
     ↓
Evaluate Conditions
     ↓
Hidden
```

The Condition System is responsible for determining visibility and accessibility.

---

## 8.19 Condition Validation

Before runtime evaluation the engine validates:

- Condition identifiers
- referenced Items
- referenced Flags
- referenced Timers
- referenced Rooms
- referenced Conditions

Invalid Conditions fail validation.

They do not evaluate to false.

Validation failure and false evaluation are distinct outcomes.

---

## 8.20 Condition Execution Rules

Condition evaluation must be:

- side-effect free
- repeatable
- deterministic
- inexpensive

Conditions may be evaluated multiple times during a single runtime interaction.

Repeated evaluation must always produce identical results for identical state.

---

## 8.21 Condition Constraints

Conditions must not:

- modify the State Store
- trigger Events
- access external resources
- require internet connectivity
- execute arbitrary code

Conditions exist exclusively to evaluate state.

---

## 8.22 Condition Schema Consistency

All Conditions use the following canonical structure:

```yaml
id
type
parameters
```

The Parameters object contains all Condition-specific configuration.

Examples:

```yaml
type: inventory_contains

parameters:

  item: bronze_key
```

```yaml
type: and

parameters:

  operands:

    - has_key

    - gate_open
```

No Condition may define custom evaluation semantics outside this schema.

This structure exists to ensure:

- deterministic parsing
- schema validation
- tooling interoperability
- AI-assisted content generation

---

## 8.23 Condition System Principle

The central Condition System rule is:

```text
Conditions determine availability.

Events determine change.
```

Together they form the core gameplay loop:

```text
State
    ↓

Conditions
    ↓

Available Content
    ↓

Events
    ↓

Updated State
```

---

End of Chapter 8.









# 9. Combat System

## 9.1 Purpose

This chapter defines the Combat System used by the QR Adventure Engine.

Combat provides structured conflict between the player and a Monster.

The Combat System is intentionally minimal.

Combat exists to:

- provide risk
- create meaningful decisions
- consume HP
- generate Events
- reward progression

Combat is fully integrated with the State Model, Runtime Flow, Event System, and Condition System.

---

## 9.2 Design Principles

The Combat System must be:

- deterministic in structure
- data-driven
- replayable
- offline-capable
- state-based

Combat outcomes must be reproducible from:

```text
Adventure Package
+
State Store
+
Combat Runtime Trigger
```

Combat must never introduce hidden state.

Implementations must not substitute alternative combat algorithms.

The MVP Combat System is defined by this specification.

---

## 9.3 Combat Philosophy

Combat is a gameplay activity.

Combat is not a separate state management system.

Combat does not directly modify gameplay state.

Combat generates outcomes.

Outcomes generate Events.

Events modify the State Store.

Examples of combat consequences include:

- HP loss
- score rewards
- item rewards
- progression changes
- recovery flows

All combat consequences must ultimately be modeled through Event execution.

The Combat System is a runtime service.

It owns no persistent gameplay state.

---

## 9.4 Combat Participants

Combat always involves:

```text
Player
      vs
Monster
```

### Player

The player contributes:

- current HP
- current Damage
- current gameplay state

### Monster

The Monster Definition may provide:

- HP
- Damage
- rewards

Monster Definitions are immutable Adventure Package content.

---

## 9.5 Item Modifier Integration

Items may modify combat statistics.

Example:

```yaml
items:

  - id: iron_sword

    title: Iron Sword

    modifiers:

      damage: 2
```

```yaml
items:

  - id: leather_armor

    title: Leather Armor

    modifiers:

      hp: 3
```

Modifiers are:

- passive
- automatically active
- equipment-free
- non-cumulative

For every supported statistic, only the highest modifier value found in Inventory is applied.

### Effective Statistics

Combat uses Effective Statistics rather than base Player State values.

Example:

```text
Effective HP =
Base HP
+
Highest HP Modifier
```

```text
Effective Damage =
Base Damage
+
Highest Damage Modifier
```

### Example

Player State:

```text
HP = 10
Damage = 3
```

Inventory:

```text
Leather Armor +3 HP
Plate Armor +8 HP
Iron Sword +2 Damage
Steel Sword +5 Damage
```

Result:

```text
Effective HP = 18
Effective Damage = 8
```

---

## 9.6 Monster Definition

Example:

```yaml
monsters:

  - id: orc_guard

    title: Orc Guard

    hp: 8

    damage: 2

    rewards:

      score: 5
```

Monster Definitions contain data only.

Combat logic is implemented by the Combat Engine.

Monster HP exists only during combat execution.

The MVP does not support persistent Monster state.

Reward definitions are templates.

Rewards affect gameplay only after conversion into Events.

Reward definitions do not directly modify state.

---

## 9.7 Combat Lifecycle

Every combat follows the same lifecycle.

```text
Combat Runtime Trigger
      ↓
Load Monster
      ↓
Calculate Effective Player Statistics
      ↓
Validate Combat
      ↓
Resolve Combat
      ↓
Determine Outcome
      ↓
Generate Events
      ↓
Execute Events
      ↓
Persist Save
```

All gameplay state mutations occur through Event execution.

State Store mutations occur during Event execution.

Combat itself never modifies the State Store.

---

## 9.8 Combat Triggers

Combat may be initiated through:

### Room Entry

```text
Enter Room
      ↓
Combat Runtime Trigger
```

### Object Interaction

```text
Interact Object
      ↓
Combat Runtime Trigger
```

### Event Execution

```text
Event
      ↓
Combat Runtime Trigger
```

Future Runtime Systems may introduce additional trigger sources.

---

## 9.9 Combat Resolution Algorithm

The MVP Combat System uses a turn-based combat model.

Combat is resolved automatically once initiated.

The player provides no input during combat execution.

A Combat Session exists only during runtime execution and is never persisted.

The Combat Session contains:

```text
Effective Player HP
Effective Player Damage
Monster HP
Monster Damage
Current Round
```

Combat state exists only in memory.

Combat state must never be stored in the State Store.

### Damage Calculation

Each attack uses the following formula:

```text
Damage =
Base Damage
+
Variance
```

where:

```text
Variance ∈ {-2, -1, 0, +1, +2}
```

Each Variance value must have equal probability.

The final Damage value must never be less than:

```text
0
```

Therefore:

```text
Damage = max(0, Base Damage + Variance)
```

### Combat Loop

Combat proceeds in rounds.

Each round consists of:

```text
Player Turn
      ↓
Monster Turn
```

The Combat Engine executes the following sequence:

```text
Combat Begins
      ↓
Player Attacks
      ↓
Calculate Damage
      ↓
Apply Damage To Monster
      ↓
Monster HP <= 0 ?
      ↓
Yes → Victory

No
      ↓
Wait 1 Second
      ↓
Monster Attacks
      ↓
Calculate Damage
      ↓
Apply Damage To Player
      ↓
Player HP <= 0 ?
      ↓
Yes → Defeat

No
      ↓
Wait 1 Second
      ↓
Next Round
```

Combat continues until one participant reaches zero HP.

### Victory

Victory occurs when:

```text
Monster HP <= 0
```

The Monster is defeated.

The player's remaining HP becomes the player's new HP value.

Victory Events are generated.

### Defeat

Defeat occurs when:

```text
Player HP <= 0
```

Defeat Events are generated.

The Death Recovery Flow defined in Chapter 6 is executed.

The Monster does not retain damage.

Future encounters begin using the Monster's original definition values.

### Example

Initial state:

```text
Player HP = 10
Player Damage = 3

Monster HP = 8
Monster Damage = 2
```

Round 1:

```text
Variance = +1
Damage = 4

Monster HP = 8 - 4 = 4
```

Round 2:

```text
Variance = -1
Damage = 1

Player HP = 10 - 1 = 9
```

Round 3:

```text
Variance = -1
Damage = 2

Monster HP = 4 - 2 = 2
```

Round 4:

```text
Variance = 0
Damage = 2

Player HP = 9 - 2 = 7
```

Round 5:

```text
Variance = 0
Damage = 3

Monster HP = 2 - 3 = -1
```

Result:

```text
Victory
```

Final Player HP:

```text
7
```

This value becomes the player's persisted HP after combat-generated Events complete successfully.

### Characteristics

The Combat Resolution Algorithm is:

- deterministic in structure
- data-driven
- replayable
- self-contained

Random variance is limited to:

```text
{-2, -1, 0, +1, +2}
```

Combat state is temporary.

Only the resulting Events may modify the State Store.

Implementations must not replace or modify this algorithm.

---

## 9.10 Combat Outcomes

A combat encounter produces one of the following outcomes:

### Victory

```text
Monster Defeated
```

### Defeat

```text
Player HP Reaches Zero
```

No additional outcome types are defined by the MVP.

---

## 9.11 Combat Outcome Model

Combat produces outcomes.

Outcomes generate Events.

Events modify the State Store.

```text
Combat
      ↓
Outcome
      ↓
Events
      ↓
State Store
```

This is the only valid path from combat resolution to gameplay state change.

Combat itself never modifies the State Store.

---

## 9.12 Victory Events

A victory typically generates Events.

Example:

```yaml
events:

  - id: defeat_orc

    actions:

      - type: modify_score

        parameters:

          amount: 5

      - type: set_flag

        parameters:

          flag: orc_defeated
```

Victory rewards are applied exclusively through Event execution.

---

## 9.13 Defeat Events

A defeat generates Recovery Events.

Example:

```text
Combat Defeat
      ↓
Death Event
      ↓
Recovery Event
      ↓
Recovery Flow
```

Combat defeat must integrate with the Death Recovery model defined in Chapter 6.

---

## 9.14 HP Interaction

Combat may reduce Player HP.

HP modifications must be expressed through Event Actions.

Example:

```yaml
- type: modify_hp

  parameters:

    amount: -2
```

Combat systems must never modify HP directly.

---

## 9.15 Reward Integration

Defeated Monsters may produce rewards.

Examples:

- Score
- Items
- Flags
- Future Content Access

Rewards are implemented through Events.

Reward processing must never bypass the Event System.

Rewards never modify gameplay state directly.

Rewards become effective only through Event execution.

---

## 9.16 Combat Conditions

Combat availability may be restricted by Conditions.

Example:

```yaml
required_condition: gate_open
```

Combat may begin only when the specified Condition evaluates to:

```text
true
```

Conditions never resolve combat.

Conditions only control availability.

The Combat System never determines whether combat is available.

Availability is determined entirely by the Condition System.

---

## 9.17 Encounter Availability

Encounter availability follows the standard content pipeline.

```text
State Store
      ↓
Conditions
      ↓
Available Encounter
      ↓
Combat
```

The Combat System does not determine encounter visibility.

The Condition System remains responsible for availability.

---

## 9.18 Combat Validation

Before combat execution the runtime validates:

- Monster existence
- required Monster fields
- State availability
- Condition requirements

Invalid encounters must not execute.

---

## 9.19 Combat Atomicity

Combat resolution is atomic.

A combat attempt either:

```text
Completes
```

or

```text
Fails
```

Partial combat outcomes must never be persisted.

Combat-generated Events are validated and executed using the standard Event System defined in Chapter 7.

Combat itself produces no persistent effects until generated Events complete successfully.

State changes occur only through successfully executed Events.

---

## 9.20 Combat Persistence

After combat-generated Events complete successfully:

```text
Event Execution
      ↓
Save Persistence
```

Combat does not maintain a separate save mechanism.

The standard Save System is used.

---

## 9.21 Combat Constraints

Combat must not:

- modify Adventure Package content
- bypass the Event System
- bypass the Condition System
- require internet connectivity
- execute arbitrary code

All combat consequences must ultimately be modeled through Event execution.

---

## 9.22 Combat System Principle

The central Combat System rule is:

```text
Combat determines outcomes.

Events apply outcomes.

State Store records outcomes.
```

The Combat System never owns gameplay state.

It operates exclusively through the Event System.

The Combat System never owns persistent gameplay state.

---

End of Chapter 9.
# 10. Save System

## 10.1 Purpose

This chapter defines the Save System used by the QR Adventure Engine.

The Save System is responsible for persisting gameplay progress between runtime sessions.

The Save System stores and restores the State Store.

Adventure Package content is never modified by the Save System.

---

## 10.2 Design Principles

The Save System must be:

- deterministic
- reliable
- version-aware
- platform-independent
- offline-capable

A saved game must be sufficient to reconstruct the complete gameplay situation.

Save behavior must be consistent across implementations.

---

## 10.3 Save System Philosophy

The Save System persists gameplay state.

The Save System does not persist gameplay logic.

Gameplay logic remains defined by:

```text
Adventure Package
```

Gameplay progress remains defined by:

```text
State Store
```

The Save System records state.

The Runtime reconstructs gameplay.

---

## 10.4 Save Model

The Save System persists:

```text
State Store
      +
Save Metadata
```

Result:

```text
Save Slot
```

A Save Slot represents a single playthrough of a single Adventure.

---

## 10.5 Save Slot Structure

Example:

```yaml
save_slot:

  state:

    world_state: {}

    player_state: {}

  metadata: {}
```

The Save Slot is the smallest independently restorable unit.

---

## 10.6 Saved Data

The Save System must persist all State Store contents.

### World State

```text
Inventory
Flags
Timers
```

### Player State

```text
Current Room
HP
Damage
Score
```

### Save Metadata

```text
adventure_id
adventure_version
created_at
last_played_at
```

---

## 10.7 Non-Persisted Data

The Save System must never persist:

```text
Rendered Content
Available Content
Condition Results
Temporary UI State
Loaded Entity Definitions
Runtime Caches
```

These values are reconstructed when required.

---

## 10.8 Derived Data

The Save System must never persist derived values.

Examples:

```text
Effective HP
Effective Damage
Available Content
Condition Results
Combat Session State
```

Derived values are reconstructed during Runtime reconstruction.

Derived values do not belong to the State Store.

They are produced by Runtime Systems from:

```text
Adventure Package
+
State Store
```

---

## 10.9 State Reconstruction

Gameplay reconstruction is based on:

```text
Adventure Package
        +
Stored State
```

The Runtime loads Adventure content from the Adventure Package.

The Runtime loads progression from the Save Slot.

No additional information should be required.

The Runtime may evaluate active timers after reconstruction.

Timer evaluation occurs after State Store restoration and follows the Runtime Flow defined in Chapter 6.

---

## 10.10 Save Creation

A Save Slot is created when an Adventure is started.

Initial content is derived from:

```text
Adventure Package
```

Initial state is derived from:

```text
State Model
```

The Save System must create a valid initial Save Slot before gameplay begins.

---

## 10.11 Automatic Saving

Automatic saving is required.

The Runtime should persist state after successful Event execution.

Example:

```text
Event Execution
      ↓
State Store Updated
      ↓
Save Persistence
```

Manual save operations are not required by the MVP.

---

## 10.12 Save Consistency

The Save System must preserve consistency.

A Save operation either:

```text
Succeeds
```

or

```text
Fails
```

Partial Save updates must not occur.

Corrupted intermediate Save states must never be persisted.

---

## 10.13 Save Atomicity

Save creation and Save updates must be atomic.

Requirements:

- complete write
- complete replace
- no partial state

The Runtime must never load partially written Save data.

---

## 10.14 Save Validation

Before loading a Save Slot the Runtime validates:

- Save structure
- Adventure identifier
- Adventure version
- State schema
- Metadata schema

Invalid Save Slots must not be loaded.

Version compatibility must be verified before any State Store data is loaded.

Incompatible Save Slots must be rejected before reconstruction begins.

---

## 10.15 Adventure Binding

Every Save Slot belongs to exactly one Adventure.

Example:

```yaml
metadata:

  adventure_id: black_tower
```

A Save Slot must never be loaded into a different Adventure.

---

## 10.16 Version Binding

Every Save Slot records the Adventure Version.

Example:

```yaml
metadata:

  adventure_version: 1.0
```

The Save System must verify version compatibility before loading.

---

## 10.17 Version Compatibility

The MVP does not require Save migration.

If a Save references an incompatible Adventure Version:

```text
Load Rejected
```

Implementations may provide migration support in future versions.

Version rejection occurs before Save loading.

No gameplay state may be reconstructed from an incompatible Save Slot.

---

## 10.18 Single Save Slot Model

The MVP supports:

```text
One Adventure
        ↓
One Active Save Slot
```

Starting a new playthrough replaces the existing active Save Slot unless archived externally.

This behavior is consistent with the State Model defined in Chapter 4.

Future versions may support multiple Save Slots.

Multiple Save Slots are outside the scope of the MVP.

---

## 10.19 Save Loading

Loading proceeds as follows:

```text
Select Save
      ↓
Validate Save
      ↓
Verify Version Compatibility
      ↓
Load State Store
      ↓
Load Metadata
      ↓
Evaluate Active Timers
      ↓
Resume Runtime
```

Timer evaluation follows the standard Runtime Flow.

Save loading itself does not execute gameplay Events.

---

## 10.20 Runtime Reconstruction

After Save loading the Runtime reconstructs gameplay context.

Reconstruction proceeds as follows:

```text
State Store Restored
      ↓
Evaluate Conditions
      ↓
Determine Available Content
      ↓
Resume Gameplay
```

Condition evaluation follows the Condition System defined in Chapter 8.

No Condition results are stored in Save data.

---

## 10.21 Save Resume

After loading:

```text
State Store
      ↓
Current Room
      ↓
Resume Adventure
```

The Runtime resumes gameplay from:

```text
player_state.current_room
```

The Save System is not responsible for content rendering.

The Runtime performs rendering after successful load.

Available gameplay content is reconstructed through Condition evaluation rather than persistence.

---

## 10.22 Timer Persistence

Runtime Timer Instances are persisted.

Example:

```yaml
timers:

  guard_patrol:

    state: active

    expires_at: 2026-10-03T12:30:00Z
```

Timer Definitions remain part of the Adventure Package.

Timer Instances remain part of the State Store.

These concepts must not be confused.

```text
Timer Definition
      ↓
Adventure Package
```

```text
Timer Instance
      ↓
State Store
```

The Save System persists Timer Instances only.

---

## 10.23 Combat Persistence

The MVP does not persist Combat Sessions.

The Save System stores combat consequences only.

Examples:

```text
HP Changes
Score Changes
Flags
Rewards
```

The Save System does not store:

```text
Monster HP
Combat State
Combat Session
Combat Round
Combat Turns
Effective HP
Effective Damage
```

The State Store contains no combat-specific runtime state.

Combat outcomes are persisted only after successful Event execution.

---

## 10.24 Save Constraints

The Save System must not:

- modify Adventure Packages
- execute Events
- evaluate Conditions
- render content
- introduce gameplay state

The Save System records state only.

---

## 10.25 Save Schema Consistency

The Save System stores:

```yaml
save_slot:

  state:

    world_state: {}

    player_state: {}

  metadata: {}
```

This structure is the canonical Save format.

Implementations may use different physical storage mechanisms.

Logical structure must remain equivalent.

---

## 10.26 Save Failure Handling

When saving fails:

```text
State Store
      ↓
Save Failure
```

The Runtime must preserve the current State Store.

Adventure Package content must remain unchanged.

The Runtime should report the error.

Failed save operations must not produce partially valid Save Slots.

---

## 10.27 Save System Principle

The central Save System rule is:

```text
Adventure Package defines content.

State Store defines progress.

Save System preserves progress.
```

Together they provide:

```text
Install
    ↓

Play
    ↓

Persist
    ↓

Resume
```

---

End of Chapter 10.
# 11. Navigation & Access System

## 11.1 Purpose

This chapter defines the Navigation & Access System used by the QR Adventure Engine.

The Navigation & Access System determines how players discover and access content within an Adventure.

It is responsible for:

- QR-based navigation
- Room access
- Object access
- Monster access
- content accessibility
- progression control
- Gate evaluation

The system operates through the Condition System and Runtime Flow.

It does not own gameplay state.

---

## 11.2 Design Principles

The Navigation & Access System must be:

- deterministic
- data-driven
- offline-capable
- condition-based
- replayable

Navigation availability must be derived entirely from:

```text
Adventure Package
+
State Store
```

The Navigation System must never introduce hidden progression state.

---

## 11.3 Navigation Philosophy

Navigation controls what the player may access.

Navigation does not determine what happens after access.

Content availability is determined through Conditions.

Content consequences are determined through Events.

```text
Conditions
      ↓
Available Content
      ↓
Player Access
      ↓
Events
```

This separation is fundamental to the engine architecture.

---

## 11.4 Navigation Entities

The Navigation System evaluates accessibility of content definitions.

These include:

- QR Mappings
- Rooms
- Objects
- Monsters
- Future Content Types

The Navigation System does not modify these entities.

It determines whether they are currently accessible.

QR Mappings are the primary navigation entry points within the Runtime.

Navigation decisions are applied after QR resolution.

---

## 11.5 Access Model

Every content element exists in one of two accessibility states.

```text
Accessible
```

or

```text
Unavailable
```

Availability is determined exclusively through Condition evaluation.

---

## 11.6 Room Access

Rooms may be freely accessible.

Example:

```yaml
rooms:

  - id: crypt

    title: Ancient Crypt
```

or conditionally accessible.

Example:

```yaml
rooms:

  - id: crypt

    required_condition: crypt_unlocked
```

The specified Condition must evaluate to:

```text
true
```

before access is granted.

`required_condition` is a Navigation System field applied to content definitions.

The referenced Condition must be defined in the Adventure Package.

---

## 11.7 Object Access

Objects may be conditionally available.

Example:

```yaml
objects:

  - id: ancient_book

    required_condition: library_open
```

The Runtime evaluates the required Condition before permitting interaction.

`required_condition` references a Condition identifier defined in Chapter 8.

---

## 11.8 Monster Access

Monsters may be conditionally available.

Example:

```yaml
monsters:

  - id: orc_guard

    required_condition: gate_open
```

Monster availability is determined through the Condition System.

Combat availability is never determined by the Combat System itself.

---

## 11.9 Gate Model

Gates are an access-control mechanism.

A Gate references a Condition.

In the MVP, Gates are represented through `required_condition` declarations.

Example:

```yaml
required_condition: has_key
```

Runtime evaluation:

```text
Gate
      ↓
Condition
      ↓
true / false
      ↓
Access Granted / Denied
```

Gates contain no independent state.

---

## 11.10 Navigation Evaluation

Navigation evaluation follows the standard Runtime pipeline.

```text
State Store
      ↓
Evaluate Conditions
      ↓
Determine Available Content
      ↓
Present Content
```

The Navigation System does not maintain cached access state.

Availability is always derived.

---

## 11.11 Available Content

Available content may include:

- Rooms
- Objects
- Monsters
- Narrative Elements
- Future Content Types

Availability is calculated dynamically.

Available Content must never be persisted.

---

## 11.12 Hidden Content

Unavailable content remains part of the Adventure Package.

Example:

```text
Room Exists
      ↓
Condition = false
      ↓
Room Unavailable
```

Content visibility is independent of content existence.

---

## 11.13 QR-Based Navigation

The QR Adventure Engine uses physical QR codes as the primary navigation mechanism.

Navigation does not require predefined Room-to-Room connections.

Players discover and scan QR codes located in the physical environment.

Each QR code resolves through the QR Mapping System.

```text
QR Scan
      ↓
QR Mapping
      ↓
Target Entity
      ↓
Condition Evaluation
      ↓
Access Decision
```

The Runtime determines whether the referenced content is currently accessible.

QR resolution is performed through the QR Mapping definitions described in Chapter 5.

QR discovery is distinct from content accessibility.

Discovery occurs in the physical world.

Accessibility is determined by the Runtime.

---

## 11.14 Physical Discovery

Physical discovery occurs outside the Runtime.

Examples include:

- finding a QR code
- visiting a location
- examining a printed object
- obtaining a clue

The Runtime does not determine whether a QR code has been physically discovered.

The Runtime only determines whether the scanned content may be accessed.

---

## 11.15 QR Resolution and Access

Scanning a QR code does not guarantee access.

Example:

```text
QR Scanned
      ↓
Resolve Target
      ↓
Evaluate Required Condition
      ↓
Access Granted
```

or

```text
QR Scanned
      ↓
Resolve Target
      ↓
Evaluate Required Condition
      ↓
Access Denied
```

Condition evaluation occurs after QR resolution and before content presentation.

Access decisions are performed through Condition evaluation as defined in Chapter 8.

---

## 11.16 QR Discovery and Access

The Runtime distinguishes between:

### Not Yet Scanned

A QR code exists in the physical world but has not yet been scanned.

This state exists outside the Runtime.

### Accessible

A scanned QR code references content whose required Conditions evaluate to true.

### Unavailable

A scanned QR code references content whose required Conditions evaluate to false.

Example:

```text
QR Scanned
      ↓
Condition = true
      ↓
Accessible
```

Example:

```text
QR Scanned
      ↓
Condition = false
      ↓
Unavailable
```

The Runtime manages only accessibility.

Physical QR discovery exists outside the scope of this specification.

Discovery and accessibility are distinct concepts.

QR discovery occurs in the physical world.

Accessibility is determined by the Runtime through the Condition System.

---

## 11.17 Free Navigation Model

The MVP does not require predefined Room-to-Room navigation.

Players may attempt to scan any valid QR code in any order.

Progression is controlled through:

- Conditions
- Gates
- Events
- State Store

rather than through fixed navigation graphs.

Navigation progression is controlled through State Store changes generated by Events as defined in Chapter 7.

---

## 11.18 Navigation Validation

Before content becomes accessible the Runtime validates:

- referenced Conditions
- referenced Rooms
- referenced Objects
- referenced Monsters
- access definitions

Invalid access definitions must fail validation.

---

## 11.19 Navigation Reconstruction

Following Save loading:

```text
Restore State Store
      ↓
Evaluate Active Timers
      ↓
Evaluate Conditions
      ↓
Determine Available Content
      ↓
Resume Adventure
```

Navigation availability is reconstructed.

It is never persisted.

---

## 11.20 Navigation and Events

Navigation itself never modifies the State Store.

However, Events may change future navigation.

Example:

```text
Player Obtains Key
      ↓
Set Flag
      ↓
Condition Changes
      ↓
Door Becomes Accessible
```

Navigation responds to state changes.

Events create state changes.

---

## 11.21 Navigation and Conditions

Conditions are the sole authority for availability decisions.

The Navigation System must not:

- bypass Conditions
- override Conditions
- cache Condition outcomes as gameplay state

Availability is always derived from current state.

---

## 11.22 Navigation Constraints

The Navigation System must not:

- modify the State Store
- execute Events
- modify Adventure Package content
- introduce hidden progression state
- require internet connectivity

Navigation is a read-only runtime service.

---

## 11.23 Navigation Schema

The Navigation System introduces the following Adventure Package field:

```yaml
required_condition: condition_id
```

This field may be applied to any access-controlled content definition.

Examples:

```yaml
required_condition: crypt_unlocked
```

```yaml
required_condition: gate_open
```

The referenced Condition must exist.

The referenced Condition must be defined in accordance with Chapter 8.

---

## 11.24 Navigation System Principle

The central Navigation System rule is:

```text
Conditions determine access.

Navigation exposes access.

Events change access.
```

Together they create progression:

```text
State Store
      ↓

Conditions
      ↓

Available Content
      ↓

Player Interaction
      ↓

Events
      ↓

Updated State Store
```

This principle establishes the relationship between:

- the State Model defined in Chapter 4
- the Event System defined in Chapter 7
- the Condition System defined in Chapter 8

and explains how progression emerges from state changes.

Additional QR Navigation Principle:

```text
QR codes determine what can be discovered.

Conditions determine what is accessible.

Events determine what becomes accessible.
```

---

End of Chapter 11.

# 12. Validation System

## 12.1 Purpose

This chapter defines the Validation System used by the QR Adventure Engine.

The Validation System ensures that Adventure Packages, Save Slots, and Runtime references are structurally correct and internally consistent.

Validation exists to:

- prevent invalid content
- prevent broken references
- prevent runtime corruption
- support deterministic execution
- ensure package integrity

Validation does not modify gameplay state.

---

## 12.2 Design Principles

The Validation System must be:

- deterministic
- data-driven
- repeatable
- side-effect free
- implementation-independent

Given identical input, validation must always produce identical results.

Validation never modifies:

- Adventure Packages
- State Store
- Save Slots

Validation only evaluates correctness.

---

## 12.3 Validation Philosophy

Validation verifies consistency before execution.

The Runtime assumes validated content.

Validation occurs before:

- gameplay execution
- Event execution
- Condition evaluation
- Save loading

Invalid content must never execute.

---

## 12.4 Validation Targets

The Validation System evaluates:

### Adventure Package

```text
Rooms
Objects
Items
Monsters
Timers
Events
Conditions
QR Mappings
```

### Save Slots

```text
State Store
Metadata
```

### Runtime References

```text
Entity References
Condition References
Timer References
QR References
Action References
```

---

## 12.5 Validation Outcomes

Validation produces one of two outcomes.

### Valid

```text
Validation Passed
```

### Invalid

```text
Validation Failed
```

Validation results are deterministic.

No additional validation outcome states are defined by the MVP.

---

## 12.6 Package Validation

Adventure Package validation verifies:

- required sections
- entity structure
- schema compliance
- identifier uniqueness
- internal references

A Package must be validated before gameplay begins.

---

## 12.7 Identifier Validation

Identifiers must be:

- unique
- non-empty
- stable

The following identifier groups are independently validated:

```text
Room IDs
Object IDs
Item IDs
Monster IDs
Timer IDs
Event IDs
Condition IDs
QR Mapping IDs
```

Duplicate identifiers are invalid.

---

## 12.8 Reference Validation

All references must resolve successfully.

Examples:

```yaml
required_condition: gate_open
```

```yaml
timer: guard_patrol
```

```yaml
item: bronze_key
```

Referenced entities must exist.

Broken references invalidate the Package.

---

## 12.9 Event Validation

Event validation follows the Event System defined in Chapter 7.

Validation verifies:

- Event identifiers
- Action structure
- Action types
- Action parameters
- referenced entities

Example:

```yaml
- type: add_item

  parameters:

    item: bronze_key
```

The referenced Item must exist.

---

## 12.10 Condition Validation

Condition validation follows the Condition System defined in Chapter 8.

Validation verifies:

- Condition identifiers
- Condition types
- parameter structure
- referenced entities
- referenced Conditions

Example:

```yaml
type: and

parameters:

  operands:

    - has_key
    - gate_open
```

All referenced Conditions must exist.

---

## 12.11 Navigation Validation

Navigation validation follows the Navigation & Access System defined in Chapter 11.

Validation verifies:

- required_condition references
- QR Mapping references
- content accessibility definitions

Example:

```yaml
required_condition: crypt_unlocked
```

The referenced Condition must exist.

---

## 12.12 QR Mapping Validation

Every QR Mapping must resolve to a valid target.

Example:

```yaml
qr_mappings:

  - code: crypt_entrance

    target: room:crypt
```

Validation verifies:

- mapping identifiers
- target structure
- target existence
- target type

Invalid targets are prohibited.

---

## 12.13 Monster Validation

Monster validation verifies:

- Monster identifiers
- HP values
- damage values
- reward definitions

Example:

```yaml
hp: 5

damage: 2
```

Numeric values must satisfy specification constraints.

---

## 12.14 Item Validation

Item validation verifies:

- Item identifiers
- modifier definitions
- modifier types
- modifier values

Example:

```yaml
modifiers:

  damage: 5
```

Example:

```yaml
modifiers:

  hp: 3
```

Modifier definitions must use valid statistic identifiers.

Modifier values must satisfy the Item Modifier rules defined in Chapter 9.

Invalid modifier definitions invalidate the Item.

---

## 12.15 Timer Validation

Timer validation verifies:

- Timer identifiers
- duration definitions
- timer references

Example:

```yaml
duration_minutes: 15
```

Duration values must be valid.

---

## 12.16 Save Validation

Save validation follows the Save System defined in Chapter 10.

Validation verifies:

- Save structure
- metadata
- State Store schema
- Adventure binding
- version compatibility

Invalid Save Slots must not be loaded.

---

## 12.17 Schema Validation

Schema validation verifies structural correctness.

Example:

```yaml
- type: modify_hp

  parameters:

    amount: -2
```

Required fields must exist.

Unexpected field types are invalid.

Schema validation occurs before semantic validation.

---

## 12.18 Semantic Validation

Semantic validation verifies meaning.

### Valid Structure

```yaml
- type: add_item

  parameters:

    item: bronze_key
```

### Invalid Semantic Reference

```yaml
- type: add_item

  parameters:

    item: missing_item
```

The structure is valid.

The reference is invalid.

---

## 12.19 Runtime Validation

Runtime Validation verifies runtime context rather than Adventure Package structure.

Adventure Package structure is validated during Package Validation.

Runtime Validation evaluates whether execution may safely continue within the current Runtime context.

Examples include:

- QR scans
- Event triggers
- Save loading
- Combat initialization

Runtime validation must not modify gameplay state.

Runtime Validation occurs only after:

- Package Validation has succeeded
- Save Validation has succeeded

Runtime Validation assumes previously validated Adventure content and Save data.

---

## 12.20 Validation Order

Validation proceeds in the following order:

```text
Schema Validation
      ↓
Identifier Validation
      ↓
Reference Validation
      ↓
Semantic Validation
      ↓
Runtime Execution
```

Later stages assume previous stages succeeded.

---

## 12.21 Validation Failure

Validation failures must fail safely.

Example:

```text
Validation Failed
      ↓
Execution Cancelled
```

A validation failure must never:

- mutate State Store
- execute Events
- load invalid Saves
- corrupt Runtime state

---

## 12.22 Validation Reporting

Implementations should provide validation feedback.

Reports may include:

- invalid identifiers
- duplicate identifiers
- broken references
- schema violations

Reporting format is implementation-specific.

Validation behavior is not.

---

## 12.23 Validation Constraints

The Validation System must not:

- modify Adventure Packages
- modify Save Slots
- modify State Store
- execute Events
- evaluate gameplay outcomes

Validation is read-only.

---

## 12.24 Validation Severity Levels

Validation failures are classified into two categories.

### Fatal Error

Fatal Errors prevent execution.

Examples:

- invalid schema
- duplicate identifiers
- broken references
- incompatible Save version

Fatal Errors must stop processing.

### Validation Warning

Warnings do not prevent execution.

Examples:

- unused Conditions
- unused Events
- unreachable content

Warnings may be reported but must not invalidate content.

Warnings are advisory only.

Warnings do not affect Validation Outcomes.

Only Fatal Errors may produce:

```text
Validation Failed
```

The validation result remains binary:

```text
Validation Passed
```

or

```text
Validation Failed
```

---

## 12.25 Package Validation Passes

Package validation should proceed in multiple passes.

Recommended order:

```text
Pass 1
Schema Validation

Pass 2
Identifier Validation

Pass 3
Reference Validation

Pass 4
Semantic Validation

Pass 5
Consistency Validation
```

Later passes may assume earlier passes succeeded.

Consistency Validation verifies cross-system rules defined by this specification.

Examples include:

- Event references matching Adventure Package definitions
- Navigation references matching Condition definitions
- Save structures matching the State Model
- Combat definitions matching Event System requirements

---

## 12.26 Dependency Validation

The validator must verify dependency chains.

Example:

```text
Event
      ↓
Action
      ↓
Item Reference
      ↓
Existing Item
```

A dependency chain is valid only when every referenced element exists.

Validation must detect:

- missing entities
- circular references
- broken dependency chains

---

## 12.27 Circular Reference Rules

Conditions may reference other Conditions.

Circular references are prohibited.

Invalid example:

```text
Condition A
      ↓
Condition B
      ↓
Condition A
```

The validator must detect cycles.

Circular dependencies invalidate the Adventure Package.

The MVP defines circular reference validation only for Conditions.

Event-to-Event references are not supported by the Event System defined in Chapter 7.

Validation of Event dependency cycles is therefore not required.

---

## 12.28 Event Action Validation Rules

Each Action Type defines required parameters.

Example:

```yaml
- type: add_item

  parameters:

    item: bronze_key
```

Validation verifies:

- Action Type existence
- required parameters
- parameter types
- parameter values

Missing required parameters invalidate the Event.

Validation rules follow the Event System defined in Chapter 7.

---

## 12.29 Condition Validation Rules

Each Condition Type defines required parameters.

Example:

```yaml
type: inventory_contains

parameters:

  item: bronze_key
```

Validation verifies:

- Condition Type existence
- required parameters
- parameter types
- parameter values

Invalid Conditions must not evaluate.

Validation rules follow the Condition System defined in Chapter 8.

---

## 12.30 Accessibility Validation

Access-controlled content must reference valid Conditions.

Example:

```yaml
required_condition: crypt_unlocked
```

Validation verifies:

- referenced Condition exists
- referenced Condition is valid

Invalid access definitions invalidate the content definition.

Accessibility validation follows the Navigation & Access System defined in Chapter 11.

---

## 12.31 Save Recovery Rules

Invalid Save Slots must not be loaded.

Validation failure must always result in:

```text
Load Rejected
```

Recovery behavior after rejection is implementation-specific.

Examples may include:

- creating a new Save
- selecting another Save
- requesting user action

Loading invalid state is prohibited.

---

## 12.32 Validation Report Structure

A Validation Report should contain:

```yaml
result: failed

errors:

  - code: MISSING_ITEM

    location: events.obtain_key

    message: Referenced Item does not exist

warnings: []
```

Reporting structure is implementation-specific.

Diagnostic information should be machine-readable whenever possible.

Warnings do not affect validation outcomes.

They provide advisory information only.

---

## 12.33 Validation Runtime Boundary

Validation forms the trust boundary between authored content and runtime execution.

```text
Adventure Package
      ↓
Validation
      ↓
Runtime
      ↓
Events
      ↓
State Store
```

Only successfully validated content may reach the Runtime.

All State Store mutations occur through the Event System after successful validation.

Validation protects all downstream systems from inconsistent content.

---

## 12.34 Validation System Principle

The central Validation System rule is:

```text
Invalid content must never execute.
```

Validation exists to protect:

```text
Adventure Package
      ↓
Runtime
      ↓
State Store
```

and guarantees that all runtime systems operate on consistent data.

---

End of Chapter 12.

# 13. Package Lifecycle System

## 13.1 Purpose

This chapter defines the Package Lifecycle System used by the QR Adventure Engine.

The Package Lifecycle System governs how Adventure Packages are created, validated, installed, loaded, activated, updated, and removed.

The system is responsible for:

- Package creation
- Package installation
- Package validation
- Package loading
- Package activation
- Package versioning
- Package replacement
- Package removal

The Package Lifecycle System does not modify gameplay state.

---

## 13.2 Design Principles

The Package Lifecycle System must be:

- deterministic
- version-aware
- validation-driven
- platform-independent
- offline-capable

Adventure Packages are immutable content definitions.

Runtime state is stored separately in the State Store and Save System.

---

## 13.3 Lifecycle Philosophy

Adventure content and gameplay progress are independent concepts.

Adventure Packages define content.

Save Slots define progress.

The Package Lifecycle System manages content.

The Save System manages progress.

```text
Adventure Package
      ↓
Defines Content

Save Slot
      ↓
Defines Progress
```

This separation is fundamental to the engine architecture.

---

## 13.4 Lifecycle Stages

An Adventure Package progresses through the following lifecycle:

```text
Created
      ↓
Validated
      ↓
Installed
      ↓
Loaded
      ↓
Active
      ↓
Archived / Removed
```

These lifecycle stages represent Package States.

A Package may only progress through the Lifecycle via valid state transitions.

Direct transitions that bypass Validation are prohibited.

### Lifecycle State Definitions

```text
Install
```

Makes a validated Package available to the Runtime.

```text
Load
```

Reads Package content into Runtime memory.

```text
Activate
```

Begins gameplay using a loaded Package and a valid Save Slot.

---

## 13.5 Package Creation

Adventure Packages are authored outside the Runtime.

Creation may involve:

- Adventure design tools
- Authoring tools
- Manual editing
- Package generators

Package creation is outside the Runtime scope.

The Runtime assumes Adventure Packages already exist.

---

## 13.6 Package Validation

Before installation, an Adventure Package must pass Validation.

Validation follows the Validation System defined in Chapter 12.

```text
Adventure Package
      ↓
Validation
      ↓
Valid / Invalid
```

Invalid Packages must not be installed.

---

## 13.7 Package Installation

Installation makes an Adventure Package available to the Runtime.

Installation requires:

- successful validation
- Adventure identifier
- Package version

Example:

```text
Validated Package
      ↓
Install
      ↓
Installed Package
```

Installation does not create gameplay state.

Installation does not create Save Slots.

---

## 13.8 Package Metadata

Lifecycle operations depend on Adventure Package metadata.

Example:

```yaml
adventure:

  id: black_tower

  title: Black Tower

  version: 1.0
```

Required metadata includes:

- Adventure Identifier
- Adventure Title
- Adventure Version

Additional metadata may be supported by future versions.

---

## 13.9 Package Identity

The Adventure Identifier uniquely identifies an Adventure.

Example:

```yaml
id: black_tower
```

Adventure Identifiers must be:

- unique
- stable
- non-empty

Changing an Adventure Identifier creates a new Adventure identity.

---

## 13.10 Package Versioning

Every Adventure Package must define a Version.

Example:

```yaml
version: 1.0
```

Version identifiers are used by:

- Save Validation
- Save Compatibility Checks
- Package Management

Version values must remain stable after publication.

---

## 13.11 Package Loading

Loading prepares an installed Package for Runtime use.

Example:

```text
Installed Package
      ↓
Load Package
      ↓
Runtime Content
```

Loading does not modify the Adventure Package.

Loading does not modify Save Slots.

Loading does not create gameplay state.

---

## 13.12 Package Activation

An Adventure becomes Active when:

- Package Loading succeeds
- Save Slot Loading succeeds

Example:

```text
Load Package
      ↓
Load Save Slot
      ↓
Initialize Runtime
      ↓
Adventure Active
```

Only one Adventure may be active at a time in the MVP.

---

## 13.13 Initial Adventure Startup

Starting a new Adventure proceeds as follows:

```text
Select Adventure
      ↓
Validate Package
      ↓
Install Package
      ↓
Create Save Slot
      ↓
Activate Adventure
```

The Runtime must create a valid initial Save Slot before gameplay begins.

---

## 13.14 Existing Adventure Startup

Resuming an Adventure proceeds as follows:

```text
Select Adventure
      ↓
Validate Package
      ↓
Load Save Slot
      ↓
Validate Save
      ↓
Activate Adventure
```

Gameplay resumes using the Save System defined in Chapter 10.

---

## 13.15 Package Updates

A Package may be replaced by a newer Package Version.

Example:

```text
Version 1.0
      ↓
Version 1.1
```

Update behavior is subject to Version Compatibility rules.

The MVP does not require automatic Save migration.

---

## 13.16 Package Compatibility

Package compatibility is determined by:

- Adventure Identifier
- Adventure Version

A Save Slot may be loaded only when compatibility requirements are satisfied.

Compatibility validation occurs before Runtime activation.

---

## 13.17 Package Replacement

Replacing a Package follows this process:

```text
Validate New Package
      ↓
Verify Compatibility
      ↓
Replace Package
      ↓
Reload Runtime
```

Invalid Packages must not replace existing Packages.

---

## 13.18 Package Removal

Removing a Package detaches it from the Runtime.

Example:

```text
Installed Package
      ↓
Remove Package
      ↓
Package Removed
```

Package removal does not modify Adventure Package content.

Associated Save Slots cannot be loaded while the Adventure Package is unavailable.

Removing a Package does not automatically delete associated Save Slots.

---

## 13.19 Save Relationship

Adventure Packages and Save Slots have a one-to-many relationship.

Example:

```text
Adventure Package
      ↓
Save Slot
```

The MVP supports one active Save Slot per Adventure.

Future versions may support multiple Save Slots.

---

## 13.20 Package Reconstruction

Runtime reconstruction follows:

```text
Adventure Package
      +
Save Slot
      ↓
State Store
      ↓
Runtime Context
```

This process follows the Runtime Flow defined in Chapter 6.

---

## 13.21 Package Validation Boundary

Only validated Packages may enter the Runtime.

```text
Package
      ↓
Validation
      ↓
Runtime
```

Validation forms the trust boundary between authored content and executable Adventure content.

---

## 13.22 Package Constraints

The Package Lifecycle System must not:

- modify State Store
- execute Events
- evaluate Conditions
- alter Adventure content during Runtime
- require internet connectivity

The Package Lifecycle System manages content lifecycle only.

---

## 13.23 Package Schema Consistency

The Package Lifecycle System relies on the canonical Adventure Package structure defined in Chapter 5.

Example:

```yaml
adventure:
rooms:
objects:
items:
monsters:
timers:
events:
conditions:
qr_mappings:
```

Lifecycle operations must preserve schema integrity.

---

## 13.24 Runtime Separation

The Runtime distinguishes between:

### Adventure Package

```text
Static Content
```

### State Store

```text
Dynamic Progress
```

### Save Slot

```text
Persisted Progress
```

These concepts must never be confused.

---

## 13.25 Package Lifecycle Principle

The central Package Lifecycle rule is:

```text
Adventure Packages define content.

Save Slots define progress.

Runtime combines both.
```

Lifecycle flow:

```text
Create
      ↓
Validate
      ↓
Install
      ↓
Load
      ↓
Play
      ↓
Persist
      ↓
Resume
```

This principle establishes the relationship between:

- Chapter 5 Package Format
- Chapter 6 Runtime Flow
- Chapter 10 Save System
- Chapter 12 Validation System

---

End of Chapter 13.

# 14. Error Handling System

## 14.1 Purpose

This chapter defines the Error Handling System used by the QR Adventure Engine.

The Error Handling System defines how the Runtime detects, classifies, reports, and responds to errors.

The system exists to:

- preserve Runtime stability
- prevent State Store corruption
- prevent invalid execution
- support deterministic behavior
- provide diagnostic information

The Error Handling System does not modify gameplay rules.

---

## 14.2 Design Principles

The Error Handling System must be:

- deterministic
- fail-safe
- state-preserving
- offline-capable
- implementation-independent

Errors must never cause undefined Runtime behavior.

Given identical errors and identical Runtime state, the Runtime must always respond consistently.

---

## 14.3 Error Handling Philosophy

Errors are Runtime failures.

Errors are distinct from gameplay outcomes.

### Gameplay Outcome

```text
Player Defeat
```

### Runtime Error

```text
Missing Condition Reference
```

Gameplay outcomes are expected.

Errors are unexpected.

The Runtime must never treat gameplay outcomes as system failures.

---

## 14.4 Error Categories

The MVP defines the following error categories:

```text
Validation Errors
Package Errors
Save Errors
Reference Errors
Runtime Errors
Content Errors
```

Additional categories may be introduced in future versions.

Error categories describe error origin.

A single Runtime failure may belong to multiple categories simultaneously.

Example:

```text
Missing Condition Reference
```

may be both:

- a Validation Error
- a Reference Error
- a Content Error

Error categories are not mutually exclusive.

---

## 14.5 Validation Errors

Validation Errors originate from the Validation System defined in Chapter 12.

Examples:

- invalid schema
- duplicate identifiers
- broken references
- incompatible Save version

Validation Errors prevent execution.

Invalid content must never execute.

---

## 14.6 Package Errors

Package Errors occur when Adventure Packages cannot be processed correctly.

Examples:

- missing Package
- corrupted Package
- unreadable Package
- unsupported Package version

Package Errors prevent Package activation.

---

## 14.7 Save Errors

Save Errors occur when Save data cannot be processed correctly.

Examples:

- missing Save
- corrupted Save
- invalid Save structure
- incompatible Save version

Save Errors prevent Save loading.

Save Errors must not modify the State Store.

---

## 14.8 Reference Errors

Reference Errors occur when Runtime systems attempt to access invalid references.

Examples:

```yaml
required_condition: missing_condition
```

```yaml
item: missing_item
```

Reference Errors indicate invalid content.

Correctly validated content should never generate Reference Errors.

---

## 14.9 Runtime Errors

Runtime Errors occur during system execution.

Examples:

- QR resolution failure
- timer processing failure
- save persistence failure
- package loading failure

Runtime Errors must be handled without corrupting Runtime state.

---

## 14.10 Content Errors

Content Errors originate from authored Adventure content.

Examples:

- invalid metadata
- malformed entities
- semantic inconsistencies
- unsupported definitions

Content Errors must be detected through Validation whenever possible.

---

## 14.11 Error Severity Levels

Errors are classified into severity levels.

### Fatal Error

Fatal Errors prevent continued execution.

Examples:

- Package Validation Failure
- invalid Save
- corrupted Package

Fatal Errors require operation cancellation.

### Recoverable Error

Recoverable Errors allow Runtime continuation.

Examples:

- Save persistence failure
- temporary Runtime issues
- retryable Runtime operations

Recovery behavior is implementation-specific.

---

## 14.12 Error Detection

Errors may be detected during:

```text
Validation
Package Loading
Save Loading
Runtime Execution
Combat Processing
Timer Processing
QR Resolution
```

Detection must occur before invalid state can be committed.

---

## 14.13 Error Reporting

Implementations should provide error reporting.

Reports may include:

- error code
- severity
- location
- description

Example:

```yaml
code: MISSING_CONDITION

severity: FatalError

location: room.crypt

message: Referenced Condition does not exist
```

Reporting structure is implementation-specific.

---
## 14.14 Error Logging

Implementations may maintain Runtime logs.

Logs may contain:

- errors
- warnings
- diagnostic information

Logging behavior is implementation-specific.

Logging must not change Runtime behavior.

---

## 14.15 Error Isolation

Errors should be isolated whenever possible.

Example:

```text
Save Failure
      ↓
Save Operation Cancelled
      ↓
Gameplay Continues
```

An error in one Runtime subsystem should not automatically corrupt other Runtime subsystems.

---

## 14.16 State Protection

Error handling must preserve:

- State Store integrity
- Save Slot integrity

The Runtime must never leave the State Store in a partially modified state.

Examples:

```text
Failed Event
      ↓
Rollback
```

```text
Failed Save
      ↓
Keep Existing Save
```

Error handling must preserve consistency.

---

## 14.17 Event Error Handling

Event execution follows the Event System defined in Chapter 7.

If Event execution fails:

```text
Validation Failure
      ↓
Execution Cancelled
```

or

```text
Runtime Failure
      ↓
Rollback Event
```

Partial Event execution is prohibited.

---

## 14.18 Save Error Handling

Save failures must not corrupt existing Save Slots.

Example:

```text
Save Attempt
      ↓
Failure
      ↓
Keep Existing Save
```

A failed Save operation must not invalidate previously valid Save data.

---

## 14.19 Combat Error Handling

Combat failures must not modify persisted gameplay state.

Example:

```text
Combat Initialization Failure
      ↓
Combat Cancelled
```

Combat-generated Events must not execute when Combat initialization fails.

Combat Sessions are temporary and may be safely discarded.

---

## 14.20 Navigation Error Handling

Navigation failures must not alter content accessibility.

Example:

```text
QR Resolution Failure
      ↓
Access Denied
```

Navigation failures must never create access that would not otherwise exist.

---

## 14.21 Timer Error Handling

Timer processing failures must not corrupt Timer Instances.

Example:

```text
Timer Processing Failure
      ↓
Timer State Preserved
```

Recovery behavior is implementation-specific.

---

## 14.22 Error Recovery

Recovery applies only to Recoverable Errors.

Fatal Errors are not recoverable within the current operation.

The Runtime may attempt recovery for Recoverable Errors.

Examples:

- retry operation
- preserve previous state
- skip operation
- request user action

Recovery must never violate Runtime consistency.

---

## 14.23 Recovery Boundaries

Recovery may occur only when:

- State Store consistency can be preserved
- Validation requirements remain satisfied
- deterministic behavior remains possible

Recovery must never bypass Validation.

Recovery must never bypass Runtime safety guarantees.

Recovery must never convert a Fatal Error into a successful execution path.

Validation requirements remain authoritative.

---

## 14.24 Error Constraints

The Error Handling System must not:

- modify Adventure Packages
- bypass Validation
- introduce gameplay state
- execute invalid Events
- load invalid Saves

Errors do not change gameplay rules.

Errors change Runtime behavior only.

---

## 14.25 Error System Relationship

Error Handling interacts with:

```text
Validation System
      ↓
Package Lifecycle System
      ↓
Save System
      ↓
Runtime Flow
      ↓
Event System
```

Error handling exists to protect all Runtime systems.

---

## 14.26 Error Handling Principle

The central Error Handling rule is:

```text
Failures must never corrupt state.
```

The Runtime must prefer:

```text
Cancel
      ↓
Preserve Consistency
```

over:

```text
Continue
      ↓
Corrupt State
```

The Error Handling System exists to ensure that all gameplay systems remain deterministic, consistent, and recoverable.

---

End of Chapter 14.

# 15. Extension System

## 15.1 Purpose

This chapter defines the Extension System used by the QR Adventure Engine.

The Extension System defines how future functionality may be introduced without breaking existing Adventures, Save Slots, Runtime behavior, or Package compatibility.

The system exists to:

- support future growth
- preserve backward compatibility
- preserve Runtime stability
- enable optional features
- prevent specification fragmentation

The Extension System does not modify core engine behavior.

---

## 15.2 Design Principles

The Extension System must be:

- backward-compatible
- deterministic
- optional
- version-aware
- validation-driven

Existing Adventures must remain playable when new extensions are introduced.

Extensions must not invalidate compliant Adventures.

The MVP does not require Extension support.

Extension support is optional for MVP-compliant implementations.

This chapter defines the compatibility model for future specification versions.

---

## 15.3 Extension Philosophy

The core specification defines required behavior.

Extensions define optional behavior.

Core Runtime functionality must not depend on extensions.

```text
Core Engine
      ↓
Fully Functional
```

```text
Core Engine
      +
Extension
      ↓
Additional Functionality
```

Extensions expand capability.

Extensions do not redefine the core specification.

---

## 15.4 Extension Scope

Extensions may introduce:

- new Item modifiers
- new Condition types
- new Event Action types
- new QR behaviors
- new Navigation features
- new Combat features
- new metadata fields

Extensions must not redefine existing Runtime semantics.

---

## 15.5 Extension Types

The MVP recognizes the following extension categories:

```text
Content Extensions
Runtime Extensions
Validation Extensions
Metadata Extensions
```

Future categories may be introduced.

---

## 15.6 Content Extensions

Content Extensions introduce new Adventure Package capabilities.

Examples:

```text
New Item Attributes
New Narrative Elements
New Content Metadata
```

Content Extensions affect authored content only.

---

## 15.7 Runtime Extensions

Runtime Extensions introduce additional Runtime capabilities.

Examples:

```text
Alternative Combat Modes
Advanced Navigation
Enhanced QR Processing
```

Runtime Extensions must remain compatible with the core Runtime Flow.

---

## 15.8 Validation Extensions

Validation Extensions introduce additional validation rules.

Validation Extensions may:

- report new warnings
- report new diagnostics
- perform stricter validation

Validation Extensions must not invalidate valid core content.

---

## 15.9 Metadata Extensions

Metadata Extensions introduce additional metadata fields.

Example:

```yaml
adventure:

  metadata:

    difficulty: hard
```

Unknown metadata fields may be safely ignored by core implementations.

---

## 15.10 Extension Declaration

Extensions should be explicitly declared.

Example:

```yaml
extensions:

  - id: advanced_combat

    required: false

  - id: dynamic_qr

    required: false
```

Declared Extensions communicate optional requirements.

Declarations do not activate unsupported features automatically.

---

## 15.11 Extension Discovery

The Runtime may inspect declared Extensions.

Example:

```text
Load Package
      ↓
Read Extension Declarations
      ↓
Determine Supported Features
```

Extension discovery occurs before Adventure activation.

---

## 15.12 Unsupported Extensions

A Runtime may encounter unsupported Extensions.

Example:

```yaml
extensions:

  - id: experimental_combat

    required: false
```

The Runtime may:

- ignore the Extension
- disable the Extension
- reject the Adventure Package

Behavior depends on Extension requirements.

---

## 15.13 Required Extensions

Some Extensions may be mandatory.

Example:

```yaml
extensions:

  - id: advanced_combat

    required: true
```

If a required Extension is unavailable:

```text
Activation Failed
```

The Adventure must not execute using incomplete functionality.

---
## 15.14 Optional Extensions

Optional Extensions may be ignored.

Example:

```yaml
extensions:

  - id: lore_metadata

    required: false
```

Unsupported optional Extensions must not prevent gameplay.

---

## 15.15 Extension Compatibility

Extensions must declare compatibility with the Specification Version.

Example:

```yaml
extension:

  version: 1.0
```

Compatibility must be validated before Runtime activation.

---

## 15.16 Extension Validation

Extensions are subject to Validation.

Validation verifies:

- Extension identifiers
- Extension declarations
- compatibility rules
- required dependencies

Invalid Extensions must not execute.

---

## 15.17 Extension Dependencies

Extensions may depend on other Extensions.

Example:

```yaml
extensions:

  - id: advanced_combat

    requires:

      - combat_stats
```

The Runtime must verify dependency availability before Extension activation.

Validation must verify all dependencies.

Missing dependencies invalidate the Extension.

---

## 15.18 Extension Isolation

Extension failures must be isolated from core Runtime systems.

An Extension failure must not corrupt:

- State Store
- Save Slots
- Adventure Packages

Isolation preserves Runtime stability.

---

## 15.19 Extension Failure Handling

Extension failures follow the Error Handling System defined in Chapter 14.

Example:

```text
Extension Failure
      ↓
Disable Extension
      ↓
Continue Runtime
```

This is permitted only when the Extension is optional.

Required Extension failures must prevent activation.

---

## 15.20 Extension Persistence

Extension-specific state must follow the State Model and Save System.

Extensions must not introduce hidden state.

Persisted Extension data must be explicitly defined.

---

## 15.21 Extension Packaging

Extensions may be distributed:

- with the Adventure Package
- with the Runtime
- separately from the Adventure Package

Distribution mechanisms are implementation-specific.

Logical behavior must remain consistent.

---

## 15.22 Extension Lifecycle

Extension lifecycle follows:

```text
Declare
      ↓
Validate
      ↓
Load
      ↓
Activate
      ↓
Execute
      ↓
Deactivate
```

Extension lifecycle occurs within the Package Lifecycle defined in Chapter 13.

---

## 15.23 Forward Compatibility

Future Specification Versions may introduce new Extensions.

Older Runtime implementations should:

- ignore unknown optional Extensions
- fail safely on unknown required Extensions

Forward compatibility should be preserved whenever possible.

---

## 15.24 Backward Compatibility

New Extensions must not invalidate Adventures that conform to earlier Specification Versions.

Backward compatibility is a mandatory design requirement.

---

## 15.25 Extension Constraints

Extensions must not:

- modify core specification semantics
- bypass Validation
- bypass Save rules
- bypass Runtime safety guarantees
- introduce hidden gameplay state

Extensions remain subject to all Runtime rules defined by this specification.

---

## 15.26 Extension System Principle

The central Extension System rule is:

```text
Extensions may add functionality.

Extensions may not redefine functionality.
```

The relationship is:

```text
Core Specification
      ↓
Stable Foundation
      ↓
Extensions
      ↓
Additional Capabilities
```

The purpose of the Extension System is to ensure long-term evolution without compromising consistency, compatibility, or determinism.

---

End of Chapter 15.

# Appendix A. Canonical YAML Examples

## A.1 Purpose

This appendix provides canonical examples of Adventure Package structures.

The examples illustrate the concepts defined throughout this specification.

Examples are informative.

Normative requirements are defined in Chapters 1–15.

---

## A.2 Minimal Adventure Package

```yaml
adventure:

  id: black_tower

  title: Black Tower

  version: 1.0

rooms: []

objects: []

items: []

monsters: []

timers: []

events: []

conditions: []

qr_mappings: []

extensions: []
```

---

## A.3 Room Definition

```yaml
rooms:

  - id: crypt

    title: Ancient Crypt

    description: A cold underground chamber.
```

Conditionally available room:

```yaml
rooms:

  - id: crypt

    title: Ancient Crypt

    required_condition: crypt_unlocked
```

---

## A.4 Object Definition

```yaml
objects:

  - id: ancient_book

    title: Ancient Book

    description: A dusty manuscript.

    event_id: read_book
```

Conditionally available object:

```yaml
objects:

  - id: ancient_book

    title: Ancient Book

    required_condition: library_open

    event_id: read_book
```

---

## A.5 Item Definition

Simple item:

```yaml
items:

  - id: bronze_key

    title: Bronze Key
```

Item with modifiers:

```yaml
items:

  - id: steel_sword

    title: Steel Sword

    modifiers:

      damage: 5
```

```yaml
items:

  - id: plate_armor

    title: Plate Armor

    modifiers:

      hp: 8
```

---

## A.6 Monster Definition

```yaml
monsters:

  - id: orc_guard

    title: Orc Guard

    hp: 8

    damage: 2

    rewards:

      score: 5
```

Conditionally available monster:

```yaml
monsters:

  - id: orc_guard

    title: Orc Guard

    hp: 8

    damage: 2

    required_condition: gate_open
```

---

## A.7 Timer Definition

```yaml
timers:

  - id: guard_patrol

    duration_minutes: 15

    event_id: patrol_arrives
```

---

## A.8 Event Definition

Simple Event:

```yaml
events:

  - id: obtain_key

    actions:

      - type: add_item

        parameters:

          item: bronze_key
```

Multiple Actions:

```yaml
events:

  - id: defeat_orc

    actions:

      - type: modify_score

        parameters:

          amount: 5

      - type: set_flag

        parameters:

          flag: orc_defeated
```

---

## A.9 Condition Definition

Inventory Condition:

```yaml
conditions:

  - id: has_key

    type: inventory_contains

    parameters:

      item: bronze_key
```

Flag Condition:

```yaml
conditions:

  - id: gate_open

    type: flag_equals

    parameters:

      flag: gate_open

      value: true
```

---
## A.10 Composite Condition

```yaml
conditions:

  - id: crypt_access

    type: and

    parameters:

      operands:

        - has_key

        - gate_open
```

---

## A.11 QR Mapping Definition

Room Mapping:

```yaml
qr_mappings:

  - code: crypt_entrance

    target: room:crypt
```

Object Mapping:

```yaml
qr_mappings:

  - code: library_book

    target: object:ancient_book
```

Monster Mapping:

```yaml
qr_mappings:

  - code: guard_encounter

    target: monster:orc_guard
```

---

## A.12 Navigation Example

```yaml
rooms:

  - id: crypt

    required_condition: crypt_access

conditions:

  - id: crypt_access

    type: inventory_contains

    parameters:

      item: bronze_key
```

---

## A.13 Combat Example

Player State:

```yaml
player_state:

  hp: 10

  damage: 3
```

Monster:

```yaml
monsters:

  - id: orc_guard

    hp: 8

    damage: 2
```

Inventory:

```yaml
items:

  - id: steel_sword

    modifiers:

      damage: 5
```

Effective Combat Statistics:

```text
Effective Player HP = 10
Effective Player Damage = 8

Monster HP = 8
Monster Damage = 2
```

---

## A.14 Save Slot Example

```yaml
save_slot:

  state:

    world_state:

      inventory:

        - bronze_key

      flags:

        gate_open: true

      timers:

        guard_patrol:

          state: active

    player_state:

      current_room: crypt

      hp: 7

      damage: 3

      score: 20

  metadata:

    adventure_id: black_tower

    adventure_version: 1.0
```

Effective combat statistics are not persisted.

Examples:

```text
Effective Player HP
Effective Player Damage
```

These values are reconstructed during Runtime initialization using:

```text
Player State
+
Inventory
+
Item Modifiers
```

as defined by the Combat System.

---

## A.15 Extension Declaration Example

```yaml
extensions:

  - id: advanced_combat

    required: false

  - id: lore_metadata

    required: false
```

Required Extension:

```yaml
extensions:

  - id: advanced_combat

    required: true
```

---

## A.16 Integrated Adventure Example

```yaml
adventure:

  id: black_tower

  title: Black Tower

  version: 1.0

rooms:

  - id: entrance

    title: Entrance Hall

  - id: crypt

    title: Ancient Crypt

    required_condition: crypt_access

objects: []

items:

  - id: bronze_key

    title: Bronze Key

monsters:

  - id: orc_guard

    title: Orc Guard

    hp: 8

    damage: 2

timers: []

conditions:

  - id: crypt_access

    type: inventory_contains

    parameters:

      item: bronze_key

events:

  - id: obtain_key

    actions:

      - type: add_item

        parameters:

          item: bronze_key

qr_mappings:

  - code: crypt_qr

    target: room:crypt

extensions: []
```

This example demonstrates the relationship between:

- Adventure Package
- Navigation
- Conditions
- Events
- Combat
- QR Mapping

within a single Adventure.

---

## A.17 Canonical Structure Principle

The canonical Adventure Package structure is:

```yaml
adventure:

rooms:

objects:

items:

monsters:

timers:

events:

conditions:

qr_mappings:

extensions:
```

All Adventure Packages defined by this specification should conform to this structure.

---

## A.18 Event Reference Rule

References to Events use the field:

```yaml
event_id: event_identifier
```

The `event_id` field references an Event Definition identified by:

```yaml
events:

  - id: event_identifier
```

The field name:

```yaml
event:
```

is not used by this specification.

---

End of Appendix A.
# Appendix B. Identifier Rules

## B.1 Purpose

This appendix defines the Identifier Rules used by the QR Adventure Engine.

Identifiers provide stable references between Adventure Package entities.

Identifier consistency is required for:

- Validation
- Runtime reference resolution
- Save compatibility
- Package compatibility
- Extension compatibility

All identifier rules defined in this appendix are normative.

---

## B.2 Identifier Philosophy

Identifiers exist for machine-readable references.

Identifiers are not player-facing content.

Identifiers are distinct from:

```text
Title
Description
Display Text
```

Example:

```yaml
id: orc_guard

title: Orc Guard
```

The identifier is used by the Runtime.

The title is used for presentation.

---

## B.3 Identifier Scope

The following entities use identifiers:

```text
Rooms
Objects
Items
Monsters
Timers
Events
Conditions
Flags
QR Mappings
Extensions
```

Identifiers are mandatory unless explicitly stated otherwise by this specification.

---

## B.4 Identifier Requirements

Identifiers must be:

- unique
- non-empty
- stable
- deterministic

Identifiers must not change after publication.

Changing an identifier creates a new identity.

---

## B.5 Allowed Characters

Identifiers may contain:

```text
a-z
0-9
_
```

Examples:

```text
bronze_key
orc_guard
crypt_access
guard_patrol
```

Identifiers must not contain:

```text
spaces
hyphens
tabs
punctuation
non-ASCII characters
```

Invalid examples:

```text
Bronze Key
orc-guard
crypt access
őr_kulcs
```

---

## B.6 Character Case

Identifiers are case-sensitive.

To ensure deterministic behavior and Save compatibility, authors must use lowercase identifiers exclusively.

Identifiers containing uppercase characters are invalid.

Valid examples:

```text
bronze_key
orc_guard
crypt_access
```

Invalid examples:

```text
Bronze_Key
Orc_Guard
Crypt_Access
```

Validation must reject identifiers containing uppercase characters.

---

## B.7 Identifier Length

Identifiers must contain at least:

```text
1 character
```

No maximum length is defined by the specification.

Implementations may impose implementation-specific limits.

---

## B.8 Uniqueness Rules

Identifiers must be unique within their entity type.

Valid:

```text
Room ID: crypt
Monster ID: crypt
```

These are separate identifier namespaces.

Invalid:

```text
Room ID: crypt
Room ID: crypt
```

Duplicate identifiers within the same namespace are prohibited.

---

## B.9 Identifier Namespaces

Each entity type defines an independent namespace.

Namespaces include:

```text
Room IDs
Object IDs
Item IDs
Monster IDs
Timer IDs
Event IDs
Condition IDs
Flag IDs
QR Mapping IDs
Extension IDs
```

Validation must be applied independently to each namespace.

---

## B.10 Reserved Identifiers

The MVP defines no reserved identifiers.

Future specification versions may introduce reserved identifiers.

Implementations must not assume any identifier has special meaning unless defined by this specification.

The following values are invalid identifiers:

```text
empty string
null
```

---

## B.11 Identifier Stability

Identifiers must remain stable throughout the lifecycle of an Adventure.

The following must not change after publication:

```text
Room IDs
Object IDs
Item IDs
Monster IDs
Timer IDs
Event IDs
Condition IDs
Flag IDs
```

Changing an identifier may invalidate:

- Save Slots
- Package references
- Extension references

---

## B.12 Event References

Events are referenced using:

```yaml
event_id: event_identifier
```

Example:

```yaml
event_id: obtain_key
```

The referenced Event must exist.

Example:

```yaml
events:

  - id: obtain_key
```

The field name:

```yaml
event:
```

is not used by this specification.

---

## B.13 Condition References

Conditions are referenced using:

```yaml
required_condition: condition_identifier
```

Example:

```yaml
required_condition: crypt_access
```

The referenced Condition must exist.

---

## B.14 Entity References

References to entities use identifier values.

Examples:

```yaml
item: bronze_key
```

```yaml
flag: gate_open
```

```yaml
room: crypt
```

Referenced entities must exist in the Adventure Package.

Specialized reference fields such as:

```yaml
event_id:
```

and

```yaml
required_condition:
```

follow the same identifier rules defined by this appendix.

---

## B.15 Reference Integrity

All references must resolve successfully.

Example:

```yaml
required_condition: crypt_access
```

Valid:

```yaml
conditions:

  - id: crypt_access
```

Invalid:

```yaml
required_condition: missing_condition
```

Broken references invalidate the Adventure Package.

---

## B.16 Circular References

Identifiers themselves may be reused in references.

However, circular dependency chains may be prohibited by subsystem rules.

Example:

```text
Condition A
      ↓
Condition B
      ↓
Condition A
```

Condition cycles are invalid according to the Validation System.

Identifier validity alone does not guarantee reference validity.

---

## B.17 Save Compatibility

Save Slots depend on stable identifiers.

Example:

```yaml
inventory:

  - bronze_key
```

If the Item identifier changes:

```text
bronze_key
      ↓
gold_key
```

the existing Save Slot may become incompatible.

Identifier compatibility depends on identifier stability.

Changing an identifier is considered creation of a new identity rather than modification of an existing identity.

Identifier stability is therefore required for Save compatibility.

---

## B.18 QR Mapping Codes

QR Mapping codes follow the same formatting rules as identifiers unless otherwise defined by the Package Format.

Example:

```yaml
qr_mappings:

  - code: crypt_entrance
```

QR Mapping codes must be:

- non-empty
- stable
- unique within QR Mappings

---

## B.19 Extension Identifiers

Extensions use the same identifier rules as core entities.

Example:

```yaml
extensions:

  - id: advanced_combat
```

Extension identifiers must be:

- unique
- non-empty
- stable

---

## B.20 Validation Requirements

Validation verifies:

- identifier existence
- identifier uniqueness
- identifier format
- identifier references

Identifier validation occurs before Runtime execution.

Invalid identifiers must never reach the Runtime.

---

## B.21 Identifier Rules Principle

The central Identifier Rule is:

```text
Identifiers define identity.

References connect identities.
```

The Runtime relies on identifiers to establish all relationships between:

- Adventure Package entities
- State Store contents
- Save Slots
- Runtime Systems
- Extensions

Stable identifiers are the foundation of deterministic execution.

---

End of Appendix B.

# Appendix C. Validation Error Codes

## C.1 Purpose

This appendix defines the canonical Validation Error Codes used by the QR Adventure Engine.

Validation Error Codes provide:

- deterministic diagnostics
- machine-readable reporting
- implementation-independent error classification
- consistent troubleshooting
- validation interoperability

Error Codes are used by the Validation System defined in Chapter 12.

---

## C.2 Error Code Philosophy

Validation results remain binary:

```text
Validation Passed
```

or

```text
Validation Failed
```

Error Codes provide diagnostic information.

Error Codes do not alter validation outcomes.

Multiple Error Codes may be reported by a single validation pass.

---

## C.3 Error Code Structure

Error Codes use uppercase letters and underscores.

Examples:

```text
MISSING_ITEM
DUPLICATE_ID
INVALID_SAVE
```

Error Codes are stable identifiers.

Implementations should preserve the canonical Error Code values.

---

## C.4 Error Severity

Validation Error Codes are classified as:

### Fatal Error

Fatal Errors invalidate content.

Example:

```text
MISSING_ITEM
```

### Validation Warning

Warnings do not invalidate content.

Example:

```text
UNUSED_EVENT
```

Warnings are advisory only.

---

## C.5 Schema Errors

### INVALID_SCHEMA

The structure does not match the required schema.

Example:

```yaml
id:

  nested_value: invalid
```

Severity:

```text
Fatal Error
```

---

### MISSING_REQUIRED_FIELD

A required field is absent.

Example:

```yaml
rooms:

  - title: Crypt
```

Missing:

```yaml
id:
```

Severity:

```text
Fatal Error
```

---

### INVALID_FIELD_TYPE

A field contains an invalid value type.

Example:

```yaml
hp: "ten"
```

Expected:

```text
integer
```

Severity:

```text
Fatal Error
```

---

### UNKNOWN_FIELD

An unknown field was encountered.

Severity:

```text
Validation Warning
```

UNKNOWN_FIELD may be reported as a warning to support forward compatibility.

Implementations may choose stricter handling.

---

## C.6 Identifier Errors

### DUPLICATE_ID

An identifier is duplicated within its namespace.

Example:

```yaml
rooms:

  - id: crypt

  - id: crypt
```

Severity:

```text
Fatal Error
```

---

### INVALID_IDENTIFIER

An identifier violates the Identifier Rules.

Examples:

```text
BronzeKey
crypt-access
```

Severity:

```text
Fatal Error
```

---

### EMPTY_IDENTIFIER

An identifier is empty.

Severity:

```text
Fatal Error
```

---

## C.7 Reference Errors

### MISSING_ITEM

A referenced Item does not exist.

Example:

```yaml
item: bronze_key
```

but:

```yaml
items: []
```

Severity:

```text
Fatal Error
```

---

### MISSING_EVENT

A referenced Event does not exist.

Example:

```yaml
event_id: obtain_key
```

Severity:

```text
Fatal Error
```

---

### MISSING_CONDITION

A referenced Condition does not exist.

Example:

```yaml
required_condition: gate_open
```

Severity:

```text
Fatal Error
```

---

### MISSING_ROOM

A referenced Room does not exist.

Severity:

```text
Fatal Error
```

---

### MISSING_OBJECT

A referenced Object does not exist.

Severity:

```text
Fatal Error
```

---

### MISSING_MONSTER

A referenced Monster does not exist.

Severity:

```text
Fatal Error
```

---

### MISSING_TIMER

A referenced Timer does not exist.

Severity:

```text
Fatal Error
```

---

### MISSING_FLAG

A referenced Flag does not exist.

Example:

```yaml
flag: gate_open
```

Severity:

```text
Fatal Error
```

---

## C.8 Condition Errors

### CONDITION_CYCLE

A circular Condition dependency exists.

Example:

```text
Condition A
      ↓
Condition B
      ↓
Condition A
```

Severity:

```text
Fatal Error
```

---

### INVALID_CONDITION_TYPE

The Condition Type is unknown.

Severity:

```text
Fatal Error
```

---

### INVALID_CONDITION_PARAMETER

A Condition parameter is invalid.

Severity:

```text
Fatal Error
```

---

## C.9 Event Errors

### INVALID_ACTION_TYPE

The Action Type is unknown.

Severity:

```text
Fatal Error
```

---

### MISSING_ACTION_PARAMETER

A required Action parameter is missing.

Severity:

```text
Fatal Error
```

---

### INVALID_ACTION_PARAMETER

An Action parameter is invalid.

Severity:

```text
Fatal Error
```

---

## C.10 Navigation Errors

### INVALID_ACCESS_DEFINITION

An access-controlled entity contains an invalid access definition.

Example:

```yaml
required_condition: missing_condition
```

Severity:

```text
Fatal Error
```

---

### INVALID_QR_TARGET

A QR Mapping references an invalid target.

Severity:

```text
Fatal Error
```

---

## C.11 Combat Errors

### INVALID_MONSTER_DEFINITION

A Monster definition violates Combat System requirements.

Severity:

```text
Fatal Error
```

---

### INVALID_ITEM_MODIFIER

An Item Modifier definition is invalid.

Example:

```yaml
modifiers:

  speed: 5
```

where:

```text
speed
```

is unsupported.

Severity:

```text
Fatal Error
```

---

## C.12 Save Errors

### INVALID_SAVE

The Save structure is invalid.

Severity:

```text
Fatal Error
```

---

### INCOMPATIBLE_VERSION

The Save references an incompatible version.

Severity:

```text
Fatal Error
```

---

### INVALID_STATE_STORE

The State Store structure is invalid.

Severity:

```text
Fatal Error
```

---

## C.13 Extension Errors

### MISSING_EXTENSION

A required Extension is unavailable.

Example:

```yaml
extensions:

  - id: advanced_combat

    required: true
```

Severity:

```text
Fatal Error
```

---

### MISSING_EXTENSION_DEPENDENCY

An Extension dependency is unavailable.

Severity:

```text
Fatal Error
```

---

### INVALID_EXTENSION

An Extension definition is invalid.

Severity:

```text
Fatal Error
```

---

### UNKNOWN_EXTENSION

An Extension is unknown to the Runtime.

Severity:

```text
Validation Warning
```

unless the Extension is declared as required.

Required unknown Extensions must produce:

```text
MISSING_EXTENSION
```

---

## C.14 Informational Warnings

### UNUSED_EVENT

An Event Definition is never referenced.

Severity:

```text
Validation Warning
```

---

### UNUSED_CONDITION

A Condition Definition is never referenced.

Severity:

```text
Validation Warning
```

---

### UNREACHABLE_CONTENT

Content cannot become accessible through any valid state.

Severity:

```text
Validation Warning
```

---

## C.15 Validation Report Example

```yaml
result: failed

errors:

  - code: MISSING_ITEM

    location: events.obtain_key

    message: Referenced Item does not exist

warnings:

  - code: UNUSED_EVENT

    location: events.legacy_event

    message: Event is never referenced
```

Error Codes are intended for machine-readable diagnostics.

The human-readable message field is implementation-specific.

---

## C.16 Error Code Stability

Error Codes are part of the specification contract.

Published Error Codes must remain stable across compatible Specification Versions.

Future Specification Versions may introduce new Error Codes.

Existing Error Code meanings must not change.

Existing Error Codes may be deprecated only through future Specification Versions.

Reusing existing Error Code names with different meanings is prohibited.

---

## C.17 Validation Error Code Principle

The central Error Code rule is:

```text
Validation outcomes are binary.

Error Codes explain why.
```

Validation Error Codes provide deterministic diagnostics while preserving implementation independence.

---

End of Appendix C.

# Appendix D. Glossary

## D.1 Purpose

This appendix defines the canonical terminology used by the QR Adventure Engine Specification.

The glossary provides authoritative definitions for terms used throughout Chapters 1–15 and Appendices A–C.

Glossary definitions are normative unless explicitly stated otherwise.

---

## D.2 Adventure

An Adventure is a playable content experience defined by an Adventure Package.

An Adventure contains:

- Rooms
- Objects
- Items
- Monsters
- Timers
- Events
- Conditions
- QR Mappings
- Extensions

An Adventure does not contain gameplay progress.

Gameplay progress is stored separately in the State Store.

---

## D.3 Adventure Package

An Adventure Package is the complete content definition of an Adventure.

The Adventure Package contains:

```text
Static Content
```

The Adventure Package may be validated, installed, loaded, activated, and removed.

Adventure Packages are immutable during Runtime execution.

---

## D.4 Runtime

The Runtime is the execution environment of the QR Adventure Engine.

The Runtime is responsible for:

- loading Adventures
- loading Save Slots
- evaluating Conditions
- executing Events
- processing Combat
- processing Timers
- maintaining gameplay state

The Runtime reconstructs gameplay from the Adventure Package and State Store.

---

## D.5 State Store

The State Store contains the complete mutable gameplay state.

The State Store includes:

- Inventory
- Flags
- Timer Instances
- Player State

The State Store does not contain Adventure content.

---

## D.6 Save Slot

A Save Slot is the persisted representation of gameplay progress.

A Save Slot contains:

```text
State Store
+
Save Metadata
```

A Save Slot belongs to exactly one Adventure.

---

## D.7 Metadata

Metadata is descriptive information that does not directly participate in gameplay execution.

Examples include:

- Adventure Version
- Adventure Title
- Creation Timestamp
- Last Played Timestamp

Metadata may be extended by future specification versions.

---

## D.8 Room

A Room represents a navigable gameplay location.

Rooms are content definitions.

Rooms may be:

- accessible
- unavailable

depending on Condition evaluation.

---

## D.9 Object

An Object is an interactive content entity.

Objects may:

- trigger Events
- provide information
- influence progression

Objects do not contain gameplay state.

---

## D.10 Item

An Item is a collectible gameplay entity.

Items may:

- exist in Inventory
- modify statistics
- satisfy Conditions

Items may define Item Modifiers.

---

## D.11 Item Modifier

An Item Modifier alters combat-relevant Player statistics.

The MVP defines:

```text
HP Modifier
Damage Modifier
```

Item Modifiers contribute to Effective Combat Statistics.

---

## D.12 Monster

A Monster is a combat entity defined by the Adventure Package.

Monsters contain:

- HP
- Damage
- Rewards

Monsters do not own persistent gameplay state.

---

## D.13 Combat Session

A Combat Session is a temporary Runtime process that resolves combat between a Player and a Monster.

Combat Sessions are not persisted.

Only Combat outcomes may be persisted.

---

## D.14 Effective Combat Statistics

Effective Combat Statistics are Runtime-derived values used during Combat.

Examples:

```text
Effective Player HP
Effective Player Damage
```

Effective Combat Statistics are calculated from:

```text
Player State
+
Inventory
+
Item Modifiers
```

Effective Combat Statistics are never persisted.

---

## D.15 Timer Definition

A Timer Definition is Adventure Package content that describes timer behavior.

Timer Definitions belong to the Adventure Package.

Timer Definitions are immutable.

---

## D.16 Timer Instance

A Timer Instance is Runtime state derived from a Timer Definition.

Timer Instances belong to the State Store.

Timer Instances may be persisted.

---

## D.17 Event

An Event is a collection of Actions executed by the Runtime.

Events are content definitions.

Events do not contain gameplay state.

Events modify gameplay state indirectly through Actions.

---

## D.18 Action

An Action is the smallest executable gameplay operation.

Examples include:

- add_item
- modify_hp
- modify_score
- set_flag

Actions are executed only through Events.

---

## D.19 Condition

A Condition is a Runtime-evaluated rule that produces:

```text
true
```

or

```text
false
```

Conditions determine content availability.

Conditions do not modify gameplay state.

---

## D.20 Available Content

Available Content is Runtime-derived content that may currently be accessed by the Player.

Examples:

- Rooms
- Objects
- Monsters
- Narrative Elements

Available Content is reconstructed dynamically.

Available Content is not persisted.

---

## D.21 Gate

A Gate is a Navigation mechanism that controls accessibility through a Condition.

In the MVP, Gates are represented by:

```yaml
required_condition:
```

declarations.

Gates contain no independent state.

---

## D.22 QR Mapping

A QR Mapping connects a QR code to Adventure content.

Examples:

```text
Room
Object
Monster
```

QR Mappings are Adventure Package definitions.

---

## D.23 Navigation

Navigation is the process of determining content accessibility.

Navigation evaluates:

```text
Adventure Package
+
State Store
+
Conditions
```

to determine Available Content.

---

## D.24 Validation

Validation is the process of verifying content correctness before execution.

Validation may verify:

- schema
- identifiers
- references
- semantics

Invalid content must never execute.

---

## D.25 Error

An Error is an unexpected Runtime or Validation failure.

Errors are distinct from gameplay outcomes.

Errors must not corrupt gameplay state.

---

## D.26 Validation Error

A Validation Error indicates content that violates specification requirements.

Validation Errors prevent execution.

Validation Errors are classified through Validation Error Codes.

---

## D.27 Extension

An Extension is an optional capability that adds functionality beyond the core specification.

Extensions may add:

- content features
- Runtime features
- validation rules
- metadata

Extensions must not redefine core specification behavior.

---

## D.28 Identifier

An Identifier is a stable machine-readable name that establishes entity identity.

Examples:

```text
bronze_key
orc_guard
crypt_access
```

Identifiers are used for Runtime references.

---

## D.29 Reference

A Reference connects one entity to another through an Identifier.

Examples:

```yaml
event_id: obtain_key
```

```yaml
required_condition: crypt_access
```

All References must resolve successfully.

---

## D.30 Specification Version

A Specification Version identifies a particular version of the QR Adventure Engine Specification.

Specification Versions define:

- supported behavior
- validation requirements
- compatibility rules

Future versions may extend the specification.

---

## D.31 Glossary Principle

The central glossary rule is:

```text
Content defines possibilities.

State defines progress.

Runtime combines both.
```

The glossary establishes a shared vocabulary for all components of the QR Adventure Engine.

---

End of Appendix D.
# Appendix E. Runtime Diagrams

## E.1 Purpose

This appendix provides canonical Runtime diagrams for the QR Adventure Engine.

The diagrams summarize interactions between the systems defined in Chapters 1–15.

The diagrams are informative.

Normative behavior is defined by the corresponding chapters.

---

## E.2 Complete Runtime Flow

The complete Runtime execution model is:

```text
Adventure Package
        +
Save Slot
        ↓
Restore State Store
        ↓
Evaluate Conditions
        ↓
Determine Available Content
        ↓
Player Interaction
        ↓
Execute Events
        ↓
Update State Store
        ↓
Persist Save Slot
```

This diagram summarizes the interaction between:

- Package Format
- Runtime Flow
- Condition System
- Event System
- Save System

---

## E.3 New Adventure Startup Flow

Starting a new Adventure:

```text
Select Adventure
        ↓
Validate Package
        ↓
Install Package
        ↓
Load Package
        ↓
Create Save Slot
        ↓
Initialize State Store
        ↓
Activate Adventure
```

This flow follows:

- Package Lifecycle System
- Validation System
- Save System

---

## E.4 Existing Adventure Startup Flow

Loading an existing Adventure:

```text
Select Adventure
        ↓
Validate Package
        ↓
Load Save Slot
        ↓
Validate Save
        ↓
Restore State Store
        ↓
Evaluate Conditions
        ↓
Determine Available Content
        ↓
Activate Adventure
```

This flow reconstructs Runtime state from persisted data.

---

## E.5 Save Reconstruction Flow

Save reconstruction proceeds as follows:

```text
Load Save Slot
        ↓
Restore State Store
        ↓
Restore Timer Instances
        ↓
Evaluate Conditions
        ↓
Determine Available Content
        ↓
Resume Adventure
```

Available Content is reconstructed.

It is never persisted.

---

## E.6 Navigation Flow

Navigation availability is determined through Conditions.

```text
State Store
      ↓
Condition Evaluation
      ↓
Available Content
      ↓
Player Access
```

Navigation does not modify gameplay state.

---

## E.7 QR Navigation Flow

QR-based access follows:

```text
QR Scan
      ↓
QR Mapping
      ↓
Target Entity
      ↓
Condition Evaluation
      ↓
Access Decision
```

Possible outcomes:

```text
Accessible
```

or

```text
Unavailable
```

QR discovery and accessibility are distinct concepts.

---

## E.8 Room Access Flow

Room access evaluation:

```text
Room
      ↓
required_condition
      ↓
Condition Evaluation
      ↓
true / false
      ↓
Accessible / Unavailable
```

---

## E.9 Object Interaction Flow

```text
Player Interaction
      ↓
Object
      ↓
Associated Event
      ↓
Optional Event Execution
      ↓
State Store Update
```

Objects may provide information without triggering Events.

Event execution is optional and depends on Object definitions.

---

## E.10 Event Execution Flow

Event execution follows:

```text
Event
      ↓
Action 1
      ↓
Action 2
      ↓
Action N
      ↓
State Store Update
```

Actions execute in sequence.

Partial execution is prohibited.

---

## E.11 Condition Evaluation Flow

Condition evaluation follows:

```text
State Store
      ↓
Condition
      ↓
true / false
```

Conditions never modify the State Store.

---

## E.12 Composite Condition Flow

Composite Conditions evaluate child Conditions.

Example:

```text
Condition A
      ↓
AND
      ↓
Condition B
      ↓
Result
```

The resulting value is:

```text
true
```

or

```text
false
```

---

## E.13 Combat Initialization Flow

Combat startup proceeds as follows:

```text
Player State
        +
Inventory
        +
Item Modifiers
        ↓
Effective Statistics
        ↓
Monster Definition
        ↓
Combat Session
```

Effective Combat Statistics are Runtime-derived.

---

## E.14 Combat Resolution Flow

Combat resolution follows:

```text
Combat Start
      ↓
Calculate Effective Statistics
      ↓
Resolve Combat
      ↓
Victory / Defeat
      ↓
Combat Outcome Events
      ↓
State Store Update
```

Combat outcomes may trigger Events.

---

## E.15 Timer Lifecycle Flow

Timer lifecycle:

```text
Timer Definition
      ↓
Start Timer
      ↓
Timer Instance
      ↓
Timer Completion
      ↓
Referenced Event
      ↓
Event Execution
```

Timer Definitions reference Events through:

```yaml
event_id:
```

as defined by the Adventure Package.

Timer Definitions are content.

Timer Instances are state.

---

## E.16 Save Flow

Saving gameplay:

```text
State Store
      ↓
Serialize State
      ↓
Save Slot
      ↓
Persist Storage
```

The Save System persists progress.

---

## E.17 Validation Flow

Validation proceeds as follows:

```text
Schema Validation
      ↓
Identifier Validation
      ↓
Reference Validation
      ↓
Semantic Validation
      ↓
Consistency Validation
      ↓
Validation Result
```

Possible outcomes:

```text
Validation Passed
```

or

```text
Validation Failed
```

---

## E.18 Package Lifecycle Flow

Package lifecycle:

```text
Created
      ↓
Validated
      ↓
Installed
      ↓
Loaded
      ↓
Active
      ↓
Archived / Removed
```

Validation is mandatory before activation.

---

## E.19 Error Handling Flow

Error handling follows:

```text
Runtime Operation
      ↓
Error Detected
      ↓
Classify Error
      ↓
Recoverable / Fatal
```

Recoverable path:

```text
Recover
      ↓
Continue Runtime
```

Fatal path:

```text
Cancel Operation
      ↓
Preserve State
```

State corruption is prohibited.

---

## E.20 Extension Lifecycle Flow

Extensions follow:

```text
Declare
      ↓
Validate
      ↓
Load
      ↓
Activate
      ↓
Execute
      ↓
Deactivate
```

Extensions operate within the Package Lifecycle.

---

## E.21 Runtime Trust Boundary

Only validated content may reach the Runtime.

```text
Adventure Package
      ↓
Validation
      ↓
Runtime
      ↓
Events
      ↓
State Store
```

Validation protects all downstream Runtime systems.

---

## E.22 System Relationship Diagram

The overall architecture is:

```text
Adventure Package
        ↓
Validation System
        ↓
Package Lifecycle System
        ↓
Runtime Flow
        ↓
Condition System
        ↓
Navigation System
        ↓
Player Interaction
        ↓
Event System
        ↓
Combat System
        ↓
State Store
        ↓
Save System
```

Supporting systems:

```text
Error Handling System
```

and

```text
Extension System
```

apply across all Runtime systems.

---

## E.23 Runtime Diagram Principle

The central Runtime principle is:

```text
Content defines possibilities.

State defines progress.

Runtime combines both.
```

All Runtime behavior emerges from:

```text
Adventure Package
        +
State Store
```

and the systems defined by this specification.

---

End of Appendix E.

# Appendix F. Action Catalog

## F.1 Purpose

This appendix defines the canonical Action Types supported by the QR Adventure Engine.

Action Types are executed through the Event System.

This appendix specifies:

- Action identifiers
- required parameters
- Action behavior
- validation requirements

Action definitions are normative.

---

## F.2 Action Philosophy

Actions are the smallest executable gameplay operations.

Actions:

- modify State Store
- trigger gameplay changes
- execute deterministically

Actions are executed only through Events.

Example:

```yaml
events:

  - id: obtain_key

    actions:

      - type: add_item

        parameters:

          item: bronze_key
```

---

## F.3 Action Execution Rules

Actions execute:

```text
Sequentially
Atomically
Deterministically
```

Action order must be preserved.

Partial execution is prohibited.

If Event execution fails:

```text
Rollback Event
```

must occur.

---

## F.4 add_item

Adds an Item to Inventory.

Example:

```yaml
- type: add_item

  parameters:

    item: bronze_key
```

Required parameters:

```yaml
item:
```

Parameter type:

```text
Item Identifier
```

Effects:

```text
Inventory += Item
```

Validation requirements:

- Item must exist.
- Item identifier must be valid.

---

## F.5 remove_item

Removes an Item from Inventory.

Example:

```yaml
- type: remove_item

  parameters:

    item: bronze_key
```

Required parameters:

```yaml
item:
```

Effects:

```text
Inventory -= Item
```

Validation requirements:

- Item must exist.

If the Item is not currently in Inventory:

```text
No Effect
```

The operation succeeds without modifying Inventory.

This behavior is deterministic and does not produce an error.

---

## F.6 set_flag

Sets a Flag to:

```text
true
```

Example:

```yaml
- type: set_flag

  parameters:

    flag: gate_open
```

Required parameters:

```yaml
flag:
```

Effects:

```text
Flag = true
```

Validation requirements:

- Flag identifier must be valid.
- Flag must exist.

---

## F.7 clear_flag

Sets a Flag to:

```text
false
```

Example:

```yaml
- type: clear_flag

  parameters:

    flag: gate_open
```

Effects:

```text
Flag = false
```

Validation requirements:

- Flag identifier must be valid.
- Flag must exist.

---

## F.8 modify_hp

Modifies Player HP.

Example:

```yaml
- type: modify_hp

  parameters:

    amount: -2
```

Required parameters:

```yaml
amount:
```

Parameter type:

```text
Integer
```

Effects:

```text
Player HP += amount
```

Validation requirements:

- amount must be numeric.

---

## F.9 modify_damage

Modifies Player Damage.

Example:

```yaml
- type: modify_damage

  parameters:

    amount: 1
```

Effects:

```text
Player Damage += amount
```

Validation requirements:

- amount must be numeric.

---

## F.10 modify_score

Modifies Player Score.

Example:

```yaml
- type: modify_score

  parameters:

    amount: 5
```

Effects:

```text
Player Score += amount
```

Validation requirements:

- amount must be numeric.

---

## F.11 start_timer

Creates or starts a Timer Instance.

Example:

```yaml
- type: start_timer

  parameters:

    timer: guard_patrol
```

Required parameters:

```yaml
timer:
```

Effects:

```text
Timer Instance Started
```

Validation requirements:

- Timer must exist.

---

## F.12 stop_timer

Stops an active Timer Instance.

Example:

```yaml
- type: stop_timer

  parameters:

    timer: guard_patrol
```

Effects:

```text
Timer Instance Stopped
```

Validation requirements:

- Timer must exist.

If the Timer is not currently active:

```text
No Effect
```

The operation succeeds without modifying Timer state.

This behavior is deterministic and does not produce an error.

---

## F.13 move_to_room

Moves the Player to a Room.

Example:

```yaml
- type: move_to_room

  parameters:

    room: crypt
```

Required parameters:

```yaml
room:
```

Effects:

```text
Current Room = room
```

Validation requirements:

- Room must exist.

Runtime behavior must respect the Navigation and Access System defined in Chapter 11.

Room transitions must not bypass:

- Gates
- required_condition checks
- accessibility restrictions

---

## F.14 Supported Parameter Types

The MVP defines the following parameter types:

```text
Item Identifier
Room Identifier
Timer Identifier
Flag Identifier
Integer
Boolean
```

Future versions may introduce additional parameter types.

---

## F.15 Action Validation Layers

Action validation proceeds through multiple layers.

Validation order:

```text
Action Type Validation
        ↓
Parameter Validation
        ↓
Identifier Validation
        ↓
Reference Validation
        ↓
Semantic Validation
```

Each layer assumes the previous layer succeeded.

Validation failure at any layer invalidates the Action Definition.

### Layer 1: Action Type Validation

Validation verifies:

- Action Type exists
- Action Type is supported by the Specification Version

Example:

```yaml
- type: teleport_to_moon
```

Produces:

```text
INVALID_ACTION_TYPE
```

---

### Layer 2: Parameter Validation

Validation verifies:

- required parameters exist
- parameter count is valid
- parameter types are valid

Example:

```yaml
- type: modify_hp

  parameters:

    amount: high
```

Produces:

```text
INVALID_ACTION_PARAMETER
```

---

### Layer 3: Identifier Validation

Validation verifies identifier parameters.

Examples:

```yaml
item: bronze_key
```

```yaml
room: crypt
```

Identifiers must satisfy Appendix B.

Produces:

```text
INVALID_IDENTIFIER
```

---

### Layer 4: Reference Validation

Validation verifies referenced entities exist.

Example:

```yaml
item: bronze_key
```

without corresponding:

```yaml
items:

  - id: bronze_key
```

Produces:

```text
MISSING_ITEM
```

---

### Layer 5: Semantic Validation

Validation verifies that Action behavior is compatible with subsystem rules.

Example:

```yaml
- type: move_to_room

  parameters:

    room: crypt
```

Validation verifies that Navigation rules may be satisfied for the referenced Room.

Semantic violations invalidate the Action Definition.

---

## F.16 Action Validation Matrix

| Action Type | Parameters | Identifier Validation | Reference Validation | Error Codes |
|-------------|------------|----------------------|---------------------|-------------|
| add_item | item | Item ID | Item exists | INVALID_IDENTIFIER, MISSING_ITEM |
| remove_item | item | Item ID | Item exists | INVALID_IDENTIFIER, MISSING_ITEM |
| set_flag | flag | Flag ID | Flag exists | INVALID_IDENTIFIER, MISSING_FLAG |
| clear_flag | flag | Flag ID | Flag exists | INVALID_IDENTIFIER, MISSING_FLAG |
| modify_hp | amount | N/A | N/A | INVALID_ACTION_PARAMETER |
| modify_damage | amount | N/A | N/A | INVALID_ACTION_PARAMETER |
| modify_score | amount | N/A | N/A | INVALID_ACTION_PARAMETER |
| start_timer | timer | Timer ID | Timer exists | INVALID_IDENTIFIER, MISSING_TIMER |
| stop_timer | timer | Timer ID | Timer exists | INVALID_IDENTIFIER, MISSING_TIMER |
| move_to_room | room | Room ID | Room exists | INVALID_IDENTIFIER, MISSING_ROOM |

Validation must verify:

- Action Type existence
- Required parameter existence
- Parameter type correctness
- Reference validity

Failure of any validation rule invalidates the Action Definition.

---

## F.17 Parameter Validation Rules

Action parameters must satisfy both schema and reference validation requirements.

### Identifier Parameters

The following parameter types are identifiers:

```text
item
room
timer
flag
```

Identifier parameters must satisfy the Identifier Rules defined in Appendix B.

Invalid identifiers must produce:

```text
INVALID_IDENTIFIER
```

### Integer Parameters

The following parameter uses integer values:

```text
amount
```

Integer parameters must contain valid integer values.

Valid examples:

```yaml
amount: 5
```

```yaml
amount: -2
```

Invalid example:

```yaml
amount: high
```

which produces:

```text
INVALID_ACTION_PARAMETER
```

### Unknown Parameters

Parameters not defined by the Action Type are implementation-specific.

Implementations may produce:

```text
UNKNOWN_FIELD
```

according to the Validation System severity rules.

---

## F.18 Unsupported Actions

Unknown Action Types are invalid.

Example:

```yaml
- type: teleport_to_moon
```

Validation must produce:

```text
INVALID_ACTION_TYPE
```

Unknown Action Types must never execute.

---

## F.19 Action Versioning

Future Specification Versions may introduce additional Action Types.

Existing Action Types must remain compatible.

Previously defined Action semantics must not be redefined.

New Action Types must provide:

- Action Identifier
- Required Parameters
- Validation Rules
- Runtime Semantics

---

## F.20 Action Catalog Principle

The central Action rule is:

```text
Actions modify state.

Events organize actions.
```

The Event System executes Actions.

The Runtime applies Action effects to the State Store.

All gameplay state mutations defined by the MVP occur through Action execution.

---

End of Appendix F.

# Appendix G. Compliance Checklist

## G.1 Purpose

This appendix defines the Compliance Checklist for the QR Adventure Engine Specification.

The checklist provides a consistent method to determine whether a Runtime implementation conforms to the Specification.

This appendix is informative.

The compliance requirements themselves are defined by Chapters 1–15 and Appendices A–F.

---

## G.2 Compliance Philosophy

A Runtime implementation is compliant when it correctly implements all mandatory behaviors defined by the Specification.

Compliance is determined by:

```text
Implemented Behavior
        +
Correct Behavior
        +
Validation Compliance
```

Feature completeness alone does not imply compliance.

---

## G.3 Compliance Levels

The MVP defines a single compliance level:

```text
QR Adventure Engine 1.0 Compliant
```

An implementation must satisfy all mandatory requirements to claim compliance.

Partial compliance claims are implementation-specific.

Extension support does not affect MVP compliance status.

---

## G.4 Core Architecture Checklist

### Domain Model

```text
□ Implemented
□ Verified
```

Requirements:

- Entity definitions supported
- Identifier model supported
- Reference model supported

---

### State Model

```text
□ Implemented
□ Verified
```

Requirements:

- State Store implemented
- World State implemented
- Player State implemented
- State reconstruction supported

---

### Package Format

```text
□ Implemented
□ Verified
```

Requirements:

- Adventure Package schema supported
- Canonical structure supported
- Entity definitions supported

---

## G.5 Runtime Checklist

### Runtime Flow

```text
□ Implemented
□ Verified
```

Requirements:

- Adventure startup supported
- Save loading supported
- State reconstruction supported

---

### Navigation System

```text
□ Implemented
□ Verified
```

Requirements:

- Condition-based access supported
- Gate model supported
- QR navigation supported

---

### Event System

```text
□ Implemented
□ Verified
```

Requirements:

- Event execution supported
- Action sequencing supported
- Rollback behavior supported

---

### Condition System

```text
□ Implemented
□ Verified
```

Requirements:

- Condition evaluation supported
- Composite Conditions supported
- Deterministic evaluation supported

---

### Combat System

```text
□ Implemented
□ Verified
```

Requirements:

- Monster encounters supported
- Effective Combat Statistics supported
- Combat outcome processing supported

---

### Timer Support

```text
□ Implemented
□ Verified
```

Requirements:

- Timer Definitions supported
- Timer Instances supported
- Timer-triggered Events supported

---

## G.6 Persistence Checklist

### Save System

```text
□ Implemented
□ Verified
```

Requirements:

- Save creation supported
- Save loading supported
- Save validation supported
- Save compatibility supported

---

### State Persistence

```text
□ Implemented
□ Verified
```

Requirements:

- Inventory persisted
- Flags persisted
- Timer Instances persisted
- Player State persisted

---

## G.7 Validation Checklist

### Validation System

```text
□ Implemented
□ Verified
```

Requirements:

- Schema Validation
- Identifier Validation
- Reference Validation
- Semantic Validation
- Consistency Validation

---

### Validation Error Codes

```text
□ Implemented
□ Verified
```

Requirements:

- Appendix C supported
- Canonical Error Codes supported
- Error reporting supported

---

## G.8 Identifier Checklist

### Identifier Rules

```text
□ Implemented
□ Verified
```

Requirements:

- Identifier format enforced
- Identifier uniqueness enforced
- Reference integrity enforced

---

### Reference Resolution

```text
□ Implemented
□ Verified
```

Requirements:

- Item references resolved
- Room references resolved
- Timer references resolved
- Condition references resolved
- Action and content references resolved

---

## G.9 Action Catalog Checklist

### Action Support

```text
□ Implemented
□ Verified
```

Required MVP Action Types:

```text
add_item
remove_item
set_flag
clear_flag
modify_hp
modify_damage
modify_score
start_timer
stop_timer
move_to_room
```

All Action Types must conform to Appendix F.

---

### Action Validation

```text
□ Implemented
□ Verified
```

Requirements:

- Action Validation Layers supported
- Action Validation Matrix supported
- Parameter Validation Rules supported

---

## G.10 Error Handling Checklist

### Error Handling System

```text
□ Implemented
□ Verified
```

Requirements:

- Error classification supported
- Fatal Errors supported
- Recoverable Errors supported
- State protection supported

---

### Runtime Safety

```text
□ Implemented
□ Verified
```

Requirements:

- State corruption prevented
- Rollback behavior supported
- Save integrity preserved

---

## G.11 Package Lifecycle Checklist

### Package Lifecycle

```text
□ Implemented
□ Verified
```

Requirements:

- Validation
- Installation
- Loading
- Activation
- Deactivation

supported.

---

## G.12 Extension Checklist

### Extension System

```text
□ Implemented
□ Verified
```

Requirements:

- Extension declarations supported
- Extension validation supported
- Dependency validation supported

Support for Extensions is optional for MVP-compliant implementations.

If Extensions are implemented, they must conform to Chapter 15.

---

## G.13 Compliance Verification

Compliance verification should include:

```text
Validation Tests
Runtime Tests
Persistence Tests
Error Handling Tests
Compatibility Tests
```

Implementations may define additional testing procedures.

All mandatory checklist categories must be verified before compliance may be claimed.

---

## G.14 Compliance Statement Example

Example:

```text
QR Adventure Engine Runtime

Specification Version: 1.0

Compliance Status: QR Adventure Engine 1.0 Compliant
```

Example:

```text
QR Adventure Engine Runtime

Specification Version: 1.0

Compliance Status: QR Adventure Engine 1.0 Non-Compliant
```

A Compliance Statement should be based on completed verification procedures.

---

## G.15 Compliance Principle

The central compliance rule is:

```text
Conformance is determined by behavior.

Not by implementation details.
```

Any implementation that satisfies the requirements defined by this Specification may claim compliance regardless of:

- programming language
- platform
- architecture
- storage technology

The purpose of compliance verification is to ensure consistent Runtime behavior across independent implementations.

---

End of Appendix G.
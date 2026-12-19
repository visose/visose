---
title: Architectural CAD software
format: Desktop CAD application
caseStudy:
  description: A standalone architectural CAD system with direct solid editing, a parametric building engine and an interactive 3D workspace for building and site design.
diagram:
  title: Application architecture
  nodes:
    tools:
      label: Tools and interaction
      items:
        - Commands and tool system
        - Object and sub-object selection
        - Snapping and manipulators
    modeling:
      label: Direct modeling
      items:
        - Solid creation and booleans
        - Face editing and transformations
        - Fillets and chamfers
    procedural:
      label: Building generation
      items:
        - Editable masses and floor definitions
        - Facades, cores and openings
        - Area and volume calculations
    document:
      label: Document model
      items:
        - Objects and component instances
        - Materials and object properties
        - Undo / redo and clipboard
        - Document storage
    kernel:
      label: Parasolid kernel
      items:
        - Solid modeling and topology
        - Geometric operations
    display:
      label: Unity display
      items:
        - Viewport and camera navigation
        - Materials and real-time lighting
        - Clipping and section views
    site:
      label: Site context
      items:
        - GIS and map integration
        - Terrain and surrounding buildings
  caption: Direct modeling and procedural building tools edit a shared document, linked to the geometry kernel, display and site data.
---

We developed a standalone CAD application that combines direct solid modeling with procedural building generation. Architects can reshape the building envelope while the software regenerates floor plates and facades and recalculates areas and volumes.

## Solid modeling and interactive graphics {#editing-environment}

We mapped selections in Unity’s 3D viewport to faces and edges in Parasolid’s boundary representation. Architects edit the underlying solid at double precision while the graphics engine renders the scene in single precision.

We built the C# layer that manages native geometry, tessellates surfaces for display and caches the resulting meshes to reduce data transfer during editing.

Designers can snap a face to a reference on another object, combine solids with Boolean operations and refine edges with fillets and chamfers. The document system we built handles imported drawings, reusable components, materials, file storage and undo history.

## Procedural building generation {#procedural-building-design}

Architects can apply different floor definitions to groups of levels within the same building. The building engine combines those definitions with the envelope geometry to generate floors, facades, cores and openings.

Designers can inspect sections, calculate floor areas and volumes, and assess each revision in the context of terrain, maps and neighboring structures.

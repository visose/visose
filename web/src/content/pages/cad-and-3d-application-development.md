---
title: Custom CAD software development and 3D applications - visose
description: We build web and desktop CAD applications, interactive 3D editors and geometry libraries for engineering analysis and design automation.
heading: CAD and 3D applications
id: applications
icon: cad
action:
  label: Discuss an application
  area: Application development
selectedWork:
  - project: browser-cad-with-survey-data
    description: Engineers can compare cut and fill quantities by material as each operation changes the terrain.
  - project: architectural-cad-editor
    description: Architects can reshape solids directly while a procedural engine updates the building geometry and area calculations.
  - project: collaborative-bim-review-application
    description: Teams from different companies can review a shared 3D model, inspect individual elements and discuss issues alongside the drawings.
  - project: port-terminal-planning-software
    description: Planners can revise terminal layouts and compare designs side by side, with a quantity takeoff for each alternative.
---

We build web and desktop software for 3D modeling and engineering analysis. We can deliver a complete CAD product or work with your developers on its geometry engine, interactive graphics or analysis tools.

## Computational geometry and analysis {#modeling-and-analysis}

We develop tools for direct editing, parametric modeling and procedural generation. When a user changes the design, the software can update dependent geometry and rerun the calculations affected by that edit.

If a geometric operation is critical to your product, we can [test it on your models](/services#technical-assessment) before the full build. We agree on the accuracy you need, the largest models to handle and how quickly users need to see a result.

## Application architecture {#technologies}

We separate the geometry and engineering calculations from the user interface. That lets you reuse the same modeling logic across desktop applications, browser tools and cloud services.

For interactive 3D graphics, the model used for calculation and the one drawn on screen often need different levels of precision. See how we [linked viewport selections to exact solid geometry](/projects/architectural-cad-editor#architectural-cad-editor-editing-environment) in a desktop CAD application.

We develop in C#/.NET and TypeScript and set up automated builds and tests so your team can maintain and release the software.

## Planning a CAD application? {#discuss-an-application}

Tell us who will use it, what they need to design and which systems or file formats it should work with.

- [How we work](/services#project-requirements)
- [CAD plugin development](/services/cad-plugin-development)

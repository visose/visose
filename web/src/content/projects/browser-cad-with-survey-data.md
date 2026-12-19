---
title: Coastal engineering CAD
format: Web CAD application
caseStudy:
  slug: coastal-engineering-cad
  description: Browser-based CAD for dredging, reclamation and coastal structures. Engineers can revise a design and compare quantities by material against survey and borehole data.
---

We built a browser-based CAD application for dredging, land reclamation and coastal structures. It combines survey and borehole data in a 3D ground model so engineers can compare excavation and fill volumes by material as they revise the design.

## Drawing and editing {#drawing-and-editing}

Engineers lay out dredging and reclamation works by defining alignments, levels and slopes. They can draw and transform geometry in plan, section or 3D, using snapping, measurements and numeric controls. Parametric cross sections define the shape of a coastal structure and the thickness of each material layer.

The application uses TypeScript, React and Three.js. It supports undo and redo, local project storage in the browser and portable project files for exchange.

## Modeling the ground {#survey-visualization}

Topographic and bathymetric surveys form a single terrain model in geographic coordinates. Elevation colors and contours show the transition from land to seabed. Borehole data adds the subsurface layers, so engineers can inspect a section through the design and calculate excavation quantities by soil type.

## Calculating quantities across construction stages {#marine-works-and-quantities}

Each cut or fill starts from the terrain left by the preceding operation. If a later excavation removes previously placed fill, the application accounts for it separately from the original ground.

Changing a slope, alignment or cross section updates the 3D design and the quantities. Engineers can compare alternatives by excavation, fill and the volume of rock in each layer.

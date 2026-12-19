---
title: Medical brace design
format: Rhino plugin
---

Working through a development partner, we built a Rhino plugin that fits medical brace templates to 3D body scans using patient measurements. Specialists can refine the fit, save the scan and measurements with the design, and export the finished geometry for manufacturing.

## Scan preparation and fitting {#scan-preparation-and-fitting}

The C# plugin uses RhinoCommon to align and trim scan meshes. Points selected on the 3D model are linked to measurement tables and guide the initial template fit. Specialists can then refine local contours and shape through dedicated editing tools.

## Saved work and export {#saved-work-and-export}

Project documents retain the scan, measurement sections and adjusted brace together. A separate file format lets specialists reuse templates across projects, and the finished geometry exports as STL for manufacturing.

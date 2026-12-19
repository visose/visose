---
title: Marine engineering software suite
format: Software architecture · Shared libraries · Release engineering
caseStudy:
  title: Rhino and Grasshopper plugin suite for marine engineering
  description: How we helped several teams deliver one Rhino and Grasshopper suite with shared drawing libraries, a Yak installer and Cloud Zoo licensing.
  service: services
  inquiryLabel: Discuss technical consulting
---

Several development teams needed to deliver their tools for coastal structures and quay walls as one Rhino and Grasshopper suite. We helped define the shared architecture and built the drawing libraries, release pipeline and licensing portal.

## Architecture and integration {#architecture-and-development-practices}

The suite produces models, drawings and quantities. We worked with the teams to define package boundaries, shared data structures and interfaces for geometry, materials and drawing data. Common repository templates and C#/.NET conventions let each team maintain its own [Rhino and Grasshopper plugins](/services/cad-plugin-development).

We continue to advise the teams on performance and compatibility and maintain the cloud infrastructure behind the suite.

## Shared drawing tools {#shared-functionality}

Common C# libraries turn geometry from each engineering package into Rhino drawings. They produce projections, hidden lines and sections, then lay out scaled views and title blocks. Shared drawing and material services apply consistent layer, line and hatch conventions.

The libraries and associated Grasshopper components are distributed as NuGet packages, so each team can use the same drawing and document functionality in its own tools.

## Coordinated releases {#builds-and-distribution}

A GitHub Actions pipeline assembles approved package versions, checks their dependencies and records exactly which versions went into the release. The combined Yak installer can be published to a separate test environment before distribution through the licensing portal.

## Licensing portal {#licensing-portal}

A C#/.NET backend and React/TypeScript portal integrate Rhino Accounts authentication with Cloud Zoo licensing. Users can download the suite, while administrators manage licenses and review audit records. License checks govern both installer access and use of the plugins inside Rhino and Grasshopper.

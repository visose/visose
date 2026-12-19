---
title: CAD integrations for design collaboration
format: Rhino / Revit / SketchUp plugins
---

Design teams can publish models from Rhino, Revit and SketchUp to a shared 3D viewer without leaving their CAD application. We built the plugins for all three platforms, with support for publishing selected elements from Rhino and Revit.

## Host integration {#host-integration}

We embedded the review platform’s React interface in Rhino using a WebView and connected it to the active CAD document.

The Revit and SketchUp plugins reuse that interface. Each plugin transfers geometry through its host’s native API, so the platform team can maintain a single publishing workflow across all three applications.

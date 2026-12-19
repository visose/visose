---
title: Six-axis robotic milling
format: CAD/CAM integration · Robot programming
---

We built custom post-processors for six-axis milling that preserve cutter position, orientation and feed rate from RhinoCAM and PowerMILL. The same CAM toolpath drives motion simulation in [Robots](/projects/robots) and code generation for the robot controller.

In the RhinoCAM workflow, a Grasshopper tool converts G-code into robot targets and identifies rapid moves between cutting passes. Designers can adjust cutter orientation along the path using a guide mesh.

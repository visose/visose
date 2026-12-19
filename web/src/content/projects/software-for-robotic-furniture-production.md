---
title: Robotic 3D printing
format: Grasshopper plugins · Robot programming
caseStudy:
  slug: robotic-3d-printing
  description: Robotic 3D printing software for ABB, KUKA and Universal Robots. Nonplanar slicing, toolpath simulation and extrusion control synchronized with robot motion.
---

We developed Grasshopper plugins and controller software for robotic 3D printing on ABB, KUKA and Universal Robots systems. The software generates toolpaths for flat and curved layers, simulates material deposition and adjusts extrusion to the robot’s actual speed. We’ve also coordinated multiple robots on a single print.

## Robot programming {#robot-programming}

For each pass, the software calculates the position and orientation of the nozzle, generates the approach and retraction moves and specifies where extrusion starts and stops.

Depending on the equipment, the robot controller can drive an extruder motor as a synchronized axis or control material flow through analog and digital signals or network commands.

## Slicing and toolpaths {#slicing-and-toolpaths}

For flat layers, the software slices a mesh, offsets the contours and simplifies them into robot paths. For nonplanar printing, designers can generate a continuous spiral between two guide curves or lay out paths on a NURBS surface.

The nozzle can stay vertical or tilt with the local slope of the path. Smoothing controls how quickly its orientation changes as the robot moves.

## Extrusion control {#extrusion-calibration}

When a robot slows through a tight turn, a constant flow rate leaves too much material on the part. We use the robot’s actual speed to adjust extrusion through the turn. Priming and suck-back settings control the start and end of each pass.

In one system, the software calculates the maximum print speed from the extruder’s measured flow rate and the cross section of the bead. It rejects speeds above that limit before generating robot code.

## Analysis and preview {#analysis-and-preview}

On curved layers, the gap beneath the nozzle can vary along a single pass. The software checks each segment against material already laid down, including earlier turns of the same spiral. It flags unsupported sections and can adjust flow to account for changes in separation.

Designers can inspect a 3D preview of the deposit and color the path by layer separation or extrusion demand. [Robots](/projects/robots) simulates the motion and checks reach and joint limits. The targets remain editable in Grasshopper.

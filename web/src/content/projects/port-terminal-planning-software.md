---
title: Port terminal design
format: Web CAD application
---

Port planners can compare terminal layouts side by side in the browser. Our CAD application maintains the relationships between berths, quay walls, yards and equipment as the design changes and generates a quantity takeoff for each alternative.

## Layout and engineering objects {#layout-and-engineering-objects}

A reusable TypeScript CAD core handles geometry and editing. Port-specific rules place berths along quay walls and vessels within berths, and use catalog definitions for container blocks and equipment. Roads form a connected network, with junctions generated where they cross.

## Model-based quantity reporting {#project-data-and-reports}

The reports draw directly on the objects in each model. Planners can compare the number of berths, container blocks and pieces of handling equipment required for each layout.

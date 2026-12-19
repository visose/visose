---
title: Robots for Rhino, Grasshopper and .NET - visose
description: Program and simulate industrial robots with the open-source Grasshopper plugin or .NET library. Find installation instructions, examples and support.
heading: Robots
action:
  label: Discuss a robotics project
  area: Robots support or development
---

Program industrial robots from CAD geometry. Simulate motion, check reach and generate controller code in Grasshopper for Rhino or your own .NET application.

## Install in Rhino {#downloads-and-documentation}

The [Grasshopper plugin](https://www.food4rhino.com/en/app/robots) runs on Windows and macOS. Check [Rhino compatibility](https://github.com/visose/Robots#install) before installing.

1. Run `_PackageManager` in each Rhino version you use. Find and install **Robots**.
2. Restart Rhino and open Grasshopper 1. Drag **Load Robot System** from the **Robots** tab onto the canvas.
3. Click **Libraries**, select a library and click **Install**. Choose a robot from the connected list.

[Simulate your first program](https://github.com/visose/Robots/wiki/Getting-started#first-grasshopper-program) or try the [Grasshopper examples](https://github.com/visose/Robots/tree/master/samples/Robots.Samples.Grasshopper). No robot connection is needed.

## Develop with .NET {#software-architecture}

Build and simulate robot programs with the [C# API](https://github.com/visose/Robots/wiki/Scripting). A post-processor generates code for the target controller.

**Standalone applications**\
Install [Robots](https://www.nuget.org/packages/Robots/) from NuGet. It runs outside Rhino using Rhino3dm. Mesh collision checks require Rhino.

**Rhino and Grasshopper plugins**\
Use [Robots.Rhino](https://www.nuget.org/packages/Robots.Rhino/) for compile-time references. The Robots plugin must be installed in Rhino at runtime.

[C# example](https://github.com/visose/Robots/tree/master/samples/Robots.Samples.Wpf) · [Release notes](https://github.com/visose/Robots/releases)

## Programming and simulation {#programming-and-simulation}

Set the tool, reference frame, speed and process commands for each target along a path. Robots solves the inverse kinematics and flags unreachable targets and joint limit violations.

Simulate multiple arms, linear tracks and rotary positioners in one cell. In Grasshopper, choose which parts to check for collisions at intervals along the path.

Always validate programs on your equipment and follow the manufacturer’s safety requirements.

### Supported robots {#supported-robots}

Robots generates programs for ABB, KUKA, Universal Robots, Stäubli, FANUC, Franka Emika, Doosan, igus and JAKA.

Find your robot in the [model library](https://github.com/visose/Robots/wiki/Robot-models). Check [manufacturer support](https://github.com/visose/Robots/wiki/Manufacturer-support) for motion types, external axes and program transfer.

## Used at more than 70 universities and design schools {#teaching-and-research}

Developed at UCL, Robots has been used in 25 countries and territories at institutions including MIT, ETH Zurich and the Architectural Association.

[TU Delft](https://papers.cumincad.org/data/works/att/ecaade2024_106.pdf) students use Robots to plan and simulate robotic assembly. The [University of Melbourne’s MSD Robotics Lab](https://ms-kb.msd.unimelb.edu.au/msd-robotics-lab/software/software/rhino-and-grasshopper-1/download-and-install-robots-for-grasshopper) uses it for ceramic 3D printing.

### Universities and design schools {#academic-institutions}

- Aalborg University _Denmark_
- Aarhus School of Architecture _Denmark_
- Academy of Arts, Architecture and Design in Prague (UMPRUM) _Czechia_
- Amsterdam University of Applied Sciences _Netherlands_
- Architectural Association _United Kingdom_
- Berlin University of the Arts (UdK) _Germany_
- Bezalel Academy of Arts and Design _Israel_
- Brandenburg University of Technology Cottbus-Senftenberg _Germany_
- BURG Giebichenstein University of Art and Design Halle _Germany_
- California College of the Arts _United States_
- Carnegie Mellon University _United States_
- City College of New York, Spitzer School of Architecture _United States_
- Columbia University _United States_
- Cornell University _United States_
- Czech Technical University in Prague _Czechia_
- Delft University of Technology _Netherlands_
- École des Ponts _France_
- École polytechnique fédérale de Lausanne (EPFL) _Switzerland_
- École supérieure d’art et de design TALM _France_
- Estonian Academy of Arts _Estonia_
- ETH Zurich _Switzerland_
- FH Münster _Germany_
- Florida Atlantic University _United States_
- Frankfurt University of Applied Sciences _Germany_
- Institute for Advanced Architecture of Catalonia _Spain_
- Istanbul Bilgi University _Turkey_
- Karlsruhe Institute of Technology (KIT-DDF) _Germany_
- KASK & Conservatorium, School of Arts (HOGENT / Howest) _Belgium_
- KU Leuven _Belgium_
- Leibniz University Hannover _Germany_
- London South Bank University _United Kingdom_
- Louisiana State University _United States_
- Lund University _Sweden_
- Massachusetts Institute of Technology _United States_
- Monash University _Australia_
- National Taiwan University of Science and Technology _Taiwan_
- Newcastle University _United Kingdom_
- Norwegian University of Science and Technology (NTNU) _Norway_
- Novosibirsk State Technical University _Russia_
- Pennsylvania State University _United States_
- Politecnico di Milano _Italy_
- Pontificia Universidad Católica de Chile _Chile_
- Pratt Institute _United States_
- Princeton University _United States_
- Queensland University of Technology _Australia_
- RMIT University _Australia_
- Royal Danish Academy _Denmark_
- RWTH Aachen University _Germany_
- Stanford University _United States_
- Stuttgart State Academy of Art and Design (ABK) _Germany_
- Tamkang University _Taiwan_
- Technische Universität Braunschweig _Germany_
- Technische Universität Darmstadt _Germany_
- Technische Universität Dresden _Germany_
- Universidad Europea de Madrid _Spain_
- Universidad Técnica Federico Santa María _Chile_
- University College London _United Kingdom_
- University of A Coruña _Spain_
- University of British Columbia _Canada_
- University of Calgary _Canada_
- University of Camerino _Italy_
- University of East London _United Kingdom_
- University of Freiburg _Germany_
- University of Innsbruck _Austria_
- University of Kassel _Germany_
- University of Melbourne _Australia_
- University of Oulu _Finland_
- University of Pennsylvania _United States_
- University of Porto _Portugal_
- University of Seville _Spain_
- University of Southern Denmark _Denmark_
- University of Stuttgart _Germany_
- University of Sydney _Australia_
- University of Technology Sydney _Australia_
- University of the Basque Country (UPV/EHU) _Spain_
- Virginia Tech _United States_
- Vrije Universiteit Brussel _Belgium_
- Weißensee Academy of Art Berlin _Germany_
- Xi’an Jiaotong-Liverpool University _China_

## Custom development with Robots {#support-and-development}

We created and maintain Robots. We integrate robot simulation into CAD/CAM software, write custom post-processors and build Grasshopper plugins for fabrication.

Our [six-axis milling](/projects#cam-integration-for-six-axis-milling) software uses the same CAM toolpath for simulation and code generation. For [robotic 3D printing](/projects/robotic-3d-printing), we synchronized extrusion with the robot’s actual speed.

[Robotics software services](/services/robotics-software-development)

### Commercial support {#commercial-support}

We build libraries for your equipment, troubleshoot programs and maintain compatibility across releases. We agree on fees, supported versions and how we’ll respond to issues.

### Community support {#community-support}

For free help from the community, ask in [GitHub Discussions](https://github.com/visose/Robots/discussions). Before reporting a bug, check the [troubleshooting guide](https://github.com/visose/Robots/wiki/Troubleshooting) and [existing issues](https://github.com/visose/Robots/issues).

Support development through [GitHub Sponsors](https://github.com/sponsors/visose) or [PayPal](https://www.paypal.com/donate?hosted_button_id=GZ4W6SBU65EBQ).

## References and resources {#references}

Browse research and tutorials or [get help with your project](#support-and-development). Citations and comparisons are labeled separately.

### Research papers {#reference-research}

- [A CAD–CAM–Robot Protocol for Six-Axis Robotic Milling of Timber Joints](https://www.mdpi.com/2075-5309/16/23/4662) _Buildings · 2026_
- [Workflow and Lab-Scale Demonstrator of an On-Substrate 3D-Printed Window Frame](https://jfde.eu/index.php/jfde/article/view/351) _Journal of Facade Design and Engineering · 2026_
- [Open-Source Approaches to Integrating Advanced Robotic Systems in Architecture](https://link.springer.com/chapter/10.1007/978-3-032-39685-3_27) _Celso Urroz and Shermeen Yousif / CAAD Futures · Online 2026_
- [Automated Robotic Assembly Planning of Space Trusses for Injection 3D Concrete Printing](https://doi.org/10.1016/j.autcon.2025.106440) _Automation in Construction · 2025_
- [Developing a Hybrid Learning Environment for Architectural Robotics](https://papers.cumincad.org/data/works/att/ecaade2024_106.pdf) _Serdar Aşut / TU Delft · eCAADe · 2024_
- [BIM-assisted object recognition for the on-site autonomous robotic assembly of discrete structures](https://link.springer.com/article/10.1007/s41693-019-00021-9) _Mohamed Dawod and Sean Hanna / Construction Robotics · 2019_
- [Learning computer-aided manufacturing from demonstration: a case study with probabilistic movement primitives in robot wood carving](https://www.frontiersin.org/journals/robotics-and-ai/articles/10.3389/frobt.2025.1569476/full) _Frontiers in Robotics and AI · 2025_
- [Automated sequence and motion planning for robotic spatial extrusion of 3D trusses](https://web.mit.edu/yijiangh/www/papers/HuangGarrettMueller_ConRob2018_choreo.pdf) _MIT / Construction Robotics · 2018_
- [Haptic Learning: Towards Neural-Network-based adaptive Cobot Path-Planning for unstructured spaces](https://pdf.blucher.com.br/designproceedings/ecaadesigradi2019/ecaadesigradi2019_280.pdf) _Gabriella Rossi and Paul Nicholas / eCAADe-SIGraDi · 2019_
- [Interactive Assemblies: Man-Machine Collaboration through Building Components for As-Built Digital Models](https://www.ias.informatik.tu-darmstadt.de/uploads/Team/BorisBelousov/wibranek_caad19.pdf) _TU Darmstadt / CAAD Futures · 2019_
- [ROBO-SHEETS: Double-Layered Structure Based on Robot-Aided Plastic Sheet Thermoforming](https://caadria2021.org/wp-content/uploads/2021/03/caadria2021_144.pdf) _TU Darmstadt / CAADRIA · 2021_
- [Ceramic Forest: Robotic Die-Extrusion Variable Forming for Architectural Ceramics](https://discovery.ucl.ac.uk/id/eprint/10196951/1/2023_acadia23_v2_384%20%281%29.pdf) _Nathan King and Robert Stuart-Smith / Penn, Virginia Tech, UCL / ACADIA · 2023_
- [Localized Multi-Pass Thermoforming Through Robotic Manipulation](https://discovery.ucl.ac.uk/id/eprint/10219834/1/caadria2025_864.pdf) _Penn, Virginia Tech and UCL / CAADRIA · 2025_
- [Mixed Reality for Safe and Reliable Human-Robot Collaboration in Timber Frame Construction](https://www.mdpi.com/2075-5309/13/8/1965) _Universidad Técnica Federico Santa María / Buildings · 2023_
- [Woodot: An AI-Driven Mobile Robotic System for Sustainable Defect Repair in Custom Glulam Beams](https://www.mdpi.com/2071-1050/17/12/5574) _Sustainability · 2025_
- [Injection 3D Concrete Printing (I3DCP): Basic Principles and Case Studies](https://www.mdpi.com/1996-1944/13/5/1093) _Materials / TU Braunschweig · 2020_
- [Bric-a-Brick: Toward a Reframing of Clay-Block Wall Construction](https://www.mdpi.com/2071-1050/17/16/7417) _Sustainability · 2025_
- [Advanced Sustainable Architectural Acoustics Through Robotic Extrusion-Based Additive Manufacturing (EAM) of Fungal Biomaterials](https://www.mdpi.com/2076-3417/15/10/5587) _Penn State / Applied Sciences · 2025_
- [Extending the Robotic Workspace by Motion Tracking Large Workpieces](https://www.igd.uni-hannover.de/fileadmin/igd/dma/Forschung/Publikationen/dMA_HCI_2020_Paper_v0.7.pdf) _Mirco Becker, Victor Sardenberg and Marco Schacht / Leibniz University Hannover · 2020_
- [RoboBlox: Robotic Manufactured Blocks Driven by Daylighting Performance](https://www.researchgate.net/publication/344092299_RoboBlox_Robotic_Manufactured_Blocks_Driven_by_Daylighting_Performance) _Ayman Wagdy et al. · 2020_
- [Adaptive Modular Spatial Structures for Shotcrete 3D Printing](https://papers.cumincad.org/data/works/att/caadria2019_280.pdf) _TU Braunschweig / CAADRIA · 2019_
- [Designing Compression-Only Arch Structures Using Robotic Equilibrium Assembly](https://link.springer.com/chapter/10.1007/978-3-030-29829-6_47) _Kaicong Wu and Axel Kilian / Design Modelling Symposium Berlin · 2019_
- [Variable Pneumatic Thermoforming](https://discovery.ucl.ac.uk/id/eprint/10220077/1/ACADIA2024_Variable%20Pneumatic%20Thermoforming.pdf) _Penn / Pratt / Virginia Tech / UCL · ACADIA · 2024_
- [Multi-Objective Optimization of Robotically Bent In-Situ Reinforcement System](https://discovery.ucl.ac.uk/10180689/1/Multi_Objective_Optimization_of_Robotica.pdf) _Milad Showkatbakhsh, Elif Erdine and Alvaro Lopez Rodriguez · SimAUD · 2020_
- [Felt and Fold: Design and manufacturing of customized nonwovens through robotic needle felting](https://ecaade.org/prev-conf/archive/ecaade2022/papers.cumincad.org/data/works/att/ecaade2022_138.pdf) _Weißensee Kunsthochschule Berlin / Universität Kassel · eCAADe · 2022_
- [Metabend: a hybrid human-robot collaborative workflow for mass-customized sheet-metal bending](https://link.springer.com/article/10.1007/s41693-026-00214-z) _INDEXLAB / Politecnico di Milano · Construction Robotics · 2026_
- [A Robotic Framework for High-Throughput and Multi-View 3D Digital Image Correlation (3D-DIC)](https://freidok.uni-freiburg.de/files/274292/pWxdlFH84kHjm41n/1-s2.0-S0736584525002418-main.pdf) _Robotics and Computer-Integrated Manufacturing · 2026_
- [Predicting robotic constructability in early design of a panelized structure: a surrogate model for a mobile robotic arm](https://app.iass2024.org/files/IASS_2024_Paper_608.pdf) _Seyed Hossein Zargar and Nathan C. Brown · Penn State / IASS · 2024_
- [Bring in the Noise: A robotic-aided framework for the indirect shape translation and molding of inexact geometries](https://papers.cumincad.org/data/works/att/ecaade2018_311.pdf) _Elena Vazquez and Marcus Shaffer / Penn State · eCAADe · 2018_
- [Robotic Equilibrium: Scaffold Free Arch Assemblies](https://papers.cumincad.org/data/works/att/acadia18_342.pdf) _Kaicong Wu and Axel Kilian · Princeton / ACADIA · 2018_
- [A Hybrid Additive Manufacturing Approach: Combining Additive Manufacturing and Green-State Concrete Milling](https://papers.cumincad.org/data/works/att/acadia21_428.pdf) _ACADIA · 2021_
- [Funken: Serial Protocol Toolkit for Interactive Prototyping](https://papers.cumincad.org/data/works/att/ecaade2018_388.pdf) _TU Darmstadt / eCAADe · 2018 · Proposed integration_
- [Design Validation and Conflict Resolution for Robotic Fabrication: A Multi-stage Framework for Complex and Non-repetitive Processes](https://link.springer.com/chapter/10.1007/978-3-032-39685-3_9) _CAAD Futures · Online 2026 · Cites Robots_
- [Augmented Reality Interface for Direct Robotic Welding Path Programming](https://hcirxiv.org/2026.dis.16/) _ACM Designing Interactive Systems · 2026 · Cites Robots_
- [Parametric Teleoperation of a Mobile Robot for Placing Printing Supports in 3D Printed Walls](https://ascelibrary.org/doi/10.1061/9780784486443.072) _ASCE i3CE · 2026 · Cites Robots_
- [GPU-Accelerated Collision-Free Path Planning for Multi-Axis Robots in Construction Automation](https://www.iaarc.org/publications/fulltext/056_GPU-Accelerated_Collision-Free_Path_Planning_for_Multi-Axis_Robots_in_Construction_Automation.pdf) _ISARC · 2025 · Cites Robots_
- [Connecting Design and Fabrication through Algorithms: Current and Future Prospects for AEC](https://web.tecnico.ulisboa.pt/ines.caetano/documents/2024_AiC_preprint.pdf) _Inês Caetano and António Leitão / Automation in Construction · 2024 · Cites Robots_
- [The migrating walls: Continuously reconfigurable interlocking modular discrete structures assembled by mobile robots](https://spool.ac/index.php/spool/article/view/253) _SPOOL · 2024 · Cites Robots_
- [Construction Robotics: From Automation to Collaboration](https://doi.org/10.1146/annurev-control-080122-090049) _Stefana Parascho · Annual Review of Control, Robotics, and Autonomous Systems · 2023 · Cites Robots_
- [3DWoodWind: robotic winding processes for material-efficient lightweight veneer components](https://link.springer.com/article/10.1007/s41693-022-00067-2) _Construction Robotics / Springer · 2022 · Cites Robots_
- [Visual Programming for Interactive Robotic Fabrication Processes](https://ecaade.org/prev-conf/archive/ecaade2022/papers.cumincad.org/data/works/att/ecaade2022_450.pdf) _Johannes Braumann, Emanuel Gollob and Karl Singline · UfG Linz / eCAADe · 2022 · Cites Robots_
- [Fabrication grammars: bridging design and robotics to control emergent material expressions](https://link.springer.com/article/10.1007/s41693-021-00053-0) _Construction Robotics / Springer · 2021 · Cites Robots_

### Theses {#reference-theses}

- [Mycelium matters: an interdisciplinary exploration of the fabrication and properties of mycelium-based materials](https://cris.vub.be/ws/portalfiles/portal/67445971/Elsacker_PhD_for_share_small.pdf) _Elise Vanden Elsacker / Vrije Universiteit Brussel · 2021_
- [Robotic Digital Reassembly: Towards physical editing of dry joined architectural aggregations](https://doi.org/10.26083/tuprints-00018578) _Bastian Wibranek / TU Darmstadt · 2021_
- [Integrated material practice in free-form timber structures](https://tomsvilans.com/docs/Svilans%20-%202020%20-%20Integrated%20material%20practice%20in%20free-form%20timber%20structures%20-%20final.pdf) _Tom Svilans / Royal Danish Academy / CITA · 2021_
- [Wood-Based 3D Printing: Potential & limitation to 3D print a window frame with pure cellulose & lignin](https://repository.tudelft.nl/file/File_73a779ee-a341-4046-87c3-ac725d329865) _Christopher Bierach · TU Delft · 2022_
- [Toward Design-to-Fabrication Continuum for Open-Source Computational Robotic Ecologies in the Post-Anthropogenic Era](https://cxl.so/dissertation/) _Celso Urroz / Florida Atlantic University · 2026 · Cites Robots_
- [Empirical Research on Human-AI Collaborative Architectural Design Process Through a Deep Learning Approach](https://kitakyu.repo.nii.ac.jp/records/2000051) _Da Wan / University of Kitakyushu · 2023 · Indirect citation_
- [Digital Fabrication of Timber Joint and Articulation Design](https://etds.lib.tku.edu.tw/ETDS/Home/Detail/U0002-2202202218212300) _Po-Jung Chen / Tamkang University · 2022 · Cites Robots_
- [Co-creative Robotic Design Processes in Architecture](https://vbn.aau.dk/ws/files/549573903/PHD_MBJ_E_pdf.pdf) _Mads Brath Jensen / Aalborg University · 2021 · Cites Robots_
- [The Application of Robotic Fabrication for Pure Timber Construction with Multiple Directions of Tenon and Mortise Joints](https://etds.lib.tku.edu.tw/ETDS/Home/Detail/U0002-2608202014364800) _Ming-Yang Wang · Tamkang University · 2020 · Cites Robots_

### Teaching and tutorials {#reference-teaching}

- [Download & Install Robots for Grasshopper](https://ms-kb.msd.unimelb.edu.au/msd-robotics-lab/software/software/rhino-and-grasshopper-1/download-and-install-robots-for-grasshopper) _University of Melbourne, MSD Robotics Lab_
- [Programming a ceramic print in Grasshopper](https://ms-kb.msd.unimelb.edu.au/msd-robotics-lab/prepare-for-printing/understanding-the-grasshopper-script) _University of Melbourne, MSD Robotics Lab_
- [Robots for Grasshopper: video course and example files](https://docs.robingodwyll.com/guides/Grasshopper/RobotsPluginTutorial_2026/) _Robin Godwyll · Universal Robots · 2026_
- [Grasshopper template for Universal Robots](https://docs.robingodwyll.com/guides/Robotics/UR_grasshopper_template/) _Robin Godwyll · Tutorials and downloads_
- [Thermoplastic extrusion with a UR10e and MDPH2](https://github.com/cxlso/MDPH2_on_UR10e) _cxlso · Setup guide and Grasshopper files_
- [Clay printing with a UR10e and WASP Clay Kit](https://github.com/cxlso/WASP_Clay_Kit_on_UR10e) _cxlso · Setup guide and Grasshopper files_
- [Robotic hot-wire cutting on a linear track](https://fabacademy.org/2025/labs/aindustriosa/students/pepe-vazquez/docs/assignments/week-17/seville_26/) _Pepe Vázquez / Fab Lab Sevilla · 2026_
- [Printing a clay structure](https://fabacademy.org/2021/labs/barcelona/students/tarek-galal/assignments/week15/) _Tarek Mahmoud / Fab Academy Barcelona · 2021_
- [Robotics and Autonomous Systems](https://ras.design.upenn.edu/?page=2) _University of Pennsylvania · Software list_
- [UR5 (CB3) Robot Programming](https://digipedia.tudelft.nl/subject/ur5-tutorials/) _TU Delft · 2025 update_
- [Computer-Controlled Machining / Week 13 student work](https://fab.cba.mit.edu/classes/863.23/Architecture/people/Simon/week13.html) _MIT, How to Make (Almost) Anything · 2023_
- [Tutorial 2.3: Robotic Fabrication](https://genenv.github.io/des212-2026/pages/tutorial-2-3.html) _UBC SALA / DES 212 · 2026_
- [Fab Academy: robotics and Wildcard Week](https://fabacademy.org/2025/labs/aindustriosa/students/pepe-vazquez/docs/assignments/week-17/) _Fab Academy / A Industriosa / Pepe Vázquez · 2025_
- [Control de robots desde Grasshopper](https://crefad2026.vercel.app/es/programa) _CREFAD · 2026_
- [MAS.865: Path Planning software resources](https://fab.cba.mit.edu/classes/865.21/topics/path_planning/software.html) _MIT · 2021 · Software list_
- [DfPI Pathway One robotic arm workshop](https://github.com/Mjkp/DfPI_PathwayOne) _UCL / Bartlett workshop materials_
- [Rhino and Grasshopper Robots workshop](https://github.com/re-je/workshop_gh_robots) _re-je_
- [Robots: Digital Crafts course materials](https://github.com/Gititlinker/Robots---Digital-Crafts) _Bezalel Academy of Arts and Design_
- [BTU Cottbus summer-school clay-printing materials](https://github.com/HenriBenz/BTU-Cottbus_Summer-School_3D-Printing-Clay) _BTU Cottbus summer school_
- [Wave pattern for 3D printing](https://scripting.molab.eu/tutorials/wave-pattern-for-3d-printing/) _Anastasiia Ihnatkova · CAD-Scripting / MOLAB_

### Videos {#reference-videos}

- [02 · Installing Robots](https://www.youtube.com/watch?v=HvhKfUXVUX0) _Robin Godwyll · Robots course · 2026_
- [03 · A simple robot program](https://www.youtube.com/watch?v=EFxCMtcEIzg) _Robin Godwyll · Robots course · 2026_
- [04 · Direct upload to Universal Robots](https://www.youtube.com/watch?v=dFCdhUobAFA) _Robin Godwyll · Robots course · 2026_
- [05 · Confirming program start after upload](https://www.youtube.com/watch?v=s-IdvoPTYHM) _Robin Godwyll · Robots course · 2026_
- [06 · Uploading large programs with FTP](https://www.youtube.com/watch?v=Zcpn2R2JuS0) _Robin Godwyll · Robots course · 2026_
- [07 · Motion types and target options](https://www.youtube.com/watch?v=Xw4kdhbR3q8) _Robin Godwyll · Robots course · 2026_
- [08 · Defining tools for Universal Robots](https://www.youtube.com/watch?v=1WWGC4lycsU) _Robin Godwyll · Robots course · 2026_
- [09 · Advanced targets, speeds and blends](https://www.youtube.com/watch?v=aW92Qj3ZKl0) _Robin Godwyll · Robots course · 2026_
- [10 · Custom commands and scripting](https://www.youtube.com/watch?v=eTGWcvEvRVQ) _Robin Godwyll · Robots course · 2026_
- [11 · Following a curve](https://www.youtube.com/watch?v=Gx36LTR8t2Q) _Robin Godwyll · Robots course · 2026_
- [12 · Toolpaths on a 3D surface](https://www.youtube.com/watch?v=QIPsppTSFYg) _Robin Godwyll · Robots course · 2026_
- [13 · A 3D printing toolpath](https://www.youtube.com/watch?v=EfsxalcVnus) _Robin Godwyll · Robots course · 2026_
- [Simulating Robotic Wirecutting with Rhino and Grasshopper](https://www.youtube.com/watch?v=-JtDSXmi1YI) _Gediminas Kirdeikis / Lund University · AAHN15 · 2021_
- [How To Program An Industrial Robot (Grasshopper Tutorial)](https://www.youtube.com/watch?v=mJs9xws2K2g) _The Different Design · 2020_
- [01 · Introduction to Robots for Grasshopper](https://www.youtube.com/watch?v=vAe47zN-d48) _Robin Godwyll · Grasshopper course · 2022_
- [02 · Installing the Robots plugin](https://www.youtube.com/watch?v=LqbFFtKwg3g) _Robin Godwyll · Grasshopper course · 2022_
- [03 · A minimal robot program](https://www.youtube.com/watch?v=iS2d8VGdyV0) _Robin Godwyll · Grasshopper course · 2022_
- [04 · Sending a program to Universal Robots](https://www.youtube.com/watch?v=763D8xJh0gs) _Robin Godwyll · Grasshopper course · 2022_
- [05 · Advanced targets](https://www.youtube.com/watch?v=XAW32wS8wig) _Robin Godwyll · Grasshopper course · 2022_
- [06 · Creating a custom tool and tool center point (TCP)](https://www.youtube.com/watch?v=eyU2FsF7xf8) _Robin Godwyll · Grasshopper course · 2022_
- [07 · Following a 3D curve](https://www.youtube.com/watch?v=RiLxQarE_zs) _Robin Godwyll · Grasshopper course · 2022_
- [08 · Start confirmation with a custom command](https://www.youtube.com/watch?v=vewdf3xNF7M) _Robin Godwyll · Grasshopper course · 2022_
- [09 · Program warnings and errors](https://www.youtube.com/watch?v=XrnCte2HeEY) _Robin Godwyll · Grasshopper course · 2022_
- [10 · Troubleshooting common problems](https://www.youtube.com/watch?v=ErjONSD0CW8) _Robin Godwyll · Grasshopper course · 2022_
- [01 · Grasshopper setup](https://www.youtube.com/watch?v=Jcs14sc_ZFg) _Robin Godwyll · UR template · 2025_
- [02 · Orientation](https://www.youtube.com/watch?v=9BAcOcc4xtM) _Robin Godwyll · UR template · 2025_
- [03 · Sending the program to the robot](https://www.youtube.com/watch?v=PxDVQCtc5ak) _Robin Godwyll · UR template · 2025_
- [UR Robot Grippers and URCaps in Grasshopper](https://www.youtube.com/watch?v=9ENygL6V1Ao) _Robin Godwyll · 2025_
- [Universal Robot Realtime Position and Feedback to Grasshopper and Rhino3D](https://www.youtube.com/watch?v=c1BiL6fXkgs) _Robin Godwyll · 2021 · Software demo_
- [Universal-Robot Handwriting Project @ re:publica19](https://www.youtube.com/watch?v=Dlb_YaOoVOQ) _Robin Godwyll · 2020 · Handwriting project_
- [Universal-Robot Handwriting System Overview](https://www.youtube.com/watch?v=3Km0MQjZc3Y) _Robin Godwyll · 2020 · Handwriting project_
- [Advanced targets 1](https://www.youtube.com/watch?v=3aKzrSs6FT4) _Robin Godwyll · 2024 · Tutorial_
- [Robots](https://www.youtube.com/watch?v=HV44DDlDqmQ) _Bastian Wibranek · 2019_
- [DES212 tutorial 2.3 · Robotic arm basics](https://www.youtube.com/watch?v=tKVSZeKMYa8) _Xun Liu · 2026 · UBC course_
- [Axial Jogging](https://www.youtube.com/watch?v=XMwr7HpCdQY) _designcoding · 2026 · Course demonstration_
- [Cartesian Jogging](https://www.youtube.com/watch?v=mvtpcdNor4g) _designcoding · 2026 · Course demonstration_
- [Setting up a robot arm for cutting in Rhino and Grasshopper](https://www.youtube.com/watch?v=6pJKKV-aWgc) _Gediminas Kirdeikis · 2021_
- [Robotic Thermoplastic Shape-winding](https://www.youtube.com/watch?v=9nkImklokDo) _Robin Godwyll · 2019 · Project demonstration_
- [#LocurasInteligentes · Retratos Robot con Huawei](https://www.youtube.com/watch?v=Qbxk_AbnK_c) _EXarchitects · MWC 2018 · Huawei installation_
- [Robot Coctelero](https://www.youtube.com/watch?v=SWQv4CHSsBY) _EXarchitects · 2018 · Pernod Ricard installation_
- [Robot ABB Coctelero](https://www.youtube.com/watch?v=ZfTEYhcuha4) _EXarchitects · 2019 · Project demonstration_
- [Rhinoceros + GrassHopper = Robot Coctelero](https://www.youtube.com/watch?v=ynUDP9phbpo) _EXarchitects · 2019 · Project demonstration_
- [Ganador Oro - Mejor presentación de producto - Metacción para Philip Morris Spain](https://www.youtube.com/watch?v=Zoo8RpZPwzM) _Grupo eventoplus · 2019 · IQOS installation_

### Software and libraries {#reference-software}

- [Sawyer: milling toolpaths for industrial robots](https://github.com/HenriBenz/Sawyer) _Hendrik Benz · Grasshopper plugin_
- [Robot Handwriting Project](https://github.com/robin-gdwl/Robot-Handwriting-Project) _Robin Godwyll / BURG Halle · 2019_
- [LARGER.slicer: large-format 3D printing](https://github.com/Moeewe/LARGER.slicer) _Moeewe · Reads Robots library files_
- [ABB GoFa robot library](https://github.com/visose/Robots/pull/371) _Spitzer School of Architecture, City College of New York · Library contribution_
- [Comau Smart NM 16 robot model](https://github.com/jeojeda/robots_comau) _jeojeda · Community model based on a KUKA definition_
- [Manis timber plate joinery solver](https://github.com/ibois-epfl/Manis-timber-plate-joinery-solver) _EPFL IBOIS · 2021_
- [Robot Components](https://robotcomponents.github.io/RobotComponents-Documentation/) _Robot Components project · Acknowledgment_
- [Universal Robots realtime feedback for Grasshopper](https://github.com/robin-gdwl/GH_Robots_URRealtimeFeedback) _robin-gdwl / GitHub_
- [URSim-Grasshopper-Link](https://github.com/a-vi-shek/URSim-Grasshopper-Link) _a-vi-shek / GitHub_
- [Frahan StonePack documentation](https://libishm1.github.io/Frahan/docs/STONEPACK_THESIS/) _Frahan / GitHub Pages · Reference_
- [Robotic Gripping](https://github.com/cxlso/Robotic_Gripping) _cxlso_
- [UR RTDE Program Cue for Grasshopper](https://github.com/cxlso/UR_RTDE_ProgramCue_GH) _cxlso_
- [RobotsExtended](https://github.com/lin-ycv/RobotsExtended) _lin-ycv_
- [HANDZONe](https://github.com/newmedia-centre/handzone) _NewMedia Centre_
- [Thermoplastic shape-winding Grasshopper definition](https://github.com/robin-gdwl/gh_thermoplastic_shapewinding) _robin-gdwl_
- [RoboPrintIFC](https://github.com/tobiasbartlog/RoboPrintIFC/blob/HEAD/NOTICE) _Tobias Bartlog · Code reuse_
- [TU Tools](https://github.com/ryanwhois/tu-tools/blob/HEAD/AxisCNC/Utilities.cs) _ryanwhois · Code reuse_
- [AssemblyChain](https://github.com/YL-Lyx/ddu-gh-AssemblyChain/blob/HEAD/lib/Robots/Robots_API_Reference.md) _YL-Lyx · Reference_
- [Robotic Printing: Grasshopper extrusion definitions](https://github.com/cxlso/Robotic_Printing) _cxlso / Florida Atlantic University_
- [ArsPostFaber](https://github.com/jmuozan/ArsPostFaber) _jmuozan · Acknowledgment_

### Projects and exhibitions {#reference-projects}

- [Design for Robotic Fabrication](https://static1.squarespace.com/static/652bf671aeecd32f99bc7cab/t/65a7c4649a50ea0e0da62902/1705493618701/D9-Design-for-Robotic-Fabrication-7-12-reduced.pdf) _Daniel Fremming and Sebastian Oliver Dahl / NTNU · 2023_
- [Discrete Methods for Robotic Spatial Extrusion](https://www.bartlettdesignresearchfolios.com/media/folio_docs/Design-Research-Jimenez-Garcia-Retsin-Robotic-Extrusion-04.pdf) _Manuel Jiménez García and Gilles Retsin / UCL Bartlett_
- [Hot VIVE Cutting](https://www.iat.uni-hannover.de/en/dma/projects/hot-vive-cutting) _Leibniz University Hannover · Robot-assisted cutting_
- [Cobotic Choreographies](https://www.artun.ee/en/gallery/cobotic-choreographies/) _Estonian Academy of Arts · 2017_
- [The Woven Memory 2](https://discovery.ucl.ac.uk/id/eprint/10117595/) _UCL Discovery · Robotic bending_
- [The Woven Memory](https://discovery.ucl.ac.uk/id/eprint/10117597/) _UCL Discovery · 2016_
- [Robot portraits for Huawei](https://exarchitects.com/portfolio/locuras-inteligentes-retratos-robots-con-huawei/) _EXarchitects_
- [Robotic bar for IQOS](https://exeventos.com/bar-robotizado-iqos/) _EXeventos_
- [Robot Coctelero Pernod Ricard](https://exeventos.com/robot-coctelero-pernod-ricard/) _EXeventos / EXarchitects · 2018_

### Articles and reviews {#reference-resources}

- [Robot Fabrication Using Rhino & Grasshopper](https://designrobotics.net/2020/07/20/robot-fabrication-using-rhino-and-grasshopper/) _Design Robotics · 2020 · Software comparison_
- [Nagami, the New Objects of Design are Machine Made](https://novedge.wordpress.com/2018/05/25/nagami-the-new-objects-of-design-are-machine-made/) _Novedge interview with Nagami · 2018_
- [Review: Architectural Robotics Software](https://designrobotics.net/2020/07/20/architectural-robotics-software/) _Design Robotics · 2020 · Software comparison_
- [Robots in Grasshopper: software comparison](https://github.com/robin-gdwl/Robots-in-Grasshopper) _robin-gdwl / GitHub · Software comparison_
- [Parametric Design in Construction](https://docs.archlogbook.co/01-industry-basics/parametric-design-in-construction) _ARCHLOGBOOK_

### Resource directories {#reference-directories}

- [Robots for Grasshopper](https://www.indatlas.com/software/robots-grasshopper/) _Industrial Atlas_
- [Grasshopper Docs: Robots](https://grasshopperdocs.com/addons/robots.html) _Grasshopper Docs · Component reference_
- [Awesome ABB Robots](https://github.com/FLo-ABB/awesome-abb-robots) _FLo-ABB_

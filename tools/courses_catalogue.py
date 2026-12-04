#!/usr/bin/env python3
"""Course copy for the Urban Decoders courses section.

Editorial only — layout lives in tools/build_courses.py. Every course is
waiting-list stage: no dates, no price, nothing promised we cannot deliver.

Two tracks, deliberately standalone: neither assumes the other, and each ends
with a thing the student can put in front of a client.
"""

SHARED_FORMAT = [
    ("Self-paced video", "Short lessons you can take at the pace a live project allows."),
    ("Written guide per lesson", "The same material in text, with the prompts and settings copy-pastable."),
    ("Project template", "The web viewer or the Unreal project, set up and working, so the course is spent on your scheme and not on configuration."),
    ("Exercise files", "A real apartment model and a real site data pack — not toy examples."),
    ("Live Q&A", "A monthly session with the studio to unpick what broke on your own work."),
    ("Certificate", "On completion, for CPD records."),
    ("12 months access", "Including updates, which these tools need more than most."),
]

COURSES = [
    {
        "slug": "ai-3d-real-estate",
        "field": "track_real_estate",
        "number": "01",
        "title": "AI for 3D Architecture &amp; Real Estate",
        "nav": "3D &amp; real estate",
        "level": "Beginner → Intermediate",
        "length": "10 modules · ~12 hours",
        "software": "Claude, Rhino, Blender, three.js, glTF, image models",
        "audience": "Architects, designers and residential developers",
        "hero": "assets/img/courses/ai-3d-real-estate.jpg",
        "blurb": "Model a home with AI driving the software, then ship it as an interactive web "
                 "app a buyer can open on their phone — walkable, with the finishes, areas and "
                 "price attached.",
        "lede": "Most 3D work ends its life as a JPEG inside a PDF. This track takes one dwelling "
                "the whole way instead: modelled in Rhino with AI writing the geometry, taken "
                "through Blender into something a phone can hold, and standing up in a browser "
                "as an app a client can walk, switch finishes in and read the numbers off. You "
                "build on the viewer template we hand you in module one, so the time goes on "
                "your scheme rather than on wiring up a renderer — and you leave with the "
                "template, the method, and a project on a live URL.",
        "outcomes": [
            ("Let AI drive the modelling", "Claude writing Rhino geometry, fit-out and variants "
             "while you check the output instead of pushing every point."),
            ("Export models that behave", "glTF that loads in seconds, at the right scale, "
             "inside a budget a mid-range phone can actually hold."),
            ("Ship an interactive viewer", "A real web app — orbit and walk, hotspots, finish "
             "switching, measured rooms — not a turntable GIF."),
            ("Attach the information", "Areas, specification, schedule and price driven by a "
             "data file, so a change does not mean a remodel."),
            ("Produce the marketing from the same asset", "Stills and a short film that agree "
             "with the app, because they came out of the same model."),
        ],
        "modules": [
            ("The setup, and where AI actually helps", [
                "Tools and accounts, installed and verified before module two",
                "MCP: connecting Claude to Rhino and Blender, and proving the connection",
                "What to automate, what to keep in your own hands, and why",
                "The viewer template — what is in it, and what each part is for",
            ]),
            ("The dwelling in Rhino", [
                "A layer schema and naming that survive every later stage",
                "Walls, slabs and openings modelled for export, not for a drawing",
                "Units and origin — the two settings that break everything downstream",
                "Working from a real plan, a real survey or a real listing",
            ]),
            ("Scripted geometry", [
                "Making it plan before it builds — the sentence that matters",
                "RhinoPython written by Claude: fit-out, arrays and parametric variants",
                "Reading the script rather than trusting it",
                "Three layouts from one set of rules",
            ]),
            ("Materials, light and design exploration", [
                "Specification first, then the look",
                "Image models for material and mood direction that feeds a real decision",
                "Keeping the generated image and the model in agreement",
                "What has to be settled before you touch the export",
            ]),
            ("Blender: the handover that does not break", [
                "Cleanup, UVs and the geometry you can safely throw away",
                "Baking light into something real-time can afford",
                "Draco and KTX2 — compression that actually lands",
                "The export checklist, and the budget script that enforces it",
            ]),
            ("Your model in a browser", [
                "The template explained: scene, loader, controls, environment",
                "Loading your own glTF, and fixing the things that load wrong",
                "Tone mapping and an HDRI that make it look designed",
                "Performance on a mid-range phone, measured rather than hoped for",
            ]),
            ("Interaction", [
                "Hotspots that explain the scheme instead of decorating it",
                "Finish and furniture switching driven by a JSON file",
                "Rooms, areas and a measuring tool people can trust",
                "Day, night, orientation and weather",
            ]),
            ("The listing layer", [
                "Schedule of accommodation, areas and price as data, not as baked text",
                "Floor plans alongside the 3D, linked in both directions",
                "Many units from one template",
                "Accessibility, and the visitors who will never use a 3D view",
            ]),
            ("Stills, film and the page around it", [
                "Hero images out of the model you already built",
                "A short film that does not melt the building",
                "The page the app sits in, and the one thing that gets an enquiry",
                "Disclosure: labelling indicative imagery so it stays defensible",
            ]),
            ("Deploy, hand over and reuse", [
                "Publishing it on a URL you control, for nothing",
                "Handing it to an agent or a client who is not technical",
                "Turning the project into your own practice template",
                "What this replaces, what it does not, and what to charge for it",
            ]),
        ],
        "forwhom": [
            ("Architects and designers", "You present residential work regularly and want a "
             "deliverable that outlives the PDF."),
            ("Developers and agents", "You are selling units off-plan and want something better "
             "than a flythrough on a hoarding."),
            ("Visualisers moving into interactive", "You render already, and want a web "
             "deliverable without learning a game engine first."),
        ],
        "prereq": "You should be able to model a simple building in Rhino, SketchUp or Revit. No "
                  "web development and no programming experience assumed — you will read code "
                  "and understand it, but Claude writes it. Any recent laptop will do; no "
                  "graphics card required.",
    },
    {
        "slug": "ai-masterplanning",
        "field": "track_3d_twins",
        "number": "02",
        "title": "AI for Masterplanning &amp; Digital Twins",
        "nav": "Masterplanning",
        "level": "Intermediate → Advanced",
        "length": "10 modules · ~14 hours",
        "software": "Claude, QGIS, Rhino &amp; Grasshopper, Unreal Engine 5, Datasmith, PCG, Python",
        "audience": "Masterplanners, urban designers and planning teams",
        "hero": "assets/img/courses/ai-masterplanning.jpg",
        "blurb": "Take a real site from open GIS data to a masterplan somebody can walk through "
                 "in Unreal — options they switch between, with the density, GFA and unit "
                 "numbers moving on screen as they do.",
        "lede": "A masterplan is argued over, not admired, and the arguments are about density, "
                "overshadowing, access and whether the numbers hold. This track builds a small "
                "district the whole way: site data pulled and cleaned in QGIS, coordinates that "
                "survive the journey, massing generated from rules rather than pushed around by "
                "hand, and a packaged Unreal build where a committee can switch between option "
                "A, B and C and watch the figures change with them. You start from our Unreal "
                "template, so the engine work is dressing your scheme rather than learning "
                "Blueprints from zero.",
        "outcomes": [
            ("Assemble a real site", "Terrain, footprints, heights, constraints and policy "
             "layers from the open data that genuinely exists, with the licence read."),
            ("Get the coordinates right", "A projected CRS in metres, a declared origin, and a "
             "position you verified against something independent."),
            ("Generate massing from rules", "Plot subdivision, frontages, setbacks, storeys and "
             "GFA written as logic you can defend in a meeting."),
            ("Compare options honestly", "Three schemes that differ only in what you changed, "
             "with density, overshadowing and access measured rather than asserted."),
            ("Hand over something walkable", "A packaged Unreal build with option switching and "
             "a metrics overlay, that opens on somebody else's machine without you there."),
        ],
        "modules": [
            ("What the masterplan has to answer", [
                "Question-first: the decisions this model exists to support",
                "Level of detail as a budget, set before anybody models anything",
                "Tools installed and verified, with the template open",
                "Where AI helps in this pipeline, and where it will quietly invent",
            ]),
            ("Site data in QGIS", [
                "Terrain, footprints, heights, boundaries, transport and constraints",
                "OSM and national open data — what is really in it, and what is missing",
                "Cleaning and clipping to a study area you can actually run",
                "Licensing, attribution and the layers you cannot publish",
            ]),
            ("Coordinates, properly", [
                "CRS and EPSG for people who have been bitten once",
                "Choosing a projected CRS in metres and declaring a site origin",
                "Large coordinates, float precision, and where the jitter starts",
                "Verifying position against an independent source — every time",
            ]),
            ("From GIS to geometry", [
                "Terrain mesh and context massing from footprints and heights",
                "Into Rhino on the right origin, at the right scale, facing the right way",
                "Python written by Claude for the repetitive half of the job",
                "The one-metre error, and the check that catches it",
            ]),
            ("Massing by rule, not by hand", [
                "Plot subdivision, frontages and setbacks in Grasshopper",
                "Storeys, heights and GFA as parameters rather than decisions",
                "Claude writing and debugging the definition alongside you",
                "Three options out of one set of rules",
            ]),
            ("The numbers", [
                "Density, GFA, unit mix and parking straight off the geometry",
                "Sunlight and overshadowing against the real context, not a flat plane",
                "Access, walking isochrones and catchments",
                "A comparison table a committee can read in two minutes",
            ]),
            ("Into Unreal", [
                "The template: project settings, units and origin, and why they are set so",
                "Datasmith out of Rhino with the hierarchy and naming intact",
                "Landscape and terrain, and getting your site to sit on it",
                "A performance budget agreed before a single tree",
            ]),
            ("Dressing the scheme", [
                "Master materials — ground, glass, concrete, metal, planting",
                "PCG for vegetation, street furniture and people",
                "Light and time of day that read as a place rather than a render",
                "What to detail, and what to leave honestly as massing",
            ]),
            ("Interaction people can use", [
                "Switching options at the press of a key",
                "The metrics overlay, driven by a data table you edit",
                "Walk and fly, at a human eye height, with sane speeds",
                "Nothing that needs you in the room to operate it",
            ]),
            ("Film, package and hand over", [
                "Sequencer: the three shots a masterplan actually needs",
                "Packaging a build that opens on a client's laptop",
                "What to send a planning authority, and in what format",
                "Documentation and versioning, so it survives the next revision",
            ]),
        ],
        "forwhom": [
            ("Masterplanners and urban designers", "You produce options and need them compared "
             "on evidence rather than on who drew theirs best."),
            ("Planning and development teams", "You present to committees and communities, and a "
             "static board is losing the room."),
            ("BIM and digital leads", "You are being asked for a twin, and want to build the "
             "useful version rather than the heavy one."),
        ],
        "prereq": "You should model in Rhino, Revit or Blender, and be willing to open QGIS. No "
                  "Unreal experience assumed and no C++ — the template carries the engine work. "
                  "A discrete graphics card is required for Unreal Engine 5; the minimum spec is "
                  "published with the dates, before anybody is asked to pay.",
    },
]

FAQ = [
    ("When do the courses start?",
     "No dates yet. We are building the material now and the waiting list is how we decide the "
     "order to finish them in — the track with the most interest gets made first."),
    ("What will they cost?",
     "Not set. The waiting list is not a commitment to buy, and nobody on it is charged "
     "anything. You will see the price before you are asked to decide."),
    ("Are these live or self-paced?",
     "Self-paced video and written lessons, with a monthly live Q&amp;A so you can bring your own "
     "project and get it unstuck."),
    ("Do I need to take them in order?",
     "No. They are two separate tracks, not two levels, and neither assumes the other. Each one "
     "starts from installation and ends with a finished, shippable project."),
    ("What is the difference between the two?",
     "Scale and output. The 3D &amp; Real Estate track takes a single home to an interactive web "
     "app you can send as a link. The Masterplanning track takes a real site to a walkable "
     "Unreal build with options and numbers on screen. If you sell or present buildings, take "
     "the first. If you argue about districts, take the second."),
    ("Do I need to be able to code?",
     "No. You will read code and understand what it is doing — that part is not optional — but "
     "Claude writes it. People who have never written a line finish the project; people who "
     "refuse to look at it do not."),
    ("What computer do I need?",
     "For 3D &amp; Real Estate, any recent laptop. The Masterplanning track runs Unreal Engine 5 "
     "and needs a discrete graphics card — we publish the minimum spec alongside the dates, "
     "because we would rather you knew before you paid than after."),
    ("Do I keep the templates?",
     "Yes. The web viewer and the Unreal project are yours, including for client work, and they "
     "stay yours after your access ends."),
    ("Will the material go out of date?",
     "Parts of it, quickly — that is the nature of these tools. Enrolment includes twelve months "
     "of updates, and we re-record the lessons that break rather than leaving them up."),
    ("Can you run this for our team instead?",
     "Yes — we deliver these as private workshops, tailored to the software and projects your "
     "team actually works on. Mention it in the waiting-list note and we will come back to you."),
    ("What is the catch with the waiting list?",
     "There isn't one. We email you when a course has a date and a price. No drip campaign, and "
     "you can leave with one click."),
]

---
title: MCP for architects — seven connections, and what each one is good at
slug: mcp-for-architects
cat: practice
summary: One conversation that furnishes a Blender model, writes a parametric facade in Grasshopper, audits a Revit model, pulls a site from OpenStreetMap into QGIS, makes an Unreal level walkable and generates props in Meshy. What each connection is genuinely good at, and where it is still read-only.
video: FcXxuKJAyd4
published: 2026-11-26
duration: 8:34
views: 20K
tools: Claude, Rhino, Revit, QGIS
reading: 8 min
hero: step-01.jpg
tags: MCP, Claude, Revit, QGIS
---

Most people are still using large language models as a better search box. The
shift worth paying attention to is that they can now **work inside your software
rather than talk to you about it** — furnish and animate a museum in Blender,
build a parametric facade in Rhino, audit a Revit model, generate a native Revit
family, pull a site into QGIS, all from one conversation.

That is what MCP makes possible. This is a tour of seven connections, what each
one is actually good at, and the parts that are still read-only.

## What MCP actually is

Model Context Protocol is an open standard that lets a model like Claude or
ChatGPT talk directly to an application instead of you copying files between
them. The model connects, reads the state of your scene or model, decides the
next step, and calls the tool that does it.

The important word is *state*. A chat window guesses at your project. A connected
model inspects it — the outliner, the element parameters, the layer table — and
acts on what is actually there.

Each connection has its own setup, and we have written them up one at a time in
the [setup guides](../resources/guides/). What follows is the case for each.

## 1. Blender — furnish and animate what you already modelled

Image-to-3D has been done to death. The case that earns its place is the one
where you already have a basic design and need it detailed for visualisation.

Bring any model in as OBJ or FBX, then: *read this museum model, furnish the
interior gallery spaces and the exterior forecourt.* It populates the spaces,
cleans the geometry, names the objects and leaves a sensible outliner.

@fig /assets/img/mcp/mcp-blender.svg | 0:49 | The free one to start with. Add-on inside Blender, connector beside Claude, and everything it does is visible in your viewport as it happens.

The second half is the one people miss: ask it, in the same file, to **set up
camera sequences as animation guides** and render the previews. Low samples,
fast, ugly — they exist to fix timing and movement, which you then edit by hand
or by prompt. There is a full write-up of that run in the
[Blender and Runway animation guide](blender-runway-animation.html).

## 2. Runway — the look, without losing the move

Claude cannot generate video itself, so Runway gets added as a connector: ask
for a styled reference frame, then render the Blender guides as video-to-video
against it. Same cameras, same movement, consistent materials.

This is where the model's reasoning actually does something. It is not improvising
a flythrough — it is chaining your geometry for the movement and your reference
frame for the look, so the film stays true to the design.

> **25% off any Runway plan** with the code `UrbanDecoders25` at checkout.

## 3. Rhino — ask for the tool, not the geometry

Rhino is where precision lives, and the best use of the connection is not asking
for a model. It is asking for **a script with sliders**.

@fig /assets/img/mcp/mcp-rhino.svg | 2:23 | McNeel maintain this one themselves, which makes it the least painful install of the set.

Given a reference image of a complex pixelated facade, Claude writes a Python
component in Grasshopper with sliders for style, depth, colour and spacing — and
you can see the sliders and the 3D side by side while it works. Want another
parameter? Ask. Want gradients driven by depth, attractor points, or a quantity
take-off from the same definition? Also ask.

Push it further and it will generate several facade styles and wire them into a
dropdown, so you switch options instantly rather than re-prompting for each one.
That is the pattern to internalise: **have it build the tool, then operate the
tool yourself.** Cheaper, faster, and the control stays with you.

## 4. Revit — read-only officially, scriptable through pyRevit

Autodesk's own MCP server reads the model and nothing more. Connect Claude
through **pyRevit** instead and it can run Python against the API, which is what
makes the interesting half possible.

@fig /assets/img/mcp/mcp-revit-pyrevit.svg | 3:23 | Two routes, one config. The pyRevit route is the one that can create and delete things, which is exactly why you keep it off live central files until you trust it.

Where it is worth your time is the tedium — auditing, querying, filtering. Ask
what is in the model. Query a family, the doors, any element class. Then ask for
a proper audit: duplicates, errors, bad geometry, quantities, a spreadsheet with
tabs for door sizes and counts and anything suspicious flagged for a first pass.

It also models. With an image-to-family skill, a reference photo of a desk
becomes a **native parametric family** — width, height and materials as real
parameters, drafted, scripted through pyRevit and built in the project. No more
imported blobs you cannot schedule.

For both, use skills rather than raw prompts. The task is repeatable, so the
instructions should be too.

## 5. QGIS — site analysis without the three-hour tutorial

Give Claude a coordinate and ask for the OpenStreetMap data inside a 2 km square:
it starts from a blank project, loads the basemap, builds the boundary, pulls the
data, clips it and applies a clean style — then lists every layer and category it
used.

@fig /assets/img/mcp/mcp-qgis.svg | 4:40 | Free, open source, and the one that most repays being driven by conversation rather than by menu.

From there it is a conversation: drop the points of interest you do not want, add
the ones you do, ask what else is available to pull in, tidy it until the map
reads as a diagram. Then hand the geometry on to Rhino or Unreal for a twin, with
everything still georeferenced.

If your GIS is rusty, this is also the cheapest way to learn it — have it explain
the principle behind each step while it works.

## 6. Unreal Engine — make the model walkable

@fig /assets/img/mcp/mcp-unreal.svg | 5:41 | Built into the engine from 5.8, so there is no JSON to write — two plugins and two console commands.

Rather than exporting and importing by hand, ask for the model to be brought into
a level directly. This example ran on Codex with the Fable model in a terminal
rather than Claude, which is the point: **the instructions are the same whichever
assistant you use.** Claude is generally better at architectural work; GPT models
are worth testing on your own tasks.

It is strongest on the technical scaffolding around the design — blueprints,
procedural scripts to fill in context, custom first-person navigation, and later
a UI or dashboard layer. That is the part most architects stall on, and the part
that decides whether a client experience feels tailored or generic.

## 7. Meshy — props with real texture

For single detailed objects — furniture especially — a dedicated 3D generator
beats modelling them in Blender. [Meshy](https://www.meshy.ai/?utm_medium=affiliate&utm_source=promotekit&via=Urbandecoders) connects to the chat, so you can
batch produce assets and have Claude write the prompts.

Ask for minimalist wooden furniture for a villa and it generates the image first,
then on your approval the high-fidelity 3D, and saves it straight into your
project folder. Ask again and it imports the set into Unreal and arranges it.
Filling a scene with props you never modelled or placed is genuinely new, and it
is most valuable when you need a whole coordinated collection rather than one
hero object.

> Meshy is at [meshy.ai](https://www.meshy.ai/?utm_medium=affiliate&utm_source=promotekit&via=Urbandecoders) — a referral link, which costs you nothing and
> supports the channel.

## Where it falls over

- **Setup is still the tax.** Every connector is its own install, and a silent
  failure looks exactly like a model being stupid. Ask it to list its MCP servers
  before you blame the model.
- **Revit is the sharpest edge.** The scriptable route can delete things. Test on
  a copy, never on live central.
- **It is token-heavy.** Use scripts for bulk work and the connection for the
  steps that need to see the model.
- **Generated geometry is not coordinated geometry.** Props, facades and families
  all still need your review before they go anywhere near an issue.

## The honest takeaway

The common thread across all seven is not that the model designs better than you.
It is that **the gap between deciding something and it existing in the software
has collapsed** — and that the work worth automating is the work you were never
paid for anyway: furnishing, auditing, re-exporting, re-styling, placing.

Each of these gets its own guide. Start with whichever software you already have
open.

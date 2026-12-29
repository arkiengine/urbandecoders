---
title: Five Claude Opus 5.6 prompts for an interactive apartment tour
slug: opus-56-apartment-tour
cat: visualisation
summary: I started with a floor plan and an aerial photo of Tower One. Click Level 12 and the upper floors peel away. The last frame becomes a floor plan you can click to look around each room in 360°.
tools: Claude Opus 5.6, Blender, Higgsfield
video: ub0Z5_EwnIU
duration: 8:17
hero: tower-one.jpg
tags: Claude Code, apartment tour, 360°, Nano Banana 3, Seedance 2.6
published: 2026-12-27
reading: 5 min
---

I started with a floor plan and an aerial photo of Tower One. Click Level 12 and the upper floors peel away. The last frame becomes a floor plan you can click to look around each room in 360°.

[Watch the full apartment tour on YouTube (8:17)](https://www.youtube.com/watch?v=ub0Z5_EwnIU)

[Download The AI Apartment Tour Blueprint for free on Patreon (PDF, 6.8 MB)](https://patreon.urbandecoders.com/posts/ai-apartment-pdf-179725847) · No membership required

[Download all five prompts (TXT)](../resources/downloads/tower-one-five-prompts.txt)

Put your floor plan and aerial image in one project folder. Open it in Claude Code with Opus 5.6 and paste one prompt at a time in the same conversation. Review each result before moving on. I used Blender for the model and Higgsfield for the images and animation.

**Ad** · I may earn a commission if you buy through this link. [Explore Higgsfield](https://higgsfield.ai?fpr=urbandecoders)

## 01 · Plan the tour (01:09)

[Watch this step at 01:09](https://www.youtube.com/watch?v=ub0Z5_EwnIU&t=69s)

Decide which rooms visitors can enter. I chose Apartment 1203 on Level 12, plus the lift lobby, ground entrance and rooftop terrace. Each stop needs its own panorama.

~~~text
Help me create an interactive architectural property selector in five production phases.

The intended experience is:

- Start on a photorealistic aerial image.
- Click a residential floor.
- Play a smooth cinematic animation revealing a furnished axonometric cutaway.
- Retain the lower building and surrounding city context.
- Display clickable labelled room markers.
- Open interactive 360° panoramas of individual rooms.
- Include Apartments, Ground and Rooftop navigation.

STEP 1 — REQUEST REFERENCES

Before starting any production work, ask me to provide the following reference files:

- Aerial image of the building.
- Architectural floor plan.
- Reference video of the intended interactive experience, if available.
- Additional architectural drawings, if available.
- Interior design and material references, if available.
- Ground-floor and rooftop references, if available.

If files already exist in the project folder, list their filenames and ask me which ones to use.

STEP 2 — PROJECT QUESTIONNAIRE

Ask me the following questions in one concise message together with the reference request.

1. What is the project name and building type?
2. Where is the building located?
3. Which residential level should be interactive?
4. How many floors does the building have?
5. How many apartments are on the selected floor?
6. What is the overall building width or known drawing dimension?
7. What are the floor-to-floor and ceiling heights?
8. What interior materials and design style should be used?
9. What lighting conditions and time of day should be used?
10. Which rooms and apartments require 360° panoramas?
11. What should the ground-floor entrance look like?
12. What should the rooftop look like?
13. What animation duration should be used?
14. What rendering software and output resolution should be used?
15. Are there any additional requirements?

Allow me to respond with short bullet-point answers.

WAIT FOR MY REFERENCES AND ANSWERS BEFORE CONTINUING.

Do not assume project-specific dimensions, materials, apartment layouts or room selections.

STEP 3 — ARCHITECTURAL ANALYSIS

After receiving my references and answers, analyse the aerial image and architectural drawing.

Identify:

- Building geometry and proportions.
- Facade materials and architectural features.
- Residential floor positions.
- Ground floor and rooftop.
- Surrounding buildings, roads and landscaping.
- Camera position and perspective.
- Apartment boundaries.
- Internal walls, doors and windows.
- Room layouts and circulation.

Trace and scale the architectural plan using the supplied dimensions.

STEP 4 — 360° ROOM SCHEDULE

Prepare a numbered checklist of potential 360° viewpoints grouped by apartment.

Include my selected rooms and identify any uncertain room assignments.

Calculate the total number of panoramas and animations.

Determine suitable eye-height camera positions for each selected space.

STEP 5 — PRODUCTION DATA

Create:

- Build/project.md
- Build/plan.json
- Build/tour.json
- Build/checks/annotated-floor-plan.png
- Build/checks/selected-level.png
- Build/checks/room-schedule.csv

Show me the annotated plan, aerial floor selection, room schedule, camera positions and any assumptions requiring clarification.

Preserve all original reference files.

Complete Phase 01 and wait for my Phase 02 prompt.
~~~

## 02 · Build the model in Blender (02:08)

[Watch this step at 02:08](https://www.youtube.com/watch?v=ub0Z5_EwnIU&t=128s)

Check the rough renders before spending credits. In my first pass, the dining chairs went through the table and the roof terrace was missing its balustrades.

~~~text
PHASE 02 — BUILD THE BLENDER MODEL AND RENDER HIGGSFIELD REFERENCES

Read Build/project.md, Build/plan.json and Build/tour.json.

Use the confirmed aerial, plan and room selections.

Run Blender locally with a reusable Python script.

Save the editable scene as Build/model/master.blend and the rebuild script alongside it.

If Blender cannot run, supply the script and exact command, flag pending outputs and wait for the rendered files before moving on.

STEP 1 — BUILD THE TOWER AND SIMPLIFIED SURROUNDINGS

Model the silhouette, slabs, glazing, balconies, facade elements, podium and roof.

Use linked geometry for repeated storeys.

Separate the upper structure, featured floor, lower tower and surroundings into collections.

Match nearby street edges, pavement, trees, neighbouring building masses and skyline to the aerial.

Keep detail where the camera sees parallax or the cut reveals previously hidden surfaces.

STEP 2 — FURNISH THE SELECTED FLOOR

Follow the traced walls, doors, glazing, circulation core, kitchens, bathrooms and balcony boundaries.

Furnish the complete plan.

Give objects simple, readable materials, realistic lighting and the approved colour palette.

Model the selected entrance and roof viewpoints.

Keep one consistent scene for the cutaway and room views.

STEP 3 — MATCH THE CAMERA AND RENDER THE ROUGH STILLS

Match the aerial using the building silhouette, roof corners, facade bands and street intersections.

Save a comparison overlay.

Set the end camera to a high diagonal, axonometric-style view of the furnished floor.

Show the complete footprint, several lower storeys and surrounding city.

Keep the slab at its actual elevation.

Save clean aerial, mid-reveal and cutaway stills under Build/drafts/frames/ using the same aspect ratio as the supplied aerial.

Keep labels and check overlays separate.

STEP 4 — RENDER ONE ROUGH ANIMATION FOR HIGGSFIELD

Animate the matched camera through one continuous six-second move at 30 fps (180 frames unless the approved timing differs).

Ease toward the selected level, tilt down as a capped section progressively removes the upper floors, then settle on the furnished cutaway.

Keep the lower tower fixed, avoid slab flashes and preserve natural city parallax.

Hold the final pose briefly.

Render a quick motion proof, correct problems, then export the full textured draft at 720p or equivalent aspect-preserving resolution to:

Build/drafts/reveal.mp4

Export exact opening and closing frames from the same sequence.

Check both endpoints against the stills.

STEP 5 — RENDER THE SELECTED ROOM REFERENCES

Restore full walls, ceilings and glazing.

At each selected stop, place an eye-height camera clear of furniture.

Render a clean perspective still and a full 360° × 180° equirectangular draft using Blender Cycles.

Use 2048 × 1024 for draft spheres, then retain a 4096 × 2048 master for each approved stop.

Include Ground and Rooftop when selected.

Save files under:

- Build/drafts/rooms/
- Build/drafts/panos/

Organize the files by stop ID.

STEP 6 — PREPARE THE HANDOFF

Project the camera locations onto the cutaway and check visible pin positions.

Save normalized coordinates, camera headings, file paths and timing in Build/tour.json.

Provide:

- Contact sheet
- Pin overlay
- Animation preview
- File list showing which still, sphere and clip to use in Higgsfield

Verify that the files exist and open correctly.

Stop for review before Phase 03.
~~~

## 03 · Render the cutaway and 360° views (04:01)

[Watch this step at 04:01](https://www.youtube.com/watch?v=ub0Z5_EwnIU&t=241s)

I gave Nano Banana 3 two views of each room in Higgsfield. The Blender panorama fixes the layout and the perspective view guides the finishes. Test one room in the viewer before generating the rest.

~~~text
PHASE 03 — REFINE BLENDER STILLS AND 360° VIEWS IN HIGGSFIELD

Use the Phase 02 renders, confirmed aerial, plan and Build/tour.json.

Prepare individual copy-ready Higgsfield image prompts under Build/prompts/.

For each prompt specify:

- Exact references in upload order
- Purpose of each reference
- Aspect ratio
- Desired result
- Return filename
- Visual checks

I will generate the media in Higgsfield.

STEP 1 — FURNISHED CUTAWAY

Use the Blender closing frame first for geometry and composition, the aerial for materials, lighting and neighbourhood, and the plan for layout checks.

Write a project-specific photorealism prompt preserving camera framing, walls, furniture, floor elevation, lower tower, streets and skyline.

Keep the image clean of interface graphics.

Retain the supplied aerial for the opening.

Compare the returned cutaway with the draft and drawing.

Correct layout drift before using it as the final frame.

STEP 2 — ROOMS AND EXTERIOR STOPS

Prepare one prompt per selected stop, starting with a representative room.

Use the matching Blender sphere as the projection reference and the perspective still as the finish guide.

Preserve:

- Door and window positions
- Furniture
- Viewpoints
- Reflections
- Exterior outlook
- Architectural proportions

Request a seamless full 2:1 equirectangular sphere at 4096 × 2048 with correct poles.

Use the confirmed finishes and lighting consistently.

STEP 3 — VERIFY THE PANORAMAS

Test the first returned sphere in a local web viewer before the remaining batch.

Inspect the seam, ceiling, floor, horizon and geometry through a complete rotation.

If the chosen workflow cannot preserve spherical projection, retain the matching verified Blender master and identify the substitution.

Repeat checks on all returned media.

STEP 4 — PREPARE THE FINISHED ASSETS

Save accepted stills in Build/frames/ and spheres in Build/panos/.

Recheck the pins against the finished cutaway.

Update Build/tour.json with final paths, headings, normalized pin coordinates and source records.

Show me the comparison sheet and stop for Phase 04.
~~~

## 04 · Animate the reveal (04:59)

[Watch this step at 04:59](https://www.youtube.com/watch?v=ub0Z5_EwnIU&t=299s)

The Blender clip sets the camera move, the aerial sets the opening frame and the furnished cutaway sets the landing. If Claude hasn’t created Build/prompts/transition.txt yet, ask it to create that file as part of this step.

~~~text
PHASE 04 — FINISH THE CUTAWAY WITH SEEDANCE 2.6

Use Build/drafts/reveal.mp4 as the motion reference for the single final transition.

Finalize the Phase 03 prompt in Build/prompts/transition.txt using Higgsfield Seedance 2.6 in References mode.

Use the approved Nano Banana 3 cutaway as the target.

Match the source framing, select six seconds unless otherwise agreed and turn audio off.

Produce one transition in total.

REFERENCE FILES

List the source clip first, then the approved aerial, finished cutaway and any supported reference stills.

Specify:

- Exact files
- Upload order
- Target duration
- Aspect ratio
- Return path

Check which inputs the selected mode accepts.

If it cannot accept the draft clip, explain the limitation and ask before switching to endpoint-only guidance.

ANIMATION DIRECTION

Preserve the Blender camera path, section timing, building geometry and street positions throughout.

Improve materials, lighting, reflections, vegetation and atmosphere to match the approved stills.

Follow the draft's timing, using these beats for a six-second shot.

0–1.5 SECONDS — AERIAL APPROACH

Ease toward the selected storey from the aerial.

1.5–4.5 SECONDS — ARCHITECTURAL CUTAWAY

Glide closer and tilt down as the upper structure is cut away.

Keep the floor connected to the lower tower and preserve city parallax.

4.5–6 SECONDS — FINAL COMPOSITION

Settle on the exact furnished cutaway with several lower storeys visible.

Hold the final composition.

PRODUCTION REQUIREMENTS

Keep all labels and controls in the web app.

Save the prompt under Build/prompts/ and wait for my Higgsfield result in Build/clips/.

Compare the returned clip with the draft at the start, middle, section reveal and final hold.

Check for:

- Geometry drift
- Flicker
- Camera jumps
- Displaced landmarks
- Architectural inconsistencies

Give me a targeted correction prompt if needed.

Prepare one accepted silent browser-ready MP4.

Check both ends against the stationary app images.

Verify the transition into the interactive pins.

Record paths and timing in Build/tour.json.

Stop for Phase 05.
~~~

## 05 · Build the offline web app (06:09)

[Watch this step at 06:09](https://www.youtube.com/watch?v=ub0Z5_EwnIU&t=369s)

Try the balcony pin, turn back towards the living room and close the panorama. You should land on the same pin. Resize the browser and check that the pin still sits on the balcony.

~~~text
PHASE 05 — BUILD AND VERIFY THE OFFLINE SELECTOR

Load the approved local assets from Build/tour.json, including any verified Blender panorama masters retained after Higgsfield review.

Use the same image bounds and responsive transform for the aerial, six-second clip, final contextual cutaway still and registered overlays.

Keep the lower facade and surrounding city visible on desktop and mobile.

After playback, enable labels only for selected 360° stops.

Leave unselected rooms visible in the furnished floor.

Skip or playback failure opens the contextual final still immediately.

STEP 1 — BUILD THE APPLICATION

Build a responsive local web app in Build/app/ with HTML, CSS, JavaScript, a locally bundled spherical viewer and the final Build/tour.json assets.

Use a visual style drawn from this project's aerial.

Keep the architecture prominent and controls legible.

STEP 2 — AERIAL SCREEN AND NAVIGATION

Open on the supplied aerial.

Keep Apartments and the selected Ground and Rooftop destinations available in a compact view selector.

In Apartments, highlight the chosen storey on hover or keyboard focus.

Support click, tap and a labelled alternative button.

Play the registered reveal with Skip, reduced motion and failure handling.

Cancel stale transitions when visitors switch destinations.

STEP 3 — INTERACTIVE CUTAWAY

Show the complete axonometric floor with labelled room pins and a compact room chooser grouped by apartment.

Apply the same scale, offset and zoom to images and their hotspots.

Prevent collisions between labels on smaller screens.

STEP 4 — INTERACTIVE 360° ROOM VIEWER

Selecting a pin opens a large interactive panorama panel over the dimmed floor.

Display the room and apartment names.

Support:

- Mouse dragging
- Touch navigation
- Keyboard controls
- Zoom
- Fullscreen
- Direct room switching

Close or Escape restores the same cutaway framing, active pin and keyboard focus.

STEP 5 — GROUND AND ROOFTOP

Ground opens the entrance panorama.

Rooftop opens the roof panorama.

Returning to Apartments restores the selected floor or initial aerial.

Provide a route back to the aerial.

STEP 6 — PERFORMANCE AND NAVIGATION

Preserve navigation history, use visible focus indicators and accessible touch targets.

Load spheres on demand.

Keep the previous scene visible during loading.

Handle errors with retry and ignore stale requests.

STEP 7 — TESTING AND DELIVERY

Test the extracted app offline on desktop and phone layouts.

Exercise all destinations, every pin, full spherical viewing, rapid switching, failed assets, resizing, back navigation and reduced motion.

Confirm that all media and dependencies are local.

Fix and retest failures.

Package the app with:

- Local launcher
- Editable sources
- Asset credits
- Concept assumptions
- Test report

Provide paths, launch instructions and outstanding issues.

This is the final production phase.
~~~

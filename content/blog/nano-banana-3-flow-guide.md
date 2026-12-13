---
title: Nano Banana 3 in Google Flow — click-to-edit, floor plans and layers
slug: nano-banana-3-flow-guide
cat: visualisation
summary: Auto-segmented images you edit by clicking, objects extracted and moved, style presets for night shots and new views, and three Flow tools — Blueprint Editor, Image Extract and SVG Editor — that turn a single image into plans, 3D layouts and editable layers.
video: 3rR3qt7I0pw
published: 2026-12-13
duration: 9:42
views: 2.1K
tools: Nano Banana 3, Google Flow, Gemini
reading: 7 min
hero: step-06.jpg
tags: Nano Banana, Google Flow, Image editing, Interiors
---

Nano Banana 3 is not just a sharper image model. The real change is **how you
edit**: the image arrives already segmented, so you click a facade, a sofa or a
tree and change only that. Around the model there is a set of tools that go from
2D into 3D — floor plans and spatial layouts read from a single photo, and images
split into editable layers.

This is a run through the parts that matter on architecture work.

## Where to use it

Nano Banana 3 is available in the **Gemini app**, **AI Studio** and **Google
Flow**. Everything here is in Flow, Google's creative AI canvas. The Gemini app
works too, but Flow puts all the tools in one place.

Once you have a Flow account you get the usual chat and image generation box at
the bottom, with Nano Banana 3 selected. Consistency between images is much better
than in earlier versions. The editing is where it really pays off, though.

## 1. Click to edit — the image is already segmented

Drop any image onto the canvas and open it. The AI **segments it automatically**.
Hover over an element and you get its name and a box around it.

In practice that means you can click the facade and ask for a change to *that
area only*:

> Change the facade to aluminium panels.

@fig step-01.jpg | 1:30 | The building segment selected and the edit queued. Nothing outside the segment is regenerated.

The rest of the image is left alone, so the quality holds. From the same
selection you can also:

- **Pick a colour** directly for a segmented area.
- **Remove** cars, trees or any other segment with the delete option.
- **Stack changes** — queue several edits, then apply them all at once.

There is a full history along the side, so you can step back to any earlier
version and branch from it.

## 2. Interiors — delete, extract, move

Flow segments furniture and objects in an interior just as well. Click several
items, queue the removals, and apply them in one go.

@fig step-02.jpg | 2:27 | Book, mug, terrarium and pillow queued for removal. Four changes, one apply.

The edges stay clean because only those segments are edited.

**Extract** isolates a single object. On the sofa it did more than cut it out: it
**regenerated the hidden parts** — the edges you could not see in the original —
and put it on a transparent background, ready to download.

@fig step-03.jpg | 2:48 | The sofa extracted on a transparent background, with the parts that were hidden behind other furniture filled in.

You can also **drag a segmented object to a new position** and re-render. The
coffee table moved and kept its form and colour. This is useful for trying
furniture layouts, or moving objects and people around in an interior.

@fig step-04.jpg | 3:11 | The coffee table dragged to a new spot and re-rendered. Same table, new place.

## 3. Style presets for time of day and new views

Image quality and consistency across views are much better. Drop a building
image into the chat, press the small **+** button and open **Styles**. There are
a lot of presets, and several are directly useful for architecture.

With a preset selected the prompt can stay short:

> Change the building to nighttime.

> Create a bird's eye view of this building.

The night shot is a big step up from earlier versions. The bird's eye view is the
impressive one: from **a single image** it worked out the roof materials and kept
the three-cylinder form convincingly in plan.

@fig step-05.jpg | 4:23 | Bird's eye and night views generated from one street-level image, using the view and time-of-day presets.

A **low angle** preset gives a dramatic view from the pavement. You might not put
it in a presentation, but the textures and depth of field are excellent.

## 4. Blueprint Editor — a floor plan and 3D scene from one photo

In Flow, go to **Tools → Templates**. There are several custom tools, and three
are especially useful for architecture. The first is the **Blueprint Editor**,
where Nano Banana moves from 2D into 3D reconstruction and floor plan recognition.

Drop in a photo of an interior. Start with smaller rooms. It takes about two
minutes to analyse the scene and estimate the space, its dimensions and the
furniture in it. Then you get an **interactive 2D plan**.

@fig step-06.jpg | 5:39 | One living-room photo turned into a dimensioned plan, with a layer for every piece of furniture and its estimated size.

- Hover over an object in the plan and it is **highlighted in the photo** it was
  read from.
- It also builds a **full 3D scene**. Select any object to rotate, delete or
  duplicate it, or insert new ones.
- Change the view and **render the redesigned room** as a new image of that
  layout.

The spatial understanding is the surprise. The side panel lists every piece of
furniture with an **estimated real-world size**. It also works on larger spaces:
an open-plan office came back with desks, monitors and meeting rooms arrayed
convincingly.

@fig step-07.jpg | 6:37 | An open-plan office read from a photo. Desk clusters, meeting rooms and furniture list ready to rearrange.

For interior design, renovation options or staging, you can test layouts, render
each option and present it with its furniture list. Plenty of startups sell
exactly this, and this tool will be a strong competitor.

## 5. Image Extract — automatic depth layers

The **Image Extract** tool splits an image into 3D layers. Upload an image and,
**without any prompt**, it builds a depth diagram of the main layers. Drag the
slider to explode them apart.

@fig step-08.jpg | 7:05 | The image exploded into depth layers automatically. Each layer is listed top left.

Toggle through the layers and the separation is very accurate, even where trees
and vegetation overlap. That is the hard case, and it **beats Photoshop's AI
selection**.

Each layer can then be edited on its own:

> Change the green areas to more vibrant flowers.

> Replace them with smaller shrubs and trees.

> Change the facade to ceramic tiles.

@fig step-09.jpg | 8:01 | A facade layer edited on its own. The planting and background layers are untouched.

Only the targeted layer changes and the others stay intact. The layers can be
exported and taken into other software.

## 6. SVG Editor — drawings into editable layers

The last tool, the **SVG Editor**, is especially good at turning **drawings and
diagrams** into editable layers. The test was a detailed isometric pen drawing
with a complex facade and a lot of trees.

About a minute later, **people, trees, building and plinth** came back as separate
layers, all from one JPEG.

@fig step-10.jpg | 8:47 | One pen-drawn isometric split into people, trees, building and plinth layers.

Toggle the layers, change their opacity, or isolate one and edit it directly. On
the building layer:

> Remove all the trees.

@fig step-11.jpg | 9:07 | Vegetation removed from a dense line drawing, cleanly. Most image models struggle with this.

It also converts text in images into editable text.

## What to take from it

The pattern is: **segment first, then edit only the segment.** Whether you click
an area, extract an object, explode layers or split a drawing, you are telling the
model what to leave alone, and that is why the quality holds.

The step from 2D into 3D, with plans, real sizes and layouts from a single photo,
is the bigger story. As always, treat the dimensions as estimates to check, not a
survey. As a fast way to test and present options, it is a big leap.

---
title: Blender holds the camera, Runway does the look
slug: blender-runway-animation
cat: visualisation
summary: A bare museum shell, furnished and landscaped by Claude through the Blender MCP, with the camera paths blocked out in the file itself — then restyled as video-to-video in Runway, so the geometry and the movement stay exactly where you put them.
video: GFcgerXVnvU
published: 2026-12-03
duration: 8:09
views: 800
tools: Blender, Claude, Runway
reading: 7 min
hero: step-01.jpg
tags: Blender, Runway, MCP, Animation
---

Most AI 3D demos start from nothing — a sketch, a room list, a prompt. The more
useful case is the one you actually have on your desk: **a design that already
exists**, under-detailed, and a client who wants to see it moving.

So this run starts with a bare art museum shell in Blender. No furniture, no
landscape, no materials. Claude fills it in through the Blender MCP, blocks out
the camera moves as real animations in the file, and Runway does the final look
as video-to-video.

The division of labour is the whole point. **Blender holds the geometry and the
exact camera path. The AI only restyles.** That is what stops a flythrough from
drifting off your building.

## What this fixes

Text-to-video for architecture fails on the same thing every time: it invents
the camera. You get a beautiful eight-second shot of a building that is nearly
yours, moving in a way you did not ask for, and no way to iterate on it other
than rolling again.

Driving the move from a real animation in your own model removes that entirely.
The path is yours. The styling is the only thing being generated.

## What you need

- **Blender**, with the MCP add-on from `blender.org` and its connector.
- **Claude Desktop** — or Cursor, or Codex; the setup is near enough identical.
- A **Runway** account, added to Claude as a custom connector.
- A model. Anything you can get into Blender as OBJ or FBX will do.

## 1. Connect Blender, and check it

There are two halves to the install. The add-on goes into Blender — drag and
drop it in, click OK. Then the connector goes into Claude: settings, extensions,
browse extensions, search for Blender, install. A full restart is often needed
before Claude can see it.

@fig /assets/img/mcp/mcp-blender.svg | 0:47 | The two halves. The add-on runs inside Blender, the connector runs beside Claude, and nothing works until both are live. The full install is written up in the Blender MCP setup guide under Resources.

The step-by-step version of this install lives in the
[Blender MCP setup guide](../resources/guides/mcp-blender.html).

Blender has to be open with the server running. Ask Claude to list its MCP
servers before you do anything else — if Blender is not in that list, everything
after this is going to fail slowly and expensively.

One cost note: for bulk work you can skip MCP altogether and ask Claude to drive
Blender through its Python API instead. Cheaper in tokens, blinder in practice.
MCP earns its cost on the steps where the model needs to *see* the scene.

## 2. Let it furnish the model

The museum here was modelled in Rhino and imported as an OBJ. You could do that
leg over the Rhino MCP as well, but for a one-off import it is not worth the
tokens — chained pipelines are where that pays off.

The first prompt is plain: add artwork and furniture to the interior, and
appropriate landscaping and planting to the exterior. For more control, drop in
reference images of the furniture or the landscape you want. The sharper trick is
to **screenshot the viewport, scribble paths and zones over it, and feed that
back** as the layout guide.

It populates the spaces — benches, reception desks, gallery plinths, trees,
seating around the entrance — then cleans the geometry, names the objects and
leaves you a sensible outliner. Because it is running over MCP you watch it
happen in the viewport, so you can interrupt and redirect mid-task rather than
reviewing a finished mess.

Keep the standard low on purpose. **These props are stand-ins.** The trees do not
need leaves and the chairs do not need profiles — they exist to give the video
model something to hold onto.

## 3. Block the cameras in Blender, not in the prompt

This is the step that makes the rest work. In the same file, ask for camera
sequences set up as animation guides: one for the exterior approach, one from
the threshold through to the atrium, a third through the gallery later.

Be specific about the three things that matter — **duration, eye height and
movement**. Ten seconds, 1.6 m, slow push. Cameras and splines appear in the
file, and Claude writes back the narrative of each shot, its height and its
framing, so you can edit them rather than re-prompt them.

Then render the guides out to a folder. Low samples, fast, ugly. They are not
films; they are timing and movement. Nobody but the video model will see them.

## 4. Add Runway as a custom connector

Claude cannot generate video itself, so the generator gets bolted on. Copy the
connector link from the Runway documentation, then in Claude: connectors, browse
connectors, **add custom connector**, name it, paste the link, approve the
permissions and sign in to Runway.

> **25% off any Runway plan** with the code `UrbanDecoders25` at checkout.

@fig step-01.jpg | 4:31 | Any third-party image or video generator goes in the same way. Once it is listed, Claude can send media out and pull results back without you touching a download folder.

## 5. Reference frame first, then video to video

Generate a still before you generate anything moving. Paste in the style you
want for the first frame and have Runway's image model render it from your
view. Check it the way you would check a render: has it held the geometry? If
the materials are wrong, say so and regenerate — this is the cheap loop.

Once the frame is right, in the same chat, send **the Blender animation and that
reference render** to Runway for video-to-video. Seedance 2.5 was used here;
Kling 4 is just as good at it.

What comes back follows your path exactly, in the style of your frame — same
cameras, same movement, consistent materials and atmosphere. Claude returns
frame-by-frame comparisons so you can check the drift yourself. A few minutes per
clip, and no manual uploading or downloading at any point.

## 6. Make it a skill once it works

Once you have run it end to end, stop re-explaining it. Ask Claude to package
the workflow into a **skill**: take a raw Blender animation, generate a styled
reference render, hold for approval, then send the raw footage and the approved
render to Runway.

Skills install from settings, and run from a forward slash and the keyword — so
the second project is `/blender-animation` and three sentences of brief. The
version of this one we use in the studio is a free download —
[Blender Runway Restyle](../resources/skills/blender-runway-restyle.html), MIT
licensed, with the geometry checks built in — and there are more on the
[resources page](../resources/). It is worth asking Claude to retune one to your
own templates and house style.

With the skill in place, the rest of the museum was three more ten-second
sequences — entrance, welcome hall, gallery — from one prompt.

## Where it falls over

- **The guide render still has to be right.** Ugly is fine; wrong framing is not.
  The video model fixes the look, never the move.
- **Props matter more than you think.** An empty gallery gives the restyle
  nothing to anchor to, and it will invent something.
- **Styles drift between clips.** Reuse the same reference frame across a
  sequence, or the atmosphere shifts shot to shot.
- **It is a generator, not a renderer.** Expect material surprises on close
  detail, and do not promise a client frame-accurate joinery.

## The honest takeaway

This is the first AI video workflow that survives contact with a real project,
and the reason is unglamorous: the camera never leaves Blender. You are not
asking a model to imagine your building — you are handing it your building, your
move and your reference, and asking only for the finish.

That is a scope a design team can actually review.

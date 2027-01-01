---
title: How I built a walkable Guggenheim with Codex, Blender and Unreal Engine
slug: guggenheim-unreal-engine
cat: visualisation
summary: Follow the route from Central Park to the top of the Guggenheim’s spiral. I used two curves to build the ramp and three return walks to test it.
tools: Codex, Blender & Unreal Engine
hero: hero.jpg
tags: Unreal Engine, Blender, Codex, Architecture
reading: 6 min
video: Skpnxv6ezSk
duration: 08:18
published: 2027-01-01
---

Follow the route from Central Park to the top of the Guggenheim’s spiral. I used two curves to build the ramp and three return walks to test it.

[Watch on YouTube](https://www.youtube.com/watch?v=Skpnxv6ezSk)

[Get the free PDF](../../resources/downloads/walking-the-guggenheim.pdf)

The easiest mistake to make on the Guggenheim is to draw a beautiful spiral of constant width. Look up from the rotunda and you can see what that misses. The opening above you shrinks as the outside of the building grows. Both edges of the floor move.

I gave Codex a brief and photographs of Frank Lloyd Wright’s museum in New York. It generated the geometry in Blender and brought it into Unreal Engine through Unreal MCP. My job was to decide what a visitor should be able to do and how to test it. I split the work into eight phases and asked Codex to wait for approval at the end of each one.

## 01 · Draw a route before opening Blender

[Watch this step at 01:17](https://www.youtube.com/watch?v=Skpnxv6ezSk&t=77s)

I started with a visitor in Central Park. They need to cross Fifth Avenue, find the canopy, enter the rotunda, climb the ramp and come back down to leave by the shop. That gave me a way to decide which parts of New York to build. If you already have a project model, try drawing the equivalent journey on your site plan. Include the approach from outside the site boundary.

I asked Codex to record the source and page for each dimension. A visitor map can tell you where a door is. How high is the sill? A blank in the register tells me where to look for a detail drawing. If I use an estimate to keep working, I want to be able to find it again.

![The route crosses Fifth Avenue before turning under the canopy. The return leg matters just as much as the arrival.](../../assets/img/blog/guggenheim-unreal-engine/route.jpg)

## 02 · Walk one corner at 1.65 metres

[Watch this step at 02:14](https://www.youtube.com/watch?v=Skpnxv6ezSk&t=134s)

Before asking Codex to build the full museum, I wanted to know whether I could change something in Blender and see the result in Unreal. I used a blockout, a rough model with just enough floor, wall and opening to walk through.

Set the camera to a familiar eye height. I used 1.65 m. Take a corner at walking speed, adjust an opening in Blender and bring the scene back into Unreal. If the opening looks wrong, you now have just one room to investigate.

![At walking height, you can judge the clearance between the gallery wall and the parapet.](../../assets/img/blog/guggenheim-unreal-engine/blockout.jpg)

## 03 · Use the entrance as the origin for 125 buildings

[Watch this step at 02:45](https://www.youtube.com/watch?v=Skpnxv6ezSk&t=165s)

Codex converted New York building footprints to local distances in metres from the museum entrance. The park, kerbs and buildings could then share one reference point. Raising each footprint to its recorded roof height gave me 125 surrounding buildings.

At this scale I care about what frames the view. Stand at the crossing. Which façades fill your peripheral vision? Which buildings disappear behind the first row? That view tells you where more modelling time will make a difference.

![The massing along Fifth Avenue frames the museum and the approach from the park.](../../assets/img/blog/guggenheim-unreal-engine/context.jpg)

## 04 · Why a single spiral gives the wrong floor

[Watch this step at 03:15](https://www.youtube.com/watch?v=Skpnxv6ezSk&t=195s)

A constant-width strip would have been easy to wind around the atrium. The section drawings gave me a reason to do something else. At the two stations shown in the video, the inner radius goes from 32 ft to 25 ft while the outer radius grows from 48 ft to 57 ft. Subtract the inner radius from the outer one and the radial width goes from 16 ft to 32 ft. The gallery doubles in width between those samples.

I asked Codex to write a Python script for Blender that calculates points on two curves at each angle. Join each pair to the next pair and you have a patch of floor. The same points set out the underside and the parapet. Now I can change one radius, rebuild the ramp and inspect all three surfaces together.

![At the two sample stations the inner edge moves inwards by 7 ft and the outer edge moves outwards by 9 ft.](../../assets/img/blog/guggenheim-unreal-engine/geometry.jpg)

## 05 · Run six passes over the same ramp

[Watch this step at 04:08](https://www.youtube.com/watch?v=Skpnxv6ezSk&t=248s)

Unreal uses simplified surfaces to decide where you can walk. A smooth floor can hide a tiny lip in that invisible geometry. Step down over it and you may barely notice. Come back uphill and the same lip can stop you.

I asked Codex to automate three return trips, one beside the inner parapet, one along the centre and one near the gallery wall. At each sample the test looked for ground underfoot and sent eight short rays around the camera to check clearance. All 7,316 ground checks passed on those routes. The count tells me where the test found a floor. I still need to take the controls and try a different line through a tight turn.

![Three lines up and the same three down. The ground checks cover those paths through the model.](../../assets/img/blog/guggenheim-unreal-engine/collision.jpg)

## 06 · Keep the camera still while the trees change

[Watch this step at 04:59](https://www.youtube.com/watch?v=Skpnxv6ezSk&t=299s)

I asked for the same Fifth Avenue view before and after the planting pass. With the camera fixed, I could see straight away whether a trunk hid the entrance. The model contains 529 trees. City records supplied 352 positions and we estimated the other 177 in the park.

For the neighbouring apartment windows, movement was more revealing. Codex used street photographs to set out the openings and recessed the glass. Walk past a window and watch the shadow change along the side of the opening. That narrow strip of shadow is what you gain by modelling the depth.

![The same camera position makes it easier to judge how much of the approach the planting obscures.](../../assets/img/blog/guggenheim-unreal-engine/street-detail.jpg)

## 07 · Give each visitor a height as well as a position

[Watch this step at 06:05](https://www.youtube.com/watch?v=Skpnxv6ezSk&t=365s)

Look across the rotunda at two visitors on successive turns. In plan they could occupy the same spot. Each visitor follows a 3D path so that Unreal can calculate their height from the distance travelled. Of the twelve visitors on the spiral, four keep moving. Watch one of the others pause and turn towards a work of art.

I also wanted to skip the climb when checking the upper galleries. I asked Codex to build a guide in C++ with saved viewpoints and a walking speed control. From Fifth Avenue, drag the time slider and follow the shadow across the façade. You can compare the light without having to line up the camera again.

![The guide lets you return to a saved position and change the time of day without moving the camera.](../../assets/img/blog/guggenheim-unreal-engine/interaction.jpg)

## 08 · Test the Windows build from the park

[Watch this step at 07:12](https://www.youtube.com/watch?v=Skpnxv6ezSk&t=432s)

I asked Codex to package the walkthrough as a Windows game so I could close the Unreal editor and launch it independently. My target was 60 frames per second. That gives each frame about 16.7 milliseconds. I’d mark the part of the walk where a pause is easiest to feel and repeat it from the same viewpoint.

![The entrance from Fifth Avenue. Start outside so the test includes the street, the threshold and the gallery.](../../assets/img/blog/guggenheim-unreal-engine/windows-build.jpg)

If you’re trying this on your own design, start with the most awkward corner on the route. Save the view, walk it both ways and change one thing. Can you still get through when you approach from the other side?

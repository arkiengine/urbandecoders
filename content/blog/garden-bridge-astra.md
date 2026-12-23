---
title: How I rebuilt London’s Garden Bridge with Astra 6.3 and Blender
slug: garden-bridge-astra
cat: modelling
summary: What would it feel like to walk through a garden above the Thames? I reconstructed Heatherwick Studio’s unbuilt bridge, from the two river piers to the paths between 270 trees.
video: T-o5wo4bBII
published: 2026-12-23
tools: Astra 6.3, Blender, Runway
reading: 5 min
hero: somerset-runway.jpg
tags: Astra 6.3, Blender, London, Garden Bridge, Heatherwick, LiDAR, Python, Runway, OpenStreetMap, AI
---

In one version of my construction film, people were already walking on the bridge. There was one problem. The two halves of the deck were still apart.

I went back to the same frame in Blender. The gap was there. The people weren’t. They’d turned up in the Runway pass, along with the much more convincing reflections on the Thames. That’s why I’ve put the two versions side by side here. As you move the slider, follow the line of the bridge first, then look at what happens to the skyline.

## What could I trust in the drawings?

[Heatherwick Studio’s Garden Bridge](https://heatherwick.com/project/garden-bridge/), designed with Arup and Dan Pearson Studio, would have taken you from the South Bank to Temple. The [366-metre crossing](https://www.london.gov.uk/press-releases/mayoral/garden-bridge-approved-by-mayors-office) was [cancelled in 2017](https://www.london.gov.uk/sites/default/files/report_of_the_garden_bridge_working_group.pdf). There’s no finished bridge to visit with a camera or a tape measure.

I picked the May 2014 proposal as my starting point. Before asking Astra 6.3 to draw anything, I asked it to collect the published drawings, compare the dimensions and flag disagreements. The overall length was fairly straightforward. The changing shape of the piers and the structure of the side spans left more room for interpretation.

I kept a list of those gaps alongside the model. It’s easy to forget that you estimated a dimension once you’ve seen it drawn to three decimal places in Blender.

## Start with the two riverbanks

For a bridge, the first thing I want to check is where I’ll put my feet when I step off it. A convincing aerial view can hide quite a drop between a deck and a pavement.

I used four OpenStreetMap extracts to lay out the surrounding streets, paths and building footprints. Then I used Environment Agency LiDAR to estimate the height of each building. The ground model gave me the level of the site. Subtracting that from the surface model gave me a height above ground for the roof.

@fig london.jpg | - | The London context in Blender. The 1,135 estimates include individual building parts, so a stepped roof can contribute more than one height.

That gave me enough of London to check the approaches and frame the views. I could also see which buildings would come into shot as the camera turned towards Temple.

## Build a deck that can change

I connected Astra to Blender through MCP and used Python to generate the piles, pile caps and two fluted piers. The tricky bit was where the ribs fan out beneath the garden. The deck widens over each pier, then narrows again as you head out over the river.

I used a centreline with a series of sections along it. Each section could vary in width, depth and profile. One file held the main dimensions, so I could ask a useful design question. **What happens if I widen the deck by half a metre over the northern pier?** The script could regenerate the adjacent panels, balustrades and planting areas together.

@fig ribs.jpg | - | Looking up at the transition from pier to deck. The finished bridge model had 737 editable objects, including 143 structural ribs.

Before changing a rib to match a published image, I checked the lens and the camera position. Move a camera closer and the nearest part of the pier starts to look wider. It’s remarkably easy to spend an afternoon fixing the wrong thing.

I asked Astra to rank the ten largest discrepancies, work on the five that mattered most, then render the same views again. Keeping the camera fixed made it much easier to judge each revision.

## Where do 270 trees go?

The planting changed how I understood the structure. The deepest soil was over the piers. That’s where I could put the tallest trees, some reaching 15 metres in the model. Towards the entrances, the planting had to come down in scale.

I generated the trunks, branches, foliage and flowers in Blender with Python. Across six planting zones, each tree needed enough soil, room for its crown and clearance for people walking past. I varied the spread, height and rotation, then filled in the lower planting with more than 34,000 plants and clumps.

@fig garden.jpg | - | An AI-enhanced frame from the flyover. The path divides around a planted bed, opening up different views of the river on either side.

My favourite view is down among the trees. For a few seconds the canopy fills the frame. Then a gap opens up and you get the whole width of the Thames back. That’s the part of the proposal I found hardest to understand from the plan.

## Make the construction sequence explain itself

I broke the reconstruction into eight modelling and animation phases. Within that workflow, the construction film had its own nine stages. I gave Astra one rule for the animation. **Every element had to wait for whatever supported it.**

That meant starting below the water, bringing in the pile caps and piers, then working out from the supports towards the central span. This is my interpretation of a possible build sequence. The film shows how the parts fit together, with the engineering of temporary works outside the scope of the model.

@fig sequence.jpg | - | Fifteen seconds into the construction shot. Blender is on the left and Runway on the right. Both show the open span between the piers.

One Python script coordinated the parts and the camera. The shot starts just above the water, rises as the bridge goes together, swings round to the South Bank and follows the garden towards Temple. At 30 frames a second, that minute of flight meant checking a path through 1,800 frames.

## What I’d keep for the next project

The 4K Cycles render took all night. For the next pass I’d check the full sequence at low resolution first, especially the frame before each new piece arrives. That’s where a floating panel or an early pedestrian is easiest to spot.

For a masterplan I’d use the same test. Pick one walk through the scheme, save a few fixed views and run each design option past those cameras. If moving a block opens up a view of the river, I want to be able to trace that change back to the model.

**[Watch the full Garden Bridge film on YouTube](https://www.youtube.com/watch?v=T-o5wo4bBII)** to see the research, the Blender build and the enhanced animation together.

Michal Gryko · Urban Decoders

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Contains Environment Agency LiDAR data licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).

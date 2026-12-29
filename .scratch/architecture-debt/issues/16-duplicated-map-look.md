# 16: The look of the maps is written twice

**Status:** needs-triage

`src/features/LoadMap` (the main map) and `src/pages/CollectionPage/components/PlacesMap` (the map of a Collection) repeat the colour of the markers, the names beside them, the zoom limits and the path of the map style. A change of look has to be made in both.

Past the blast radius of ticket 13 of Collections: sharing them moves code from a feature to `shared/`, and the main map had to stay as it is.

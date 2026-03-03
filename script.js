/*--------------------------------------------------------------------
GGR472 LAB 3: Adding Styling and Interactivity to Web Maps
Author: Isabella
Date: March 2026
Data Sources:
  - Buildings: Lab 1 custom dataset (GeoJSON)
  - Neighbourhoods: City of Toronto Open Data (GeoJSON)
--------------------------------------------------------------------*/

/*--------------------------------------------------------------------
SECTION 1: MAP INITIALIZATION
--------------------------------------------------------------------*/

/*
Set the Mapbox access token. This authenticates requests to the 
Mapbox API. Found at: https://account.mapbox.com/access-tokens/
*/
mapboxgl.accessToken = 'pk.eyJ1IjoiaXNhYmVsbGFhYWFhIiwiYSI6ImNta2RuMDZkaDBjcXAzZW9vaDdmenhibHgifQ.ko0pM0sKSbER2JVQny_7gg';

/*
Create the Mapbox map instance.
'container' links to <div id="map"> in index.html.
'style' loads your custom basemap from Mapbox Studio.
'center' uses [longitude, latitude] format — note the order!
*/
const map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/isabellaaaaa/cmlcw8zgo002n01rzcpzya0cr',
    center: [-79.3995, 43.6644],
    zoom: 13,
    minZoom: 10
});

/*--------------------------------------------------------------------
SECTION 2: MAP CONTROLS
Standard Mapbox UI controls added to the map interface.
--------------------------------------------------------------------*/

/*
NavigationControl adds zoom (+/-) buttons and a north arrow compass.
Positioned in the top-right corner so it doesn't overlap the control panel.
*/
map.addControl(new mapboxgl.NavigationControl(), 'top-right');

/*
ScaleControl displays a distance scale bar at the bottom-right.
Helps users understand real-world distances on the map.
*/
map.addControl(new mapboxgl.ScaleControl(), 'bottom-right');

/*--------------------------------------------------------------------
SECTION 3: DATA LAYERS
All sources and layers MUST be added inside map.on('load').
Think of this like waiting for a stage to be fully set up before
placing actors on it — adding data before the style loads causes errors.
--------------------------------------------------------------------*/

map.on('load', () => {
    console.log('Map loaded successfully');

    /*------------------------------------------------------------------
    NEIGHBOURHOOD LAYER
    Polygon fill layer showing Toronto neighbourhood boundaries.
    Uses feature state to change opacity on hover (fixes Lab 2 bug).
    ------------------------------------------------------------------*/

    /*
    addSource registers the raw GeoJSON data with Mapbox.
    'generateId: true' automatically assigns a unique ID to each feature,
    which is required for the feature state hover effect to work.
    */
    map.addSource('toronto-neighbourhoods', {
        type: 'geojson',
        data: './data/Toronto-Neighbourhoods.geojson',
        generateId: true
    });

    map.addLayer({
        'id': 'neighbourhoods-fill',
        'type': 'fill',
        'source': 'toronto-neighbourhoods',
        'paint': {
            'fill-color': '#95A5A6',
            /*
            FEATURE STATE OPACITY: This 'case' expression reads the hover
            state set by setFeatureState() in Section 5.
            When hover = true: opacity 0.5. Default: opacity 0.15.
            This is the correct pattern — defining it here in addLayer
            fixes the bug noted in Lab 2 feedback.
            */
            'fill-opacity': [
                'case',
                ['boolean', ['feature-state', 'hover'], false],
                0.5,
                0.15
            ]
        }
    });

    /*
    Line layer for clear neighbourhood boundary outlines.
    Uses zoom-based interpolation to scale line width.
    */
    map.addLayer({
        'id': 'neighbourhoods-outline',
        'type': 'line',
        'source': 'toronto-neighbourhoods',
        'paint': {
            'line-color': '#2C3E50',
            'line-width': [
                'interpolate', ['linear'], ['zoom'],
                10, 0.5,
                15, 2
            ]
        }
    });

    /*------------------------------------------------------------------
    BUILDINGS LAYER (CLASSIFIED)
    Satisfies: "A layer with data/symbology classified in some way"
    ------------------------------------------------------------------*/

    map.addSource('campus-buildings', {
        type: 'geojson',
        data: './data/(lab 1) mydata.geojson'
    });

    map.addLayer({
        'id': 'buildings-circles',
        'type': 'circle',
        'source': 'campus-buildings',
        'paint': {
            /*
            DATA-DRIVEN COLOUR CLASSIFICATION: 'match' expression reads
            the 'type' property of each feature and assigns a colour.
            Each building type gets a distinct colour — this is the
            classification that satisfies the lab requirement.
            */
            'circle-color': [
                'match',
                ['get', 'type'],
                'Library', '#E74C3C',
                'Classroom', '#3498DB',
                'Engineering', '#F39C12',
                '#95A5A6'
            ],
            /*
            ZOOM-RESPONSIVE SIZE: 'interpolate' smoothly scales circle
            radius between zoom levels. This satisfies: "a method that
            changes visualization based on an event" (the zoom event).
            At zoom 10: radius 5px. At zoom 15: radius 18px.
            */
            'circle-radius': [
                'interpolate', ['linear'], ['zoom'],
                10, 5,
                15, 18
            ],
            'circle-opacity': 0.9,
            'circle-stroke-width': 2,
            'circle-stroke-color': '#FFFFFF'
        }
    });

    /*
    Symbol layer for building name labels.
    'text-field' reads the 'name' property from each GeoJSON feature.
    */
    map.addLayer({
        'id': 'buildings-labels',
        'type': 'symbol',
        'source': 'campus-buildings',
        'layout': {
            'text-field': ['get', 'name'],
            'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
            'text-size': 13,
            'text-offset': [0, 1.8],
            'text-anchor': 'top'
        },
        'paint': {
            'text-color': '#2C3E50',
            'text-halo-color': '#FFFFFF',
            'text-halo-width': 2
        }
    });

    /*
    Call all interactivity functions after layers are added.
    These functions are defined below and rely on the layers
    existing before they can attach event listeners to them.
    */
    addPopups();
    addHoverEffect();
    addLegend();
    addEventListeners();
});

/*--------------------------------------------------------------------
SECTION 4: POP-UP WINDOWS
Satisfies: "Pop-up windows that appear on a mouse click"
Applied only to the top layer (buildings), per professor's feedback.
--------------------------------------------------------------------*/

function addPopups() {
    /*
    Listen for click events on the buildings-circles layer only.
    'e.features[0]' gets the first feature at the clicked point.
    'e.features[0].properties' accesses all GeoJSON attribute data.
    */
    map.on('click', 'buildings-circles', (e) => {
        const props = e.features[0].properties;

        /*
        Template literal builds the HTML content for the popup.
        ${props.name} and ${props.type} inject data from the GeoJSON
        properties directly into the popup display.
        */
        const popupContent = `
            <div style="font-family: Arial; padding: 4px;">
                <strong style="font-size: 14px;">${props.name}</strong><br>
                <span style="color: #666;">Type: ${props.type}</span>
            </div>
        `;

        new mapboxgl.Popup()
            .setLngLat(e.lngLat)
            .setHTML(popupContent)
            .addTo(map);
    });

    /*
    Change cursor to a pointer when hovering over a building.
    This gives the user a visual cue that the feature is clickable.
    */
    map.on('mouseenter', 'buildings-circles', () => {
        map.getCanvas().style.cursor = 'pointer';
    });

    map.on('mouseleave', 'buildings-circles', () => {
        map.getCanvas().style.cursor = '';
    });
}

/*--------------------------------------------------------------------
SECTION 5: HOVER EFFECT ON NEIGHBOURHOODS
Satisfies: "A method that changes visualization based on an event"
Uses Mapbox feature state — like a sticky note attached to each
polygon. We write hover:true when mouse enters, hover:false when
it leaves. The fill-opacity in Section 3 reads this note.
--------------------------------------------------------------------*/

function addHoverEffect() {
    /*
    Track which polygon is currently hovered using its feature ID.
    null means no polygon is currently hovered.
    */
    let hoveredPolygonId = null;

    /*
    'mousemove' fires continuously as mouse moves over the layer.
    We update the hovered feature's state on each movement.
    */
    map.on('mousemove', 'neighbourhoods-fill', (e) => {
        if (e.features.length > 0) {

            /*
            If a polygon was previously hovered, reset its state first.
            This ensures only one polygon is highlighted at a time.
            */
            if (hoveredPolygonId !== null) {
                map.setFeatureState(
                    { source: 'toronto-neighbourhoods', id: hoveredPolygonId },
                    { hover: false }
                );
            }

            hoveredPolygonId = e.features[0].id;

            /*
            Set hover:true on the current polygon.
            The fill-opacity 'case' expression in Section 3 reads this
            and applies 0.5 opacity instead of the default 0.15.
            */
            map.setFeatureState(
                { source: 'toronto-neighbourhoods', id: hoveredPolygonId },
                { hover: true }
            );
        }
    });

    /*
    When mouse leaves the layer entirely, clear all hover states.
    */
    map.on('mouseleave', 'neighbourhoods-fill', () => {
        if (hoveredPolygonId !== null) {
            map.setFeatureState(
                { source: 'toronto-neighbourhoods', id: hoveredPolygonId },
                { hover: false }
            );
        }
        hoveredPolygonId = null;
    });
}

/*--------------------------------------------------------------------
SECTION 6: JAVASCRIPT-GENERATED LEGEND
Satisfies: "A legend"
Upgrade from Lab 2: instead of hardcoded HTML, we build the legend
dynamically from a data array using a forEach loop.
If a new building type is added, only the array needs updating.
--------------------------------------------------------------------*/

function addLegend() {
    /*
    Define legend items as an array of objects.
    Colours must match exactly what is used in the buildings-circles layer.
    */
    const legendItems = [
        { label: 'Library', colour: '#E74C3C' },
        { label: 'Classroom', colour: '#3498DB' },
        { label: 'Engineering', colour: '#F39C12' }
    ];

    const legend = document.getElementById('legend');

    /*
    Loop through each item and dynamically create HTML elements.
    document.createElement() creates a new element in memory.
    appendChild() adds it to the DOM (makes it visible on the page).
    */
    legendItems.forEach(({ label, colour }) => {
        const row = document.createElement('div');
        row.className = 'legend-row';

        const circle = document.createElement('span');
        circle.className = 'legend-colcircle';
        /*
        setProperty() sets the CSS custom property '--legendcolour'.
        The CSS rule background-color: var(--legendcolour) reads this
        value and applies it as the circle's background colour.
        */
        circle.style.setProperty('--legendcolour', colour);

        const text = document.createElement('span');
        text.textContent = label;

        row.append(circle, text);
        legend.appendChild(row);
    });
}

/*--------------------------------------------------------------------
SECTION 7: EVENT LISTENERS FOR HTML ELEMENTS
Satisfies: "Map controls and HTML elements" + "filter based on event"
Each listener watches an HTML element and triggers a Mapbox method.
--------------------------------------------------------------------*/

function addEventListeners() {

    /*
    1) RETURN BUTTON — flyTo()
    flyTo() is a Mapbox camera method that animates the viewport
    back to the original center and zoom level.
    */
    document.getElementById('returnbutton').addEventListener('click', () => {
        map.flyTo({
            center: [-79.3995, 43.6644],
            zoom: 13,
            essential: true
        });
    });

    /*
    2) LAYER VISIBILITY CHECKBOX — setLayoutProperty()
    setLayoutProperty() changes a layout property of an existing layer.
    'visibility' accepts 'visible' or 'none'.
    e.target.checked is true when box is ticked, false when unticked.
    */
    document.getElementById('layercheck').addEventListener('change', (e) => {
        const visibility = e.target.checked ? 'visible' : 'none';
        map.setLayoutProperty('buildings-circles', 'visibility', visibility);
        map.setLayoutProperty('buildings-labels', 'visibility', visibility);
    });

    /*
    3) LEGEND VISIBILITY CHECKBOX
    Directly toggles the CSS display property of the legend div.
    'block' makes it visible; 'none' hides it completely.
    */
    document.getElementById('legendcheck').addEventListener('change', (e) => {
        const legend = document.getElementById('legend');
        legend.style.display = e.target.checked ? 'block' : 'none';
    });

    /*
    4) DROPDOWN FILTER — setFilter()
    Satisfies: "A method that filters features based on an event"
    setFilter() hides features that don't match the expression.
    The expression ['==', ['get', 'type'], selectedType] means:
    "only show features where property 'type' equals selectedType."
    Passing null removes all filters and shows everything again.
    */
    document.getElementById('typefilter').addEventListener('change', (e) => {
        const selectedType = e.target.value;

        if (selectedType === 'All') {
            map.setFilter('buildings-circles', null);
            map.setFilter('buildings-labels', null);
        } else {
            map.setFilter('buildings-circles', ['==', ['get', 'type'], selectedType]);
            map.setFilter('buildings-labels', ['==', ['get', 'type'], selectedType]);
        }
    });
}
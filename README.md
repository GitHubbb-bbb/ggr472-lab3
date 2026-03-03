# GGR472 Lab 3: Toronto Campus Buildings — Interactive Web Map

## Overview
An interactive web map built with Mapbox GL JS displaying UofT campus 
buildings within Toronto neighbourhood boundaries. Lab 3 extends Lab 2 
by adding data-driven styling, interactivity, and a dynamically generated legend.

## Features
- **Classified layer**: Buildings symbolized by type (Library, Classroom, Engineering)
- **Zoom-responsive sizing**: Circle radius scales automatically with zoom level
- **Click pop-ups**: Displays building name and type on click
- **Hover effect**: Neighbourhood polygon opacity changes on mouse hover
- **Layer toggle**: Checkbox shows/hides the buildings layer
- **Legend toggle**: Checkbox shows/hides the legend
- **Filter by type**: Dropdown filters which building types are displayed
- **Return to extent**: Button animates map back to initial view
- **Dynamic legend**: Legend items generated with JavaScript from a data array

## Data Sources
- Buildings: Custom dataset from Lab 1 (GeoJSON)
- Neighbourhoods: City of Toronto Open Data Portal (GeoJSON)

## Technologies
- Mapbox GL JS v3.18.1
- HTML5 / CSS3 / JavaScript ES6
- Bootstrap 5.3.3

## Repository Structure
- `index.html` — Page structure, map container, and HTML controls
- `script.js` — Map initialization, data layers, and all interactivity
- `style.css` — Map layout and floating panel styling
- `data/` — GeoJSON data files

## Author
Isabella — GGR472 Winter 2026

## Live Demo
[View Map](https://githubbb-bbb.github.io/ggr472-lab3/)
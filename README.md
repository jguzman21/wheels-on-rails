# Wheels on Rails

Wheels on Rails is an accessible NYC transit route-planning app designed to help riders with mobility-related accessibility needs plan trips more easily.

Instead of treating accessibility as a single yes/no setting, the app considers more specific rider needs such as elevator access, walking distance, transfer complexity, and long underground corridors. It can also suggest accessible bus alternatives when a reasonable direct bus connection exists.

## Features

- Accessible subway route planning
- Personalized accessibility preferences
- Elevator-accessibility warnings
- Warnings for long underground transfers
- Accessible bus alternatives
- MTA GTFS-based bus route data
- Bus route polylines displayed on the map
- Current-location support
- Saved/favorite routes
- Elevator contingency routes

## Why Wheels on Rails?

Existing transit-planning tools provide accessibility information, but accessibility needs vary from person to person.

A route that works for one rider may not work for someone who:

- Requires elevator access
- Wants to minimize walking
- Wants to avoid long underground transfer corridors
- Prefers fewer transfers
- Benefits from an accessible surface-transit alternative

Wheels on Rails explores how transit routing can better account for these more granular mobility preferences.

## Current MVP

The current prototype supports a limited set of Manhattan subway stations:

- 125th St
- 96th St
- 81st St – Museum of Natural History
- 59th St – Columbus Circle
- 42nd St – Port Authority / Times Square
- Grand Central – 42nd St
- 14th St / 8 Av
- 14th St – Union Square

The limited network allows the routing and accessibility logic to be tested before expanding to the full NYC transit system.

## Bus Routing

Wheels on Rails also includes selected Manhattan bus routes as accessible surface-transit alternatives.

Currently supported bus routes include:

- M1
- M2
- M3
- M10
- M12
- M14A-SBS
- M14D-SBS
- M20
- M42
- M104

Bus stops, route patterns, and map geometry are derived from MTA GTFS data.

## Tech Stack

- React Native
- Expo
- Expo Router
- TypeScript / JavaScript
- React Native Maps
- AsyncStorage
- Expo Location
- MTA GTFS transit data

## Project Structure

```text
app/          Application screens and navigation
components/   Reusable UI components
data/         Subway and bus transit data
routing/      Subway and bus routing logic
storage/      Local preferences and saved-route storage
assets/       Images and other static assets

## Screenshots

### Route Planner

![Route Planner](assets/images/screenshots/routeplanningscreen.jpg)

### Route Results

![Route Results](assets/images/screenshots/routeresults.jpg)

### Accessibility Preferences

![Accessibility Preferences](assets/images/screenshots/preferencescreen.jpg)

### Route Card

![Route Card](assets/images/screenshots/routecard.jpg)

## Setup Instructions

### Prerequisites

Before running the project, make sure you have the following installed:

- Node.js
- npm
- Git
- Expo Go on a physical device, or Android Studio with an Android emulator

### 1. Clone the repository

git clone https://github.com/jguzman21/wheels-on-rails.git

Then move into the project directory:

cd wheels-on-rails

### 2. Install dependencies

npm install

### 3. Start the Expo Development Server

npx expo start

### 4. Run the app

Option A: Physical device with Expo Go
1. Install the Expo Go app on your Android or iOS device.
2. Make sure your computer and phone are connected to the same Wi-Fi network.
3. Run:

npx expo start

Option B: Android Emulator
1. Install Android Studio.
2. Create and start an Android Virtual Device using Android Studio's Device Manager.
3. Start the Expo development server:

npx expo start

Press 'a' in the terminal to open Wheels on Rails in the running Android emulator.

## Location Permissions

Wheels on Rails uses device location for the Current Location feature.

When prompted, allow location access if you want to test this functionality.

When using an Android emulator, you can simulate a GPS location through the emulator's location controls.

## Development Notes
Wheels on Rails is primarily designed and tested as a mobile application.
Internet access may be required to load map tiles and use Expo development services.
The current MVP uses locally stored transit and accessibility data.
No API key is required to run the core routing functionality.
Accessibility and transit information in the current prototype is not guaranteed to reflect real-time conditions.
Wheels on Rails is currently an MVP and does not yet represent the complete NYC transit network.

Current limitations include:

Limited subway station coverage
Limited bus-route coverage
Static accessibility information
No complete real-time elevator outage integration
Simplified route scoring
Limited transfer-routing support

Because accessibility conditions can change, the current prototype should not be treated as a production navigation service.

## Future Work

Potential future improvements include:

Full NYC subway coverage
Additional bus routes
Real-time elevator outage integration
Real-time service alerts and delays
Improved walking directions
Additional accessibility preferences
More advanced route ranking
Natural-language accessibility preference input
Broader multimodal routing
Data

Transit route, stop, and route-shape data used in the prototype is derived from publicly available MTA GTFS data.

## Disclaimer

Wheels on Rails is a prototype created for educational and demonstration purposes.

Transit accessibility can change due to elevator outages, service changes, construction, and other conditions. Users should verify current accessibility information with official transit sources before traveling.

# Security and privacy

## What NakhlaWater stores

- **On the server:** no accounts, no cookies and no names. Two results are kept so the same work is not repeated: weather, by location rounded to about 1 km, and the satellite check. The satellite result contains the coloured squares inside the farm, so it shows roughly where and how big that farm is, but not whose it is. It is not reused after 24 hours, and it is wiped when the free server restarts.
- **On your phone:** the farm outline and form values are saved in the browser's local storage so you don't have to re-enter them. The water calculation runs on the phone. When you press *Calculate*, only the farm outline is sent to our server, for the satellite check; the palm count, salinity and watering routine stay on the phone. You can clear them by clearing site data.
- **Third-party services:** your phone asks Open-Meteo for the weather, with the farm's location rounded to about 1 km. (Programs that call our `/analyze` endpoint directly go through the server, rounded to about 10 m.) The satellite catalogue search sends only a box rounded to about 1 km. Our server then reads the images directly from Microsoft Planetary Computer storage. To show this week's image on the map, the phone sends our server the centre of the map, rounded to about 100 m. The detailed background photo comes from Esri, so Esri can see which part of the map is open, as with any online map.
- **WhatsApp sharing** opens WhatsApp with pre-filled text. NakhlaWater never sees who you send it to.

## Reporting a vulnerability

Please open a [private security advisory](https://github.com/Saif-Alkatheeri/nakhlawater/security/advisories/new) rather than a public issue. You'll get a reply within a few days.

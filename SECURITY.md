# Security and privacy

## What NakhlaWater stores

- **On the server:** nothing about users. No accounts, no cookies and no database of farms. The only cache is weather data, keyed by location rounded to about 1 km.
- **On your phone:** the farm outline and form values are saved in the browser's local storage so you don't have to re-enter them. They never leave the device except when you press *Calculate* (the API needs them to compute the result). You can clear them by clearing site data.
- **Third-party services:** weather is requested from Open-Meteo using the farm's location rounded to about 10 m. The satellite catalogue search sends only a box rounded to about 1 km. Image tiles are then read directly from Microsoft Planetary Computer storage.
- **WhatsApp sharing** opens WhatsApp with pre-filled text. NakhlaWater never sees who you send it to.

## Reporting a vulnerability

Please open a [private security advisory](https://github.com/Saif-Alkatheeri/nakhlawater/security/advisories/new) rather than a public issue. You'll get a reply within a few days.

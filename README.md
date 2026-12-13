# Portfolio — Joswin C D

My personal portfolio. I am a cloud system administrator in Thrissur, Kerala.
I work on Windows Server, Linux, firewalls and monitoring.

**Live site:** https://joswin2003.github.io/Portfolio/

## What is on the site

- **Profile** — short summary, certificates and the roles I am looking for.
- **Stack** — the tools I use at work, grouped by area.
- **Log** — my work history from 2023 to today.
- **Labs** — four home labs: Active Directory, pfSense with VLANs and IPsec,
  Prometheus and Grafana, and a self-healing network.
- **Projects** — eight builds with code or lab notes. SentinelShield has a live demo.
- **Papers** — certificates and education.
- **Contact** — email, phone, LinkedIn and GitHub.

## Files

```
index.html   all page content and structure
styles.css   the whole theme, layout and motion rules
script.js    clock, menu, smooth scroll, reveals, 3D tilt, lab carousel
```

## How it is built

- Plain HTML, CSS and JavaScript. No build step and no framework.
- Lenis for smooth scroll, GSAP and ScrollTrigger for the reveals and the
  horizontal lab row. Both load from a CDN and the page still works without them.
- Fonts: Instrument Serif, Inter Tight and IBM Plex Mono.
- Small 3D effects use CSS transforms only. They turn off for visitors who ask
  for less motion.

## Run it locally

Open `index.html` in a browser, or start a small server:

```
python -m http.server 8000
```

Then open http://127.0.0.1:8000.

## Contact

- Email: joswincd2003@gmail.com
- LinkedIn: https://www.linkedin.com/in/joswin-c-d/
- GitHub: https://github.com/joswin2003

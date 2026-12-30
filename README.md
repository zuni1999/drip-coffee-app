# Drip

An animated coffee ordering app for phones: onboarding, home, menu, basket, checkout, order tracking, rewards, gift cards and an "Ask Drip" assistant. It is an interactive front-end prototype, so there is no server and no real payment.

[![Drip app](media/drip-cover.jpg)](media/drip-app-portfolio.mp4)

**[Open the live app](https://zuni1999.github.io/drip-coffee-app/)**

[Watch the 52 second video](media/drip-app-portfolio.mp4)

## Run it

There is nothing to install or build. Serve the folder and open it in a browser:

```bash
python3 -m http.server 8000
```

Then go to <http://localhost:8000>. On a computer the app sits inside a phone frame. On a phone it fills the screen.

## What is inside

- **61 screens** drawn from the Figma design at runtime, so every layer can move on its own.
- **Liquid Glass** that bends what is behind it. Chrome and Edge get full refraction. Safari gets a blur with bright rims.
- **Ice, coffee and beans** that fall with real gravity on a canvas.
- **A living glass** on the home banner, where a WebGL shader keeps the coffee and milk moving.
- **iPhone status bar and Dynamic Island** in the framed view.
- **Reduced motion** support, following the device setting.

## Structure

```
index.html          page shell and script order
css/app.css         layout, glass, phone frame
fonts/              Rufina and Inter
img/                product photos, icons, ice and bean sprites
media/              portfolio video and cover
js/
  design.js         the Figma design as data
  data.js           menu catalogue and prices
  render.js         turns the design data into the page
  motion.js         entrances, exits and transitions
  fx.js             falling ice, splashes, the living glass
  glass.js          Liquid Glass and press feedback
  app.js            navigation, basket, checkout, screen logic
  vendor/           GSAP and its MotionPath plugin
```

The scripts load in the order listed in `index.html` and share `window.DESIGN`, `Render`, `FX`, `Cup`, `Glass`, `Motion` and `App`.

## Credits

Animation runs on [GSAP](https://gsap.com), used under its own licence.

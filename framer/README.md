# PortfolioHero for Framer

## Add the hero

1. Open your Framer project. In Assets, open Code and create a new code file named `PortfolioHero.tsx`.
2. Replace the starter code with the entire contents of [PortfolioHero.tsx](./PortfolioHero.tsx) and save. Framer supplies React and the Framer API. No npm installation, CSS file or local asset import is needed.
3. Drag PortfolioHero from Assets into a full-width section or stack. Set Width to Fill and Height to Fit Content (automatic). Use zero parent padding and gap for the standalone layout. Keep overflow visible on surrounding layers so the butterfly message and lifted text have room.
4. Leave **Full screen** on for the original vertically centered layout with a minimum height of one small viewport. Turn it off to size the section to the content and padding alone. The original type scale uses viewport width and the copy occupies 88% of the component up to 720px. Use a full-width parent for the closest match.
5. Select the instance and edit **Selected work** and **Résumé** in the right-hand Link controls. Set **Email** to a plain address and **LinkedIn** and **X** to profile URLs. Empty destinations remain inactive. **Say hello** opens the popover. Test dismissal by clicking outside, pressing Escape and using the close button.
6. Leave **Font family** empty for the original variable Inter. If changing it, load the new family in Framer first. Title and body sizes control the upper limits of the responsive scale. Weight, line height, padding, paragraph and footer gaps, text colors and each keyword's gradient colors are editable.
7. Leave **Allow audio** enabled to show the original Sound off button. Visitors must turn sound on themselves. Disabling the control hides the button and releases audio resources. Music opens Spotify and has no local sound.
8. In Preview, test wide and narrow breakpoints. Hover each keyword, tap twice to open and close, or use Tab to focus and Escape to dismiss. Tab from music to the player and press Enter. Check the butterfly message, footer destinations and Sound on. With reduced motion enabled, the widgets appear without animation.

## Asset map

**Asset base** defaults to `https://hero-portfolio-xi.vercel.app`. The component appends the paths below. All 12 returned HTTP 200, matching file types, identical bytes to the original public files and wildcard cross-origin access when checked on 15 December 2026.

| Use | Image or font | Sound |
| --- | --- | --- |
| Inter 100–900 | [inter-latin-wght-normal.woff2](https://hero-portfolio-xi.vercel.app/fonts/inter/files/inter-latin-wght-normal.woff2) | |
| Butterfly wings and body | [butterfly-2.png](https://hero-portfolio-xi.vercel.app/assets/widgets/butterfly-2.png) | |
| design to code | [computer.png](https://hero-portfolio-xi.vercel.app/assets/widgets/computer.png) | [computer-start.mp3](https://hero-portfolio-xi.vercel.app/assets/audio/computer-start.mp3) |
| robotics | [robotics.png](https://hero-portfolio-xi.vercel.app/assets/widgets/robotics.png) | [robot.mp3](https://hero-portfolio-xi.vercel.app/assets/audio/robot.mp3) |
| creative coding | [code.png](https://hero-portfolio-xi.vercel.app/assets/widgets/code.png) | [typing-audio.mp3](https://hero-portfolio-xi.vercel.app/assets/audio/typing-audio.mp3) |
| Chinese food | [chinese-food.png](https://hero-portfolio-xi.vercel.app/assets/widgets/chinese-food.png) | [chinese.mp3](https://hero-portfolio-xi.vercel.app/assets/audio/chinese.mp3) |
| Simba | [dog.png](https://hero-portfolio-xi.vercel.app/assets/widgets/dog.png) | [dog-bark.mp3](https://hero-portfolio-xi.vercel.app/assets/audio/dog-bark.mp3) |
| music | CSS record player | Spotify link only |

For another host, copy the linked files with the same paths beneath an HTTPS base URL. Keep the Inter license with the font. Allow cross-origin font and audio requests from your site and Framer preview. Audio tries the first 128 KiB and retries the full file if necessary. Keep access public. A sign-in page or HTML fallback will break loading. If using a custom content security policy, allow the asset origin for images, fonts and fetch requests.

## Verification and limits

The file passed strict TypeScript checking with React 18 types and Framer 3.0.4 editor definitions. A React 18 Chrome harness stubbed Framer's property registration and compared element bounds with the existing local build at 1280 × 850, 390 × 850 and 320 × 640. Heading, paragraphs, keyword buttons, butterfly, footer and sound control matched. The harness checked touch emulation, keyboard access to Spotify, image decoding and starts for all five Web Audio sources.

The Framer canvas, published site and physical mobile devices were not tested. Preview is the place to check interactions and browser audio permissions. A blocked audio context or missing recording can leave sound silent while visual interactions continue. The original sound button uses fixed positioning, switching to absolute positioning on short screens. Transformed Framer ancestors may anchor it to a layer, and a viewport-fixed button may remain visible while scrolling past the hero. Check placement with your site's other fixed controls.

Framer references include [automatic sizing](https://www.framer.com/developers/auto-sizing) and [property controls](https://www.framer.com/developers/property-controls).

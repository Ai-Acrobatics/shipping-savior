# Shipping Savior: Ocean-to-sky journey (AI-23622)

Design approved on December 30, 2026. The reference reel shows an articulated crane lifting a shipping container, a centered truck from above, editorial copy flanking the journey, a cargo ship on cobalt water, and a camera pullback into the clouds. Adapt that language into a new sea → port → sky → app narrative; don't reuse the reel or its audio.

- Real native scrolling must drive a continuous, reversible camera move across original photographic scenes. Continuous scale, layered depth, a persistent route motif, and a foreground cloud passage distinguish it from an autoplay carousel.
- Dedicated 2:3 artwork for iPhone portrait (320–430 CSS px), separate wide artwork for desktop. Keep vessel, container and plane centered; copy never requires cropping the subject to read. Landscape is a supported layout, not a forced rotation.
- Sales content: compare carrier intelligence, contracts and FTZ/landed cost, compare multimodal routes, then enter the actual app/demo. No new pricing, live tracking or savings promises. Keep the existing tracking form, chat, demo, nav, FAQ and app links functioning.
- User-controlled scroll only; semantic readable text and links even with JavaScript unavailable or reduced motion enabled. No horizontal overflow, scroll interception, hiding focusable controls or trapping navigation. Respect iOS safe areas; no massive media payload or external asset request.
- Local typecheck/tests, focused real browser tests including iPhone-size WebKit and landscape, reduced motion, backscroll and navigation. No hosted Actions, actual provider requests, production changes, new Vercel project or paid resources. Isolated Preview only after existing-project access and protection are established.
